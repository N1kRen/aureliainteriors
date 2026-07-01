"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireAdmin } from "@/lib/auth";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { contentItemSchema, settingsSchema } from "@/lib/validators/admin";
import { replySchema } from "@/lib/validators/contact";
import { sendAdminReply, type ConversationEmailEntry } from "@/lib/email";

type ContentEntity = "services" | "pricing_packages" | "projects" | "testimonials" | "faq_items";

const adminPathByEntity: Record<ContentEntity, string> = {
  services: "/admin/services",
  pricing_packages: "/admin/pricing",
  projects: "/admin/projects",
  testimonials: "/admin/testimonials",
  faq_items: "/admin/faq",
};

function revalidateContent(entity: ContentEntity, projectSlugs: Array<string | null | undefined> = []) {
  const paths = new Set<string>(["/", adminPathByEntity[entity]]);

  if (entity === "services") paths.add("/uslugi");
  if (entity === "pricing_packages") paths.add("/cennik");
  if (entity === "projects") {
    paths.add("/realizacje");
    for (const slug of projectSlugs) {
      if (slug) paths.add(`/realizacje/${slug}`);
    }
  }

  for (const path of paths) revalidatePath(path);
}

export async function login(formData: FormData) {
  const supabase = await createSupabaseServerClient();
  if (!supabase) redirect("/admin/login?error=config");
  const email = String(formData.get("email") ?? "");
  const password = String(formData.get("password") ?? "");
  const { error } = await supabase.auth.signInWithPassword({ email, password });
  if (error) redirect("/admin/login?error=credentials");
  redirect("/admin");
}

export async function logout() {
  const supabase = await createSupabaseServerClient();
  await supabase?.auth.signOut();
  redirect("/admin/login");
}

export async function saveContent(formData: FormData) {
  await requireAdmin();
  const supabase = await createSupabaseServerClient();
  if (!supabase) throw new Error("Brak konfiguracji Supabase.");
  const raw = {
    id: formData.get("id") || undefined,
    entity: formData.get("entity"),
    title: formData.get("title"),
    slug: formData.get("slug") || undefined,
    description: formData.get("description"),
    price: formData.get("price") || undefined,
    published: formData.get("published") === "on",
    imageUrl: formData.get("imageUrl") || undefined,
    category: formData.get("category") || undefined,
    featured: formData.get("featured") === "on",
  };
  const item = contentItemSchema.parse(raw);
  let previousProjectSlug: string | null = null;
  if (item.entity === "projects" && item.id) {
    const { data, error } = await supabase.from("projects").select("slug").eq("id", item.id).maybeSingle();
    if (error) throw new Error(error.message);
    previousProjectSlug = data?.slug ?? null;
  }
  const common = { title: item.title, description: item.description, slug: item.slug, price: item.price, published: item.published, updated_at: new Date().toISOString() };
  let error: { message: string } | null = null;
  if (item.entity === "projects") {
    const payload = { ...common, featured_image_url: item.imageUrl, category: item.category, featured: item.featured };
    const result = item.id ? await supabase.from("projects").update(payload).eq("id", item.id) : await supabase.from("projects").insert(payload);
    error = result.error;
  } else {
    const result = item.id ? await supabase.from(item.entity).update(common).eq("id", item.id) : await supabase.from(item.entity).insert(common);
    error = result.error;
  }
  if (error) throw new Error(error.message);
  revalidateContent(item.entity, [previousProjectSlug, item.slug]);
}

export async function deleteContent(formData: FormData) {
  await requireAdmin();
  const parsed = contentItemSchema.pick({ id: true, entity: true }).safeParse({ id: formData.get("id"), entity: formData.get("entity") });
  if (!parsed.success || !parsed.data.id) throw new Error("Nieprawidłowe dane.");
  const supabase = await createSupabaseServerClient();
  let deletedProjectSlug: string | null = null;
  if (parsed.data.entity === "projects") {
    const { data, error } = await supabase!.from("projects").select("slug").eq("id", parsed.data.id).maybeSingle();
    if (error) throw new Error(error.message);
    deletedProjectSlug = data?.slug ?? null;
  }
  const { error } = await supabase!.from(parsed.data.entity).delete().eq("id", parsed.data.id);
  if (error) throw new Error(error.message);
  revalidateContent(parsed.data.entity, [deletedProjectSlug]);
}

export async function saveSettings(formData: FormData) {
  await requireAdmin();
  const settings = settingsSchema.parse(Object.fromEntries(formData));
  const supabase = await createSupabaseServerClient();
  const rows = Object.entries(settings).map(([key, value]) => ({ key, value }));
  const { error } = await supabase!.from("site_settings").upsert(rows, { onConflict: "key" });
  if (error) throw new Error(error.message);
  revalidatePath("/admin/settings");
  revalidatePath("/");
}

export async function updateMessageStatus(formData: FormData) {
  await requireAdmin();
  const id = String(formData.get("id"));
  const status = String(formData.get("status"));
  if (!["new", "in_progress", "answered", "closed"].includes(status)) throw new Error("Nieprawidłowy status.");
  const supabase = await createSupabaseServerClient();
  await supabase!.from("contact_messages").update({ status }).eq("id", id);
  revalidatePath(`/admin/messages/${id}`);
}

export async function deleteMessage(formData: FormData) {
  await requireAdmin();
  const id = String(formData.get("id") || "");
  if (!id) throw new Error("Nieprawidłowa wiadomość.");

  const supabase = await createSupabaseServerClient();
  const { error } = await supabase!.from("contact_messages").delete().eq("id", id);
  if (error) throw new Error(error.message);

  revalidatePath("/admin");
  revalidatePath("/admin/messages");
  revalidatePath(`/admin/messages/${id}`);
  redirect("/admin/messages?deleted=1");
}

export async function replyToMessage(formData: FormData) {
  const admin = await requireAdmin();
  const input = replySchema.parse({ messageId: formData.get("messageId"), body: formData.get("body") });
  const supabase = await createSupabaseServerClient();
  const { data: lead } = await supabase!.from("contact_messages").select("first_name,email,message,reply_token").eq("id", input.messageId).single();
  if (!lead) throw new Error("Nie znaleziono wiadomości.");
  const { data: latestInbound } = await supabase!
    .from("message_replies")
    .select("internet_message_id")
    .eq("message_id", input.messageId)
    .eq("direction", "inbound")
    .not("internet_message_id", "is", null)
    .order("created_at", { ascending: false })
    .limit(1)
    .maybeSingle();
  const { data: recentReplies } = await supabase!
    .from("message_replies")
    .select("body,direction,created_at")
    .eq("message_id", input.messageId)
    .order("created_at", { ascending: false })
    .limit(4);
  const conversation: ConversationEmailEntry[] = [
    { label: "Pierwsza wiadomość klienta", body: lead.message },
    ...[...(recentReplies ?? [])]
      .reverse()
      .map((reply) => ({
        label: reply.direction === "inbound" ? "Odpowiedź klienta" : "Odpowiedź studia",
        body: reply.body,
      })),
  ];
  const { data: reply, error } = await supabase!.from("message_replies").insert({
    message_id: input.messageId,
    admin_id: admin.user.id,
    body: input.body,
    direction: "outbound",
    sender_email: process.env.EMAIL_FROM ?? null,
  }).select("id").single();
  if (error || !reply) throw new Error(error?.message ?? "Nie udało się zapisać odpowiedzi.");

  try {
    const delivery = await sendAdminReply(
      lead.email,
      lead.first_name,
      input.body,
      lead.message,
      lead.reply_token,
      latestInbound?.internet_message_id,
      conversation,
    );
    if (delivery?.id && delivery.id !== "development-log") {
      await supabase!.from("message_replies").update({ provider_email_id: delivery.id }).eq("id", reply.id);
    }
  } catch (emailError) {
    await supabase!.from("message_replies").delete().eq("id", reply.id);
    console.error("Admin reply email failed", emailError);
    redirect(`/admin/messages/${input.messageId}?email=failed`);
  }

  await supabase!.from("contact_messages").update({ status: "answered" }).eq("id", input.messageId);
  revalidatePath(`/admin/messages/${input.messageId}`);
  redirect(`/admin/messages/${input.messageId}?email=sent`);
}

export async function uploadMedia(formData: FormData) {
  const admin = await requireAdmin();
  const file = formData.get("file");
  if (!(file instanceof File) || file.size === 0) throw new Error("Wybierz plik.");
  if (!file.type.startsWith("image/") || file.size > 8 * 1024 * 1024) throw new Error("Dozwolony jest obraz do 8 MB.");
  const extension = file.name.split(".").pop()?.toLowerCase().replace(/[^a-z0-9]/g, "") || "jpg";
  const path = `${new Date().getFullYear()}/${crypto.randomUUID()}.${extension}`;
  const supabase = await createSupabaseServerClient();
  const { error: uploadError } = await supabase!.storage.from("media").upload(path, file, { contentType: file.type, upsert: false });
  if (uploadError) throw new Error(uploadError.message);
  const { data: publicUrl } = supabase!.storage.from("media").getPublicUrl(path);
  const { error } = await supabase!.from("media_assets").insert({ path, url: publicUrl.publicUrl, alt_text: String(formData.get("altText") || ""), mime_type: file.type, size_bytes: file.size, uploaded_by: admin.user.id });
  if (error) throw new Error(error.message);
  revalidatePath("/admin/gallery");
}

export async function deleteMedia(formData: FormData) {
  await requireAdmin();
  const id = String(formData.get("id") || "");
  const path = String(formData.get("path") || "");
  if (!id || !path || path.includes("..")) throw new Error("Nieprawidłowy plik.");
  const supabase = await createSupabaseServerClient();
  await supabase!.storage.from("media").remove([path]);
  const { error } = await supabase!.from("media_assets").delete().eq("id", id);
  if (error) throw new Error(error.message);
  revalidatePath("/admin/gallery");
}
