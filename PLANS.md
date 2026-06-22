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
