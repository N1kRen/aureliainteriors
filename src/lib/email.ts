import { Resend } from "resend";
import type { ContactInput } from "@/lib/validators/contact";
import { createConversationReplyTo } from "@/lib/email-thread";

type EmailPayload = {
  to: string;
  subject: string;
  html: string;
  text?: string;
  replyTo?: string;
  headers?: Record<string, string>;
};

const replyBoundaryLabel = "Odpowiedz nad tą linią";

function escapeHtml(value: string) {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

function formatPlainText(value: string) {
  return value.replace(/\r\n/g, "\n").trim();
}

function formatHtmlText(value: string) {
  return escapeHtml(formatPlainText(value)).replaceAll("\n", "<br>");
}

function primaryButton(label: string, href: string) {
  return `
    <a href="${escapeHtml(href)}" style="display:inline-block;padding:13px 18px;background:#24211d;color:#ffffff;text-decoration:none;border-radius:999px;font-size:12px;font-weight:700;letter-spacing:0.08em;text-transform:uppercase;">
      ${escapeHtml(label)}
    </a>
  `;
}

function emailShell(input: {
  preheader: string;
  eyebrow: string;
  title: string;
  children: string;
}) {
  return `
    <div style="display:none;max-height:0;overflow:hidden;opacity:0;color:transparent;">
      ${escapeHtml(input.preheader)}
    </div>
    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="margin:0;padding:0;background:#f5f1e9;">
      <tr>
        <td align="center" style="padding:32px 16px;">
          <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width:680px;background:#fffdf8;border:1px solid #e5ded3;border-radius:22px;overflow:hidden;font-family:Arial,Helvetica,sans-serif;color:#24211d;">
            <tr>
              <td style="padding:28px 30px 20px;border-bottom:1px solid #e5ded3;background:#fbf8f2;">
                <div style="font-size:11px;line-height:1.4;letter-spacing:0.18em;text-transform:uppercase;color:#8b674b;font-weight:700;">
                  ${escapeHtml(input.eyebrow)}
                </div>
                <h1 style="margin:10px 0 0;font-family:Georgia,'Times New Roman',serif;font-size:34px;line-height:1.08;font-weight:400;color:#1c1b19;">
                  ${escapeHtml(input.title)}
                </h1>
              </td>
            </tr>
            <tr>
              <td style="padding:30px;">
                ${input.children}
              </td>
            </tr>
            <tr>
              <td style="padding:18px 30px 28px;color:#7a7065;font-size:12px;line-height:1.6;border-top:1px solid #e9e2d8;">
                Aurelia Interiors Studio<br>
                To jest wiadomość wysłana w ramach rozmowy z klientem.
              </td>
            </tr>
          </table>
        </td>
      </tr>
    </table>
  `;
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
  const customerName = `${input.firstName} ${input.lastName}`;
  const safeBudget = input.budget || "Nie podano";

  const deliveries: Array<Promise<unknown>> = [];

  if (owner) {
    deliveries.push(
      sendEmail({
        to: owner,
        replyTo: input.email,
        subject: `Nowe zapytanie: ${customerName}`,
        text: [
          "Nowa wiadomość z formularza",
          "",
          `Klient: ${customerName}`,
          `E-mail: ${input.email}`,
          `Telefon: ${input.phone}`,
          `Temat: ${input.topic}`,
          `Budżet: ${safeBudget}`,
          "",
          formatPlainText(input.message),
          "",
          `Panel: ${adminUrl}`,
          `ID wiadomości: ${messageId}`,
        ].join("\n"),
        html: emailShell({
          preheader: `Nowe zapytanie od ${customerName}.`,
          eyebrow: "Nowa wiadomość z formularza",
          title: `Nowe zapytanie: ${customerName}`,
          children: `
            <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="margin:0 0 22px;font-size:14px;line-height:1.7;color:#6a6056;">
              <tr><td style="padding:4px 0;width:115px;color:#8b674b;font-weight:700;">Klient</td><td style="padding:4px 0;color:#24211d;">${escapeHtml(customerName)}</td></tr>
              <tr><td style="padding:4px 0;width:115px;color:#8b674b;font-weight:700;">E-mail</td><td style="padding:4px 0;"><a href="mailto:${escapeHtml(input.email)}" style="color:#1f4e8c;">${escapeHtml(input.email)}</a></td></tr>
              <tr><td style="padding:4px 0;width:115px;color:#8b674b;font-weight:700;">Telefon</td><td style="padding:4px 0;color:#24211d;">${escapeHtml(input.phone)}</td></tr>
              <tr><td style="padding:4px 0;width:115px;color:#8b674b;font-weight:700;">Temat</td><td style="padding:4px 0;color:#24211d;">${escapeHtml(input.topic)}</td></tr>
              <tr><td style="padding:4px 0;width:115px;color:#8b674b;font-weight:700;">Budżet</td><td style="padding:4px 0;color:#24211d;">${escapeHtml(safeBudget)}</td></tr>
            </table>

            <div style="margin:0 0 24px;padding:18px;border-radius:16px;background:#faf7f1;border:1px solid #e5ded3;font-size:15px;line-height:1.7;color:#24211d;">
              ${formatHtmlText(input.message)}
            </div>

            ${primaryButton("Otwórz panel administratora", adminUrl)}

            <p style="margin:18px 0 0;color:#8a8177;font-size:11px;line-height:1.5;">
              ID wiadomości: ${escapeHtml(messageId)}
            </p>
          `,
        }),
      })
    );
  }

  deliveries.push(
    sendEmail({
      to: input.email,
      ...(conversationReplyTo ? { replyTo: conversationReplyTo } : {}),
      subject: "Dziękujemy za wiadomość — Aurelia Interiors Studio",
      text: [
        `Dziękujemy, ${input.firstName}.`,
        "",
        "Otrzymaliśmy Twoją wiadomość. Wrócimy z odpowiedzią w ciągu jednego dnia roboczego.",
        "",
        "Możesz odpowiedzieć bezpośrednio na kolejną wiadomość od naszego studia.",
        "",
        "Do usłyszenia,",
        "Aurelia Interiors Studio",
      ].join("\n"),
      html: emailShell({
        preheader: "Otrzymaliśmy Twoją wiadomość.",
        eyebrow: "Potwierdzenie zgłoszenia",
        title: `Dziękujemy, ${input.firstName}.`,
        children: `
          <div style="font-size:16px;line-height:1.75;color:#24211d;">
            Otrzymaliśmy Twoją wiadomość. Wrócimy z odpowiedzią w ciągu jednego dnia roboczego.
          </div>

          <div style="margin:24px 0;padding:16px 18px;border-radius:16px;background:#f6efe5;border:1px solid #e2d5c4;color:#5f5449;font-size:14px;line-height:1.65;">
            Jeśli będziemy potrzebować dodatkowych informacji, odpiszemy w tej samej rozmowie.
          </div>

          <p style="margin:0;color:#6a6056;font-size:14px;line-height:1.7;">
            Do usłyszenia,<br>
            Aurelia Interiors Studio
          </p>
        `,
      }),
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
  const safeName = name.trim() || "dzień dobry";
  const formattedBody = formatHtmlText(body);
  const formattedOriginal = formatHtmlText(original);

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
    text: [
      replyBoundaryLabel,
      "",
      `Dzień dobry, ${safeName}.`,
      "",
      formatPlainText(body),
      "",
      "Możesz odpowiedzieć bezpośrednio na tę wiadomość. Twoja odpowiedź trafi do tej samej rozmowy w panelu.",
      "",
      "W nawiązaniu do wiadomości:",
      formatPlainText(original),
    ].join("\n"),
    html: emailShell({
      preheader: "Odpowiedź od Aurelia Interiors Studio.",
      eyebrow: "Odpowiedź ze studia",
      title: `Dzień dobry, ${safeName}.`,
      children: `
        <div style="font-size:16px;line-height:1.75;color:#24211d;">
          ${formattedBody}
        </div>

        <div style="margin:26px 0;padding:16px 18px;border-radius:16px;background:#f6efe5;border:1px solid #e2d5c4;color:#5f5449;font-size:14px;line-height:1.65;">
          Możesz odpowiedzieć bezpośrednio na tę wiadomość. Twoja odpowiedź trafi do tej samej rozmowy w panelu.
        </div>

        <div style="margin:26px 0 14px;text-align:center;color:#9a8c7d;font-size:11px;letter-spacing:0.16em;text-transform:uppercase;">
          ${escapeHtml(replyBoundaryLabel)}
        </div>

        <div style="padding:16px 18px;border-left:3px solid #b89462;background:#faf7f1;color:#6a6056;font-size:13px;line-height:1.65;">
          <div style="margin-bottom:8px;color:#8b674b;font-size:11px;letter-spacing:0.12em;text-transform:uppercase;font-weight:700;">
            W nawiązaniu do wiadomości
          </div>
          ${formattedOriginal}
        </div>
      `,
    }),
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
    text: [
      "Klient odpowiedział na wiadomość",
      "",
      `Klient: ${input.customerName}`,
      `E-mail: ${input.customerEmail}`,
      "",
      formatPlainText(input.body),
      "",
      messageUrl,
    ].join("\n"),
    html: emailShell({
      preheader: `Nowa odpowiedź od ${input.customerName}.`,
      eyebrow: "Nowa odpowiedź klienta",
      title: "Klient odpowiedział na wiadomość.",
      children: `
        <p style="margin:0 0 6px;font-size:14px;line-height:1.6;color:#6a6056;">
          <b style="color:#24211d;">Klient:</b> ${escapeHtml(input.customerName)}
        </p>
        <p style="margin:0 0 22px;font-size:14px;line-height:1.6;color:#6a6056;">
          <b style="color:#24211d;">E-mail:</b> ${escapeHtml(input.customerEmail)}
        </p>
        <div style="margin:0 0 24px;padding:18px;border-radius:16px;background:#faf7f1;border:1px solid #e5ded3;font-size:15px;line-height:1.7;color:#24211d;">
          ${formatHtmlText(input.body)}
        </div>
        ${primaryButton("Otwórz rozmowę w panelu", messageUrl)}
      `,
    }),
  });
}
