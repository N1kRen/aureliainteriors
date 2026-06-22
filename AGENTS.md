# Repository Guidelines

## Product Scope

Build **Aurelia Interiors Studio**, a production-ready Polish website for a premium interior and kitchen renovation studio. The application must include a polished public frontend and a protected admin panel. Keep all public copy—and preferably admin copy—in Polish; use English for code, database identifiers, technical comments, and file names.

## Architecture & Project Structure

Use Next.js 15 App Router, TypeScript, Tailwind CSS, Supabase/PostgreSQL, and Vercel. Organize routes under `app/`, reusable UI in `components/`, server-side services in `lib/`, database definitions and seeds in `supabase/`, static assets in `public/`, and tests beside features or under `tests/`. Prefer Server Components and isolate interactive Client Components. Never expose service keys or server-only logic to the browser.

The database must cover site settings, services, pricing packages, projects, contact messages, message replies, testimonials, FAQ items, and media assets. Include Polish seed content, `.env.example`, and setup documentation.

## Required Functionality

Preserve the admin panel, SEO, accessibility, and existing behavior during every change. Admin users must manage homepage sections, services, pricing, projects/gallery, testimonials, FAQs, media, contact details, and customer messages. Protect all admin routes and never hardcode credentials.

Contact submissions must be validated server-side, persisted, and trigger an owner notification plus customer confirmation. Admin replies must be saved and emailed. Use Resend or SMTP; when credentials are absent, log sanitized development payloads without crashing.

## Design & Code Standards

Create mobile-first, semantic, accessible layouts with premium European editorial character. Prioritize typography, spacing, hierarchy, warmth, and consistency. Avoid generic SaaS styling, arbitrary gradients, excessive glass effects, and unnecessary ReactBits dependencies. Use reusable components, clear server/client boundaries, and Zod (or equivalent) for every form and mutation. Avoid overengineering.

## Workflow & Quality Gates

Before substantial work, write a short plan; maintain `PLANS.md` for long implementations. Once scripts exist, run `npm run lint`, `npm run typecheck`, and `npm run build`, fixing all errors before handoff. Add focused tests for validation, authorization, persistence, and email workflows. Use descriptive names such as `ServiceEditor.tsx`, `contact-message.schema.ts`, and `createAdminReply`.

Commits should be concise and imperative, for example `Add protected project editor`. Pull requests must explain scope, database or environment changes, verification performed, and include responsive screenshots for UI work. Every handoff must summarize changed files, local setup, required environment variables, first-admin creation, and Vercel deployment steps.
