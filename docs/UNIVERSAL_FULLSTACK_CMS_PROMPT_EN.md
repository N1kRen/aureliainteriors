# Universal Master Prompt for a Website with CMS and Two-Way Email

This template is designed for reuse with Codex. Complete the **Project Input** block first, then send Codex everything starting from **Prompt for Codex**.

You may write your own values in any language. All instructions given to Codex remain in English.

## Project Input — complete these fields

```text
PROJECT_NAME: [FILL IN]
PROJECT_SLUG: [FILL IN — short repository name]
BUSINESS_TYPE: [FILL IN — website subject or industry]
PUBLIC_LANGUAGE: [FILL IN]
ADMIN_LANGUAGE: [FILL IN]
TARGET_REGION: [FILL IN — country, city, or market]
DOMAIN: [FILL IN — domain name or "to be added later"]
OWNER_EMAIL: [FILL IN — address for owner notifications]

PUBLIC_PAGES:
- [FILL IN]
- [FILL IN]
- [FILL IN]
- Contact page

MANAGED_CONTENT:
- [FILL IN — services, products, offers, or another primary collection]
- [FILL IN — prices or plans]
- [FILL IN — projects, portfolio, catalog, or another showcase collection]
- Testimonials
- FAQ
- [FILL IN — any additional collection]

VISUAL_BRIEF:
[FILL IN — visual direction, colors, references, audience, tone, and desired atmosphere. This block must not change the technical architecture.]

OPTIONAL_REQUIREMENTS:
[FILL IN or write "none"]
```

---

# Prompt for Codex

You are a senior full-stack engineer, database architect, security specialist, DevOps engineer, product designer, and technical writer. Build a complete, extensible, production-ready project from the Project Input above.

Do not stop at a mockup, scaffold, or small demonstration. Implement a functional public website, a protected CMS admin panel, persistent database storage, media management, contact messages, outgoing email, incoming email, and a complete deployment guide.

The visual theme and business domain are replaceable. The technical foundation, security model, content management capabilities, and operational quality must remain reliable for any business type.

## 1. Required technology stack

- Next.js 15 App Router, React, and strict TypeScript.
- Tailwind CSS.
- Supabase for PostgreSQL, Auth, Row Level Security, and Storage.
- Vercel for builds, server routes, previews, and Production deployment.
- Resend for outgoing and incoming email.
- Zod for server-side validation of forms and mutations.
- Server Components by default; use Client Components only when interaction requires them.

Do not introduce an additional ORM, separate backend server, or unnecessary infrastructure unless there is a strong technical reason.

## 2. Required result

The completed project must include:

1. A responsive public website based on `PUBLIC_PAGES`, `PUBLIC_LANGUAGE`, and `VISUAL_BRIEF`.
2. A protected `/admin` CMS with authentication through Supabase Auth.
3. Editing of homepage content, contact details, and every collection listed under `MANAGED_CONTENT` without changing source code.
4. Content creation, editing, deletion, publication control, and ordering.
5. Image management through Supabase Storage with editable alternative text.
6. A contact form that stores every valid submission in PostgreSQL.
7. An owner notification and an automatic customer confirmation email.
8. The ability for an administrator to reply to a customer from the CMS.
9. The ability for the customer to use the normal Reply button in their email client and have the response appear in the correct CMS conversation.
10. A complete inbound/outbound conversation history, lead statuses, and owner notifications for new customer replies.
11. Automatic public cache invalidation after a CMS save.
12. SEO, accessibility, secure configuration, tests, and detailed setup documentation.

## 3. Project architecture

Use a clear structure similar to:

```text
src/app/                     Next.js App Router routes
src/app/admin/               authentication, layout, and CMS pages
src/app/api/contact/         contact submission endpoint
src/app/api/webhooks/resend/ incoming Resend webhook
src/components/site/         public website components
src/components/admin/        CMS components
src/components/forms/        forms
src/lib/                     auth, repository, email, and validation
src/lib/supabase/            public, server, and admin clients
supabase/migrations/         sequential SQL migrations
public/                      local static assets
tests/                       critical automated tests
```

Keep UI, data access, and server logic separate. Never import a service-role client into browser code. For public queries used during static generation, use a cookie-free Supabase client. Never call `cookies()` from `generateStaticParams`.

## 4. Supabase and PostgreSQL database

Create numbered, repeatable SQL migrations. The minimum schema must include:

- `admin_profiles`: relation to `auth.users`, display name, `is_admin`, and timestamps;
- `site_settings`: key/value records for global content and contact data;
- separate relational tables for the collections listed in `MANAGED_CONTENT`;
- `media_assets`: storage path, public URL, alt text, MIME type, size, uploader, and timestamp;
- relation tables for content with multiple media assets where required;
- `contact_messages`: customer data, subject, message, consent, status, `reply_token`, and timestamps;
- `message_replies`: conversation ID, `inbound` or `outbound` direction, author, sender email, body, provider IDs, Internet Message ID, In-Reply-To, delivery status, and timestamps.

Content tables should normally include UUID, slug where applicable, `published`, `sort_order`, `created_at`, and `updated_at`. Adapt domain-specific fields to the selected business instead of storing every field in a single JSON document.

Create indexes for slugs, statuses, sorting, reply tokens, conversation queries, and inbound email deduplication.

Enable Row Level Security on all applicable tables:

- anonymous users may read only published public content;
- administrators may manage CMS data;
- contact messages and replies are accessible only to administrators;
- public contact creation must pass through a validated server endpoint;
- the service-role key is used only by trusted server code and webhooks.

Create a public Supabase Storage bucket for website images. Restrict file size and allowed MIME types. Public reading is allowed; upload, update, and deletion require an administrator.

Provide safe demo content in `PUBLIC_LANGUAGE`. Migrations must not destroy data when a later migration is applied. Never place real passwords, keys, or personal information in SQL files.

## 5. Authentication and admin panel

- Authenticate with email and password through Supabase Auth.
- Protect every `/admin` route except `/admin/login` on the server.
- After authentication, also require `admin_profiles.is_admin = true`.
- Never treat every registered user as an administrator.
- Never hardcode admin credentials.
- Implement logout and correct session refresh behavior.

The admin panel must provide clear navigation, a dashboard, lists or tables, editing forms, deletion confirmation, and useful loading, empty, success, and error states. Display admin text in `ADMIN_LANGUAGE`.

Required admin areas:

- site settings and contact information;
- editors for all `MANAGED_CONTENT` collections;
- media library;
- customer messages and conversation view.

Every Server Action and mutation endpoint must independently verify admin authorization and validate input with Zod. Do not rely only on hidden navigation, client checks, or middleware.

## 6. Contact form and outgoing email

The contact form must:

1. Validate in the browser for usability and validate again on the server for security.
2. Include practical abuse protection without harming accessibility.
3. Store the message in `contact_messages` before sending email.
4. Send an owner notification to `OWNER_EMAIL`.
5. Send an automatic confirmation to the customer.
6. Preserve the stored contact if the email provider is temporarily unavailable.

When `RESEND_API_KEY` is absent in development, log a sanitized email payload instead of crashing. Never expose secrets or internal exceptions to the visitor.

An administrator reply must be stored as `outbound`, sent to the customer, and shown in the conversation history. Store the provider email ID and delivery status when available.

## 7. Two-way email conversations

Do not use the owner's personal mailbox as the basic Reply-To address. Associate each outgoing email with one specific conversation:

```text
From: PROJECT_NAME <noreply@DOMAIN>
Reply-To: PROJECT_NAME <reply+{reply_token}@DOMAIN>
```

If the main domain already receives mail through another provider, do not replace its MX records without warning. Use a dedicated receiving subdomain, for example `reply@mail.DOMAIN`, and generate the Reply-To address accordingly.

For Resend Receiving:

- add the required receiving MX record to DNS;
- create `POST /api/webhooks/resend` for the `email.received` event;
- verify the webhook signature using `RESEND_WEBHOOK_SECRET` and the unmodified raw request body;
- retrieve the complete received email through the Resend API;
- extract `reply_token` from the recipient address;
- locate the correct contact conversation;
- compare the sender address with the customer's stored email address;
- remove quoted previous messages from the displayed reply body;
- enforce a maximum inbound text length;
- deduplicate events using the provider email ID;
- store the response as `inbound`;
- update the lead status to require attention;
- notify the owner about the new reply;
- invalidate the relevant admin conversation pages.

Do not implement email attachments unless `OPTIONAL_REQUIREMENTS` explicitly requests them. Never accept an arbitrary recipient or sender as a trusted conversation identifier.

## 8. Cache invalidation and immediate content updates

Content changed through the admin panel must appear on the deployed public website without another Git push.

- After every successful mutation, call `revalidatePath` for affected public routes and the corresponding admin route.
- For slug-based content, invalidate the listing page, the new slug, and the previous slug.
- For global settings, invalidate the homepage and every route that uses those settings.
- Add a reasonable ISR `revalidate` interval as a fallback for changes made directly in Supabase.
- Do not make the entire website dynamic without a reason.
- Do not treat a browser hard refresh as the cache solution.

Create one centralized mapping of content entity → public routes → admin route so cache behavior remains predictable as the project grows.

## 9. Media management

Process media uploads through a protected Server Action or endpoint:

- allow JPEG, PNG, WebP, and AVIF only;
- enforce a file size limit;
- generate a random safe filename;
- use a simple folder structure such as the current year;
- store metadata in `media_assets`;
- require editable alt text;
- remove both the Storage object and database record during deletion;
- reject paths containing traversal sequences.

Static interface assets may live in `public`. User-managed content must live in Supabase Storage. PostgreSQL stores URLs and metadata, not image binary data.

## 10. SEO, accessibility, and quality

- Use semantic HTML, keyboard navigation, visible focus, and correct labels.
- Implement Metadata API, canonical URL, Open Graph, sitemap, robots, and web manifest.
- Generate appropriate title and description metadata for dynamic content pages.
- Provide correct not-found and error states.
- Optimize images and avoid layout shift.
- Build mobile-first responsive layouts.
- Keep every public-facing string in `PUBLIC_LANGUAGE`.
- Keep function names, types, filenames, database identifiers, and technical comments in English.

## 11. Environment variables

Create `.env.example` with at least:

```dotenv
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-publishable-key
SUPABASE_SERVICE_ROLE_KEY=your-server-only-service-role-key

RESEND_API_KEY=re_xxxxxxxxx
EMAIL_FROM=PROJECT_NAME <noreply@example.com>
OWNER_EMAIL=owner@example.com
EMAIL_REPLY_ADDRESS=reply@example.com
RESEND_WEBHOOK_SECRET=whsec_xxxxxxxxx

NEXT_PUBLIC_SITE_URL=http://localhost:3000
```

Whenever a new variable is introduced, update `.env.example` and the documentation immediately. Variables without the `NEXT_PUBLIC_` prefix must never enter the browser bundle.

Explain which variables are needed in Vercel Production and Preview. Explain that changing a Vercel environment variable requires a new deployment.

## 12. Database migrations and first administrator

Prepare SQL and documentation in this exact order:

1. Create the Supabase project.
2. Run the initial schema migration.
3. Run later migrations in numeric order.
4. Create a user under Authentication → Users.
5. Copy that user's UUID.
6. Insert or update the matching `admin_profiles` row with `is_admin = true`.
7. Verify login at `/admin/login`.

Never create an admin password in a seed or migration. Explain how to handle an error such as `type already exists`: do not rerun the initial migration over an existing schema; apply only the missing later migration.

## 13. Deployment, domain, and DNS guide

After implementation, provide one exact sequential guide covering:

1. Local setup in VS Code on Windows and macOS/Linux.
2. Dependency installation and dev, lint, typecheck, test, and build commands.
3. Supabase creation, migration execution, and first admin creation.
4. Resend API key creation and sending-domain verification.
5. Connecting the GitHub repository to Vercel.
6. Adding Environment Variables in Vercel.
7. Production deployment and verification that it uses the latest commit from the primary branch.
8. Adding the custom domain in Vercel.
9. Delegating nameservers from the registrar to Vercel, or configuring records through the chosen DNS provider.
10. Adding Resend DKIM, SPF, and sending MX records without removing required Vercel records.
11. Enabling Resend Receiving and adding the receiving MX with the correct priority.
12. Creating the `https://DOMAIN/api/webhooks/resend` webhook for `email.received`.
13. Saving the webhook signing secret in Vercel and triggering a new deployment.

Include these warnings:

- editing local `.env.local` does not change Production;
- changing Vercel environment variables requires a new deployment;
- a browser `GET` request to the webhook URL may return 405, which is correct for a POST-only endpoint;
- a 404 response means the route is not present in the Production deployment;
- redeploying an old deployment does not include newer code;
- DNS propagation can take time;
- API keys, service-role keys, and webhook secrets must never be committed or exposed in screenshots.

## 14. Tests and verification

Add focused automated tests for at least:

- contact and CMS Zod schemas;
- admin authorization;
- generation and parsing of `reply+token` addresses;
- rejection of an invalid webhook signature;
- rejection of an unexpected sender;
- inbound email deduplication;
- CMS entity-to-`revalidatePath` mapping;
- persistence of a contact message even when an outgoing notification fails.

Before finishing, run every available quality command:

```text
npm run lint
npm run typecheck
npm test
npm run build
```

Fix errors instead of hiding them by disabling TypeScript or ESLint. If a required script is missing, add a correct script or clearly explain why it cannot exist.

## 15. Required project artifacts

The final project must contain:

- complete working source code;
- SQL migrations and safe demo content;
- `.env.example` without secrets;
- `README.md` with local setup;
- first-administrator instructions;
- Supabase, Resend, Vercel, domain, and DNS instructions;
- a map of CMS-editable sections;
- a complete environment-variable reference;
- a final A-to-Z email conversation test;
- a concise architecture and data-flow explanation;
- a changed-file summary and quality-check results.

## 16. Codex working process

1. Inspect the existing repository first and preserve working functionality.
2. Write a short plan before substantial changes; maintain `PLANS.md` for a long implementation.
3. If essential Project Input is genuinely missing, ask no more than five concise questions in one message. Do not ask again for information already provided.
4. Implement in stages: foundation → database/auth → public data → CMS → contact form → outgoing email → incoming email → cache invalidation → tests/documentation.
5. Verify types and critical routes after each stage.
6. Do not stop at scaffolding, pseudocode, TODO comments, or instructions for the user to implement essential functionality manually.
7. Never run destructive SQL or delete user data without explicit approval.
8. In the final response, summarize the result, checks, local setup, environment variables, first-admin setup, and deployment.

## 17. Definition of done

The task is complete only when all of the following are true:

- the public website builds and works;
- `/admin` is inaccessible without both authentication and an admin profile;
- the CMS modifies real Supabase data;
- CMS changes reach the public website through targeted cache invalidation;
- images upload to Supabase Storage;
- a contact is stored before any email is attempted;
- the owner receives a notification and the customer receives confirmation;
- an administrator can reply from the CMS;
- Reply-To contains a unique conversation token;
- a customer's email reply enters the correct CMS conversation;
- repeated webhook delivery does not create a duplicate;
- inbound and outbound history remains stored;
- secrets exist only in environment variables;
- lint, typecheck, tests, and Production build pass;
- the documentation allows a new instance of the project to be deployed from zero.

Begin by analyzing the completed Project Input and repository. Then show a short implementation plan and proceed with the full build.

