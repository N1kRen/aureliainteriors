import { Resend } from "resend";
import type { ContactInput } from "@/lib/validators/contact";

type EmailPayload = {
  to: string;
  subject: string;
  html: string;
  replyTo?: string;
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
  messageId: string
) {
  const owner = process.env.OWNER_EMAIL;

  const baseUrl = (
    process.env.NEXT_PUBLIC_SITE_URL ?? "https://www.aureliainteriors.pl"
  ).replace(/\/$/, "");

  const adminUrl = `${baseUrl}/admin`;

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
      ...(owner ? { replyTo: owner } : {}),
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
  original: string
) {
  return sendEmail({
    to,
    ...(process.env.OWNER_EMAIL ? { replyTo: process.env.OWNER_EMAIL } : {}),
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