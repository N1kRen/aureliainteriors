import { Resend } from "resend";
import type { ContactInput } from "@/lib/validators/contact";
import { createConversationReplyTo } from "@/lib/email-thread";

type EmailPayload = {
  to: string;
  subject: string;
  html: string;
  replyTo?: string;
  headers?: Record<string, string>;
};

function escapeHtml(value: string) {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

async function sendEmail(payload: EmailPayload) {
  const apiKey = process.env.RESEND_API_KEY;
  const from =
    process.env.EMAIL_FROM ??
    "Aurelia Interiors Studio <onboarding@resend.dev>";

  if (!apiKey) {
    if (process.env.NODE_ENV !== "production") {
      console.info("[email:dev]", {
        ...payload,
        html: payload.html.replace(/<[^>]+>/g, " ").slice(0, 500),
      });

      return { id: "development-log" };
    }

    throw new Error("Brak konfiguracji usługi e-mail.");
  }

  const resend = new Resend(apiKey);

  const { data, error } = await resend.emails.send({
    from,
    ...payload,
  });

  if (error) {
    throw new Error(error.message);
  }

  return data;
}

export async function sendContactEmails(
  input: ContactInput,
  messageId: string,
  replyToken: string,
) {
  const owner = process.env.OWNER_EMAIL;

  const baseUrl = (
    process.env.NEXT_PUBLIC_SITE_URL ?? "https://www.aureliainteriors.pl"
  ).replace(/\/$/, "");

  const adminUrl = `${baseUrl}/admin`;
  const conversationReplyTo = createConversationReplyTo(replyToken);

  const deliveries: Array<Promise<unknown>> = [];

  if (owner) {
    deliveries.push(
      sendEmail({
        to: owner,
        replyTo: input.email,
        subject: `Nowe zapytanie: ${input.firstName} ${input.lastName}`,
        html: `
          <h1>Nowa wiadomość</h1>

          <p><b>Klient:</b> ${escapeHtml(input.firstName)} ${escapeHtml(input.lastName)}</p>
          <p><b>E-mail:</b> ${escapeHtml(input.email)}</p>
          <p><b>Telefon:</b> ${escapeHtml(input.phone)}</p>
          <p><b>Temat:</b> ${escapeHtml(input.topic)}</p>
          <p><b>Budżet:</b> ${escapeHtml(input.budget || "Nie podano")}</p>

          <p>${escapeHtml(input.message).replaceAll("\n", "<br>")}</p>

          <p>
            <a href="${adminUrl}" style="display:inline-block;padding:12px 18px;background:#1f1f1f;color:#ffffff;text-decoration:none;border-radius:4px;">
              Otwórz panel administratora
            </a>
          </p>

          <p><small>ID wiadomości: ${escapeHtml(messageId)}</small></p>
        `,
      })
    );
  }

  deliveries.push(
    sendEmail({
      to: input.email,
      ...(conversationReplyTo ? { replyTo: conversationReplyTo } : {}),
      subject: "Dziękujemy za wiadomość — Aurelia Interiors Studio",
      html: `
        <h1>Dziękujemy, ${escapeHtml(input.firstName)}.</h1>
        <p>Otrzymaliśmy Twoją wiadomość. Wrócimy z odpowiedzią w ciągu jednego dnia roboczego.</p>
        <p>Do usłyszenia,<br>Aurelia Interiors Studio</p>
      `,
    })
  );

  const results = await Promise.allSettled(deliveries);
  const failed = results.find((result) => result.status === "rejected");

  if (failed?.status === "rejected") {
    throw failed.reason;
  }
}

export async function sendAdminReply(
  to: string,
  name: string,
  body: string,
  original: string,
  replyToken: string,
  threadMessageId?: string | null,
) {
  const conversationReplyTo = createConversationReplyTo(replyToken);

  return sendEmail({
    to,
    ...(conversationReplyTo ? { replyTo: conversationReplyTo } : {}),
    ...(threadMessageId ? {
      headers: {
        "In-Reply-To": threadMessageId,
        References: threadMessageId,
      },
    } : {}),
    subject: "Odpowiedź od Aurelia Interiors Studio",
    html: `
      <h1>Dzień dobry, ${escapeHtml(name)}.</h1>
      <div>${escapeHtml(body).replaceAll("\n", "<br>")}</div>
      <hr>
      <p>
        <small>
          W nawiązaniu do wiadomości:<br>
          ${escapeHtml(original).replaceAll("\n", "<br>")}
        </small>
      </p>
    `,
  });
}

export async function sendInboundReplyNotification(input: {
  messageId: string;
  customerName: string;
  customerEmail: string;
  body: string;
}) {
  const owner = process.env.OWNER_EMAIL;
  if (!owner) return null;

  const baseUrl = (
    process.env.NEXT_PUBLIC_SITE_URL ?? "https://www.aureliainteriors.pl"
  ).replace(/\/$/, "");
  const messageUrl = `${baseUrl}/admin/messages/${input.messageId}`;

  return sendEmail({
    to: owner,
    subject: `Nowa odpowiedź od ${input.customerName}`,
    html: `
      <h1>Klient odpowiedział na wiadomość</h1>
      <p><b>Klient:</b> ${escapeHtml(input.customerName)}</p>
      <p><b>E-mail:</b> ${escapeHtml(input.customerEmail)}</p>
      <p>${escapeHtml(input.body).replaceAll("\n", "<br>")}</p>
      <p>
        <a href="${messageUrl}" style="display:inline-block;padding:12px 18px;background:#1f1f1f;color:#ffffff;text-decoration:none;border-radius:4px;">
          Otwórz rozmowę w panelu
        </a>
      </p>
    `,
  });
}
