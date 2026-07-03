import type { SupabaseClient } from "@supabase/supabase-js";

const notificationSettingKeys = [
  "notification_email_enabled",
  "notification_telegram_enabled",
] as const;

export type NotificationSettings = {
  emailEnabled: boolean;
  telegramEnabled: boolean;
};

export const defaultNotificationSettings: NotificationSettings = {
  emailEnabled: true,
  telegramEnabled: false,
};

export async function getNotificationSettings(
  supabase: SupabaseClient,
): Promise<NotificationSettings> {
  const { data, error } = await supabase
    .from("site_settings")
    .select("key,value")
    .in("key", [...notificationSettingKeys]);

  if (error) {
    console.error("Notification settings could not be loaded", error);
    return defaultNotificationSettings;
  }

  const values = Object.fromEntries((data ?? []).map((row) => [row.key, row.value]));

  return {
    emailEnabled: values.notification_email_enabled !== "false",
    telegramEnabled: values.notification_telegram_enabled === "true",
  };
}
