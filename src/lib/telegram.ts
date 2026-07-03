import type { ContactInput } from "@/lib/validators/contact";

function getAdminMessageUrl(messageId: string) {
  const adminBase =
    process.env.ADMIN_PANEL_URL?.trim()
    || `${(process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000").replace(/\/$/, "")}/admin`;

  return `${adminBase.replace(/\/$/, "")}/messages/${messageId}`;
}

function canUseTelegramButtonUrl(value: string) {
  try {
    const url = new URL(value);
    return url.protocol === "https:" || (
      process.env.NODE_ENV !== "production"
      && url.protocol === "http:"
      && !["localhost", "127.0.0.1", "::1"].includes(url.hostname)
    );
  } catch {
    return false;
  }
}

function createMessagePreview(message: string) {
  const normalized = message.replace(/\s+/g, " ").trim();
  return normalized.length > 360 ? `${normalized.slice(0, 357)}...` : normalized;
}

function escapeTelegramHtml(value: string) {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;");
}

export async function sendTelegramContactNotification(
  input: ContactInput,
  messageId: string,
) {
  const token = process.env.TELEGRAM_BOT_TOKEN?.trim();
  const chatId = process.env.TELEGRAM_ADMIN_CHAT_ID?.trim();
  const customerName = `${input.firstName} ${input.lastName}`;
  const adminUrl = getAdminMessageUrl(messageId);
  const replyMarkup = canUseTelegramButtonUrl(adminUrl)
    ? {
        inline_keyboard: [[
          {
            text: "Otwórz rozmowę w panelu",
            url: adminUrl,
          },
        ]],
      }
    : undefined;
  const text = [
    "🏛️ <b>Nowe zapytanie z formularza</b>",
    "",
    `👤 <b>Klient:</b> ${escapeTelegramHtml(customerName)}`,
    `✉️ <b>E-mail:</b> ${escapeTelegramHtml(input.email)}`,
    `📞 <b>Telefon:</b> ${escapeTelegramHtml(input.phone || "Nie podano")}`,
    `🧾 <b>Temat:</b> ${escapeTelegramHtml(input.topic)}`,
    "",
    "💬 <b>Wiadomość</b>",
    `<i>${escapeTelegramHtml(createMessagePreview(input.message))}</i>`,
  ].join("\n");

  if (!token || !chatId) {
    if (process.env.NODE_ENV !== "production") {
      console.info("[telegram:dev]", { chatId: chatId || "missing", text });
      return { ok: true, id: "development-log" };
    }

    throw new Error("Brak konfiguracji Telegram.");
  }

  const response = await fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      chat_id: chatId,
      text,
      parse_mode: "HTML",
      disable_web_page_preview: true,
      ...(replyMarkup ? { reply_markup: replyMarkup } : {}),
    }),
  });

  if (!response.ok) {
    const errorText = await response.text().catch(() => "");
    throw new Error(`Telegram notification failed: ${response.status} ${errorText.slice(0, 200)}`);
  }

  return response.json();
}
