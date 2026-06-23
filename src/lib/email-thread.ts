const UUID_PATTERN = "[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}";

function escapeRegExp(value: string) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

export function extractEmailAddress(value: string) {
  const angleAddress = value.match(/<([^<>]+)>/);
  return (angleAddress?.[1] ?? value).trim().toLowerCase();
}

function getConfiguredReplyAddress() {
  const configured = process.env.EMAIL_REPLY_ADDRESS?.trim();
  if (!configured) return null;

  const address = extractEmailAddress(configured);
  const separator = address.lastIndexOf("@");
  if (separator <= 0 || separator === address.length - 1) return null;

  return {
    localPart: address.slice(0, separator),
    domain: address.slice(separator + 1),
  };
}

export function createConversationReplyTo(replyToken: string) {
  const address = getConfiguredReplyAddress();
  if (!address) return process.env.OWNER_EMAIL?.trim() || undefined;

  return `Aurelia Interiors <${address.localPart}+${replyToken}@${address.domain}>`;
}

export function findConversationReplyToken(recipients: string[]) {
  const address = getConfiguredReplyAddress();
  if (!address) return null;

  const pattern = new RegExp(
    `^${escapeRegExp(address.localPart)}\\+(${UUID_PATTERN})@${escapeRegExp(address.domain)}$`,
    "i",
  );

  for (const recipient of recipients) {
    const match = extractEmailAddress(recipient).match(pattern);
    if (match) return match[1].toLowerCase();
  }

  return null;
}
