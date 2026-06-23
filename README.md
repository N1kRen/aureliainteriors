# Aurelia Interiors Studio

Production-oriented Next.js 15 website and owner panel for a fictional premium Polish interior studio. Public and admin interfaces are in Polish; code and database naming are in English.

## Included

- Responsive public pages: home, services, projects with detail pages, pricing, about, contact and privacy.
- Original, locally stored architectural imagery and an editorial ivory/oak/graphite design system.
- Supabase Auth-protected admin with dashboard, editable services, pricing, projects, homepage copy, contact settings, media library and lead inbox.
- Persistent contact messages, lead statuses, saved reply history, owner notification, customer confirmation and admin reply emails.
- PostgreSQL migration, Polish seed content, Row Level Security and a protected Storage bucket.
- Metadata, JSON-LD, sitemap, robots and web manifest.

## Local setup

Requirements: Node.js 20+, npm and a Supabase project.

```powershell
npm.cmd install
Copy-Item .env.example .env.local
npm.cmd run dev
```

Open `http://localhost:3000`. Without Supabase variables, public demo content remains visible, `/admin` redirects to a configuration-aware login page, and the contact form returns a clear setup message.

## Database and first administrator

1. In Supabase SQL Editor, run `supabase/migrations/001_initial_schema.sql`, followed by `supabase/migrations/002_inbound_email_threads.sql`.
2. In **Authentication → Users**, create the first user with a strong password and confirm the email.
3. Copy the user UUID and run this once in SQL Editor:

```sql
insert into public.admin_profiles (id, full_name, is_admin)
values ('AUTH_USER_UUID', 'Właściciel studia', true);
```

4. Put the project URL, anon key and service-role key in `.env.local`, then sign in at `/admin/login`.

Never expose `SUPABASE_SERVICE_ROLE_KEY` or `RESEND_API_KEY` through `NEXT_PUBLIC_*`. New admins should be created in Supabase Auth and explicitly promoted in `admin_profiles`.

## Environment variables

| Variable | Purpose |
| --- | --- |
| `NEXT_PUBLIC_SUPABASE_URL` | Supabase project URL |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Browser-safe anonymous key |
| `SUPABASE_SERVICE_ROLE_KEY` | Server-only contact persistence |
| `RESEND_API_KEY` | Transactional email; optional in development |
| `EMAIL_FROM` / `OWNER_EMAIL` | Sender and studio notification address |
| `EMAIL_REPLY_ADDRESS` | Base inbound address, for example `reply@aureliainteriors.pl` |
| `RESEND_WEBHOOK_SECRET` | Signing secret for the Resend inbound webhook |
| `NEXT_PUBLIC_SITE_URL` | Canonical URL and admin email links |

When `RESEND_API_KEY` is absent in development, sanitized email payloads are logged. Production intentionally reports a configuration error instead of pretending delivery succeeded.

## Incoming customer replies

The admin inbox supports bidirectional email after `002_inbound_email_threads.sql` has been applied. In Resend, enable Receiving for `aureliainteriors.pl`, add the MX record shown by Resend to Vercel DNS, and create an `email.received` webhook pointing to:

```text
https://www.aureliainteriors.pl/api/webhooks/resend
```

Copy its signing secret to `RESEND_WEBHOOK_SECRET` in Vercel and set `EMAIL_REPLY_ADDRESS=reply@aureliainteriors.pl`. Deploy again after changing environment variables. Outgoing messages use a tagged address such as `reply+<conversation-token>@aureliainteriors.pl`; this keeps replies mapped to the correct protected admin conversation while presenting the Aurelia reply domain to customers. Incoming webhook deliveries are signature-verified, sender-validated, and deduplicated before persistence.

## Quality checks

```powershell
npm.cmd run typecheck
npm.cmd run lint
npm.cmd run build
```

## Vercel deployment

Push the repository to GitHub and import it into Vercel. Add every variable from `.env.example`, changing `NEXT_PUBLIC_SITE_URL` to the production domain. In Supabase Auth URL Configuration, add the Vercel production URL. Run the SQL migration before accepting leads, then verify login, one test message, owner/customer mail and an admin reply.

## Design research and dependencies

UI/UX Pro Max and Anthropic's frontend-design guidance informed the hierarchy, contrast, typography, focus states and reduced-motion behavior. UI/UX Pro Max was already installed, so no skill installation command was run. Hermes and additional Skills.sh skills were not installed because they duplicate guidance or target a different agent runtime. ReactBits was reviewed but not added; lightweight glass and transition patterns are implemented in CSS without an animation dependency.

The supplied images are original generated demo assets. Business address, phone, social links and prices are placeholders and must be replaced before a real launch.
