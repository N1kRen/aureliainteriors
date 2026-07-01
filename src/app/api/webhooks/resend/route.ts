import { revalidatePath } from "next/cache";
import { NextResponse } from "next/server";
import { Resend, type WebhookEventPayload } from "resend";
import { sendInboundReplyNotification, type ConversationEmailEntry } from "@/lib/email";
import { extractEmailAddress, findConversationReplyToken } from "@/lib/email-thread";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";

export const runtime = "nodejs";

const replyBoundaryLabel = "Odpowiedz nad tą linią";

function htmlToText(value: string) {
  return value
    .replace(/<style[\s\S]*?<\/style>/gi, " ")
    .replace(/<script[\s\S]*?<\/script>/gi, " ")
    .replace(/<br\s*\/?\s*>/gi, "\n")
    .replace(/<\/p>/gi, "\n")
    .replace(/<[^>]+>/g, " ")
    .replace(/&nbsp;/gi, " ")
    .replace(/&amp;/gi, "&")
    .replace(/&lt;/gi, "<")
    .replace(/&gt;/gi, ">")
    .replace(/&quot;/gi, '"')
    .replace(/&#0?39;/gi, "'");
}

function removeQuotedHistory(value: string) {
  const normalizedText = value
    .replace(/\r\n/g, "\n")
    .replace(/\u00a0/g, " ")
    .replace(/[\u200b-\u200f\u202a-\u202e]/g, "")
    .trim();

  const quoteMarkers = [
    new RegExp(replyBoundaryLabel, "i"),
    /(?:^|\n)\s*On .{1,300}wrote:\s*/i,
    /(?:^|\n)\s*W dniu .{1,300}napisał(?:a|\(a\))?:\s*/i,
    /(?:^|\n)\s*.+пользователь .{1,240}написал(?:а|\(а\))?:\s*/iu,
    /(?:^|\n|\s)(?:пн|вт|ср|чт|пт|сб|вс)\.?[^\n]{0,300}<[^>\n]+>:\s*/iu,
    /(?:^|\n)\s*.+użytkownik .{1,240}napisał(?:a|\(a\))?:\s*/i,
    /(?:^|\n|\s)(?:pon\.?|wt\.?|śr\.?|czw\.?|pt\.?|sob\.?|niedz\.?|mon|tue|wed|thu|fri|sat|sun)[^\n]{0,240}<[^>\n]+>\s+napisa(?:ł|l)\(a\):/iu,
    /(?:^|\n|\s)[^\n]{0,240}<[^>\n]+>\s+(?:wrote|napisa(?:ł|l)(?:a|\(a\))?):\s*/iu,
    /(?:^|\n|\s)[^\n]{0,300}<[^>\n]+>:\s*/iu,
    /(?:^|\n)\s*-{2,}\s*(Original Message|Wiadomość oryginalna)/i,
    /(?:^|\n)\s*(From|Od|От):\s.+/i,
  ];

  const markerIndex = quoteMarkers.reduce<number>((earliest, marker) => {
    const match = marker.exec(normalizedText);
    if (!match || match.index < 0) return earliest;
    return earliest === -1 ? match.index : Math.min(earliest, match.index);
  }, -1);

  const withoutHistory = markerIndex >= 0
    ? normalizedText.slice(0, markerIndex)
    : normalizedText;

  const lines = withoutHistory.split("\n");
  const legacyLineMarkerIndex = lines.findIndex((line) => {
    const normalized = line.trim();
    return /^On .+wrote:$/i.test(normalized)
      || /^W dniu .+napisał(?:a)?:$/i.test(normalized)
      || /^.+<[^>]+>\s+napisa(?:ł|l)\(a\):$/iu.test(normalized)
      || /^.+<[^>]+>:\s*$/iu.test(normalized)
      || /^.+użytkownik .+napisał(?:a)?:$/i.test(normalized)
      || /^.+пользователь .+написал(?:а|\(а\))?:$/iu.test(normalized)
      || /^-{2,}\s*(Original Message|Wiadomość oryginalna)/i.test(normalized);
  });
  const replyLines = legacyLineMarkerIndex >= 0 ? lines.slice(0, legacyLineMarkerIndex) : lines;

  return replyLines
    .filter((line) => !line.trimStart().startsWith(">"))
    .join("\n")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}

function getHeader(headers: Record<string, string> | null, name: string) {
  if (!headers) return null;
  const entry = Object.entries(headers).find(([key]) => key.toLowerCase() === name.toLowerCase());
  return entry?.[1] ?? null;
}

export async function POST(request: Request) {
  const apiKey = process.env.RESEND_API_KEY;
  const webhookSecret = process.env.RESEND_WEBHOOK_SECRET;
  const supabase = createSupabaseAdminClient();

  if (!apiKey || !webhookSecret || !supabase) {
    return NextResponse.json({ error: "Webhook is not configured." }, { status: 503 });
  }

  const payload = await request.text();
  const resend = new Resend(apiKey);
  let event: WebhookEventPayload;

  try {
    event = resend.webhooks.verify({
      payload,
      headers: {
        id: request.headers.get("svix-id") ?? "",
        timestamp: request.headers.get("svix-timestamp") ?? "",
        signature: request.headers.get("svix-signature") ?? "",
      },
      webhookSecret,
    });
  } catch {
    return NextResponse.json({ error: "Invalid webhook signature." }, { status: 400 });
  }

  if (event.type !== "email.received") {
    return NextResponse.json({ received: true });
  }

  const providerEmailId = event.data.email_id;
  const { data: existing } = await supabase
    .from("message_replies")
    .select("id")
    .eq("provider_email_id", providerEmailId)
    .maybeSingle();

  if (existing) return NextResponse.json({ received: true, duplicate: true });

  const { data: received, error: receivedError } = await resend.emails.receiving.get(providerEmailId);
  if (receivedError || !received) {
    console.error("Could not retrieve received email", receivedError);
    return NextResponse.json({ error: "Could not retrieve email." }, { status: 502 });
  }

  const replyToken = findConversationReplyToken(received.to);
  if (!replyToken) {
    return NextResponse.json({ received: true, ignored: "unknown-recipient" });
  }

  const { data: contactMessage, error: messageError } = await supabase
    .from("contact_messages")
    .select("id,first_name,last_name,email,topic,message")
    .eq("reply_token", replyToken)
    .maybeSingle();

  if (messageError) {
    console.error("Could not match received email", messageError);
    return NextResponse.json({ error: "Could not match conversation." }, { status: 500 });
  }
  if (!contactMessage) {
    return NextResponse.json({ received: true, ignored: "unknown-conversation" });
  }

  const senderEmail = extractEmailAddress(received.from);
  if (senderEmail !== contactMessage.email.trim().toLowerCase()) {
    console.warn("Ignored inbound email with an unexpected sender", {
      messageId: contactMessage.id,
      senderEmail,
    });
    return NextResponse.json({ received: true, ignored: "unexpected-sender" });
  }

  const rawBody = received.text || (received.html ? htmlToText(received.html) : "");
  const body = removeQuotedHistory(rawBody).slice(0, 20_000)
    || "Klient wysłał wiadomość bez treści tekstowej.";
  const { data: recentReplies } = await supabase
    .from("message_replies")
    .select("body,direction,created_at")
    .eq("message_id", contactMessage.id)
    .order("created_at", { ascending: false })
    .limit(4);
  const conversation: ConversationEmailEntry[] = [
    { label: "Pierwsza wiadomość klienta", body: contactMessage.message },
    ...[...(recentReplies ?? [])]
      .reverse()
      .map((reply) => ({
        label: reply.direction === "inbound" ? "Odpowiedź klienta" : "Odpowiedź studia",
        body: reply.body,
      })),
  ];
  const { error: insertError } = await supabase.from("message_replies").insert({
    message_id: contactMessage.id,
    admin_id: null,
    body,
    direction: "inbound",
    sender_email: senderEmail,
    provider_email_id: providerEmailId,
    internet_message_id: received.message_id,
    in_reply_to: getHeader(received.headers, "in-reply-to"),
  });

  if (insertError) {
    if (insertError.code === "23505") {
      return NextResponse.json({ received: true, duplicate: true });
    }
    console.error("Could not persist received email", insertError);
    return NextResponse.json({ error: "Could not save email." }, { status: 500 });
  }

  await supabase
    .from("contact_messages")
    .update({ status: "new", updated_at: new Date().toISOString() })
    .eq("id", contactMessage.id);

  try {
    await sendInboundReplyNotification({
      messageId: contactMessage.id,
      customerName: `${contactMessage.first_name} ${contactMessage.last_name}`,
      customerEmail: senderEmail,
      topic: contactMessage.topic,
      body,
      conversation,
    });
  } catch (notificationError) {
    console.error("Inbound reply notification failed after persistence", notificationError);
  }

  revalidatePath("/admin");
  revalidatePath("/admin/messages");
  revalidatePath(`/admin/messages/${contactMessage.id}`);

  return NextResponse.json({ received: true });
}
