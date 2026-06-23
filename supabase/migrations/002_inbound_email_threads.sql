-- Bidirectional email threads for contact messages.
-- Run after 001_initial_schema.sql.

alter table public.contact_messages
  add column if not exists reply_token uuid;

update public.contact_messages
set reply_token = gen_random_uuid()
where reply_token is null;

alter table public.contact_messages
  alter column reply_token set default gen_random_uuid(),
  alter column reply_token set not null;

create unique index if not exists contact_messages_reply_token_idx
  on public.contact_messages(reply_token);

alter table public.message_replies
  add column if not exists direction text,
  add column if not exists sender_email text,
  add column if not exists provider_email_id text,
  add column if not exists internet_message_id text,
  add column if not exists in_reply_to text;

update public.message_replies
set direction = 'outbound'
where direction is null;

alter table public.message_replies
  alter column direction set default 'outbound',
  alter column direction set not null,
  alter column admin_id drop not null;

alter table public.message_replies
  drop constraint if exists message_replies_direction_check;

alter table public.message_replies
  add constraint message_replies_direction_check
  check (direction in ('inbound', 'outbound'));

create unique index if not exists message_replies_provider_email_idx
  on public.message_replies(provider_email_id)
  where provider_email_id is not null;

create index if not exists message_replies_thread_direction_idx
  on public.message_replies(message_id, direction, created_at desc);
