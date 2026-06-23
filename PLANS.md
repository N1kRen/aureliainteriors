# Implementation Plan

## Decisions

- Stack: Next.js 15 App Router, TypeScript, Tailwind CSS 4, Supabase Auth/Postgres/Storage, Resend, Zod, React Hook Form.
- Visual direction: quiet architectural editorial; warm ivory, smoked oak, graphite and restrained brass; Cormorant Garamond with Manrope.
- Skills: UI/UX Pro Max and Anthropic frontend-design principles used. Hermes and additional Skills.sh packages skipped because they duplicate guidance or target other agent runtimes.
- ReactBits: no dependency installed. Its restrained reveal/glass ideas are implemented with CSS to reduce client JavaScript and preserve reduced-motion accessibility.
- Images: original generated architectural imagery is stored locally under `public/images/`.

## Delivery stages

1. Establish design system, content model, SEO shell, and responsive public routes.
2. Add Supabase SQL migration, SSR clients, protected admin routes, and CRUD server actions.
3. Implement contact persistence, message history, status workflow, uploads, and Resend fallback.
4. Document local setup, first-admin bootstrap, and Vercel deployment.
5. Run typecheck, lint, build, and browser checks at mobile and desktop widths.

## Inbound email conversations

1. Extend `contact_messages` with a stable reply token and make `message_replies` support both inbound customer messages and outbound admin replies without removing existing rows.
2. Use `reply@aureliainteriors.pl` as the configured base address and generate tagged reply addresses (`reply+<token>@...`) so each incoming email maps to exactly one admin conversation.
3. Add a signed Resend `email.received` webhook that retrieves the full message, validates the sender, deduplicates deliveries, stores the customer reply, and notifies the owner.
4. Render inbound and outbound messages distinctly in the protected admin thread while preserving the current status and reply workflow.
5. Document the Supabase migration, Resend Receiving/MX/webhook setup, and Vercel environment variables; verify with typecheck, lint, build, and focused route tests.
