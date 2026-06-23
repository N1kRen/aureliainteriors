import { NextResponse } from "next/server";
import { contactSchema } from "@/lib/validators/contact";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import { sendContactEmails } from "@/lib/email";

export async function POST(request: Request) {
  const body = await request.json().catch(() => null);
  const parsed = contactSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Sprawdź poprawność formularza.", fields: parsed.error.flatten().fieldErrors }, { status: 400 });
  }
  const supabase = createSupabaseAdminClient();
  if (!supabase) {
    return NextResponse.json({ error: "Formularz oczekuje na konfigurację bazy. Skontaktuj się z nami telefonicznie." }, { status: 503 });
  }

  const input = parsed.data;
  const { data, error } = await supabase.from("contact_messages").insert({
    first_name: input.firstName,
    last_name: input.lastName,
    email: input.email,
    phone: input.phone,
    topic: input.topic,
    budget: input.budget || null,
    message: input.message,
    consent: input.consent,
  }).select("id,reply_token").single();

  if (error || !data) return NextResponse.json({ error: "Nie udało się zapisać wiadomości. Spróbuj ponownie." }, { status: 500 });

  try {
    await sendContactEmails(input, data.id, data.reply_token);
  } catch (emailError) {
    console.error("Contact email failed after persistence", emailError);
  }
  return NextResponse.json({ success: true, message: "Dziękujemy. Odezwiemy się w ciągu jednego dnia roboczego." });
}
