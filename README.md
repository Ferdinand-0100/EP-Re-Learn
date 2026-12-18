# Re:Learn

Turn the pages you read into a personal quiz library with spaced-repetition review.

- Nailah Salmah         241401002
- Ferdinand             241401080           
- Meisrik Wahyuni       251401014

## Monorepo structure

```
apps/web/          Next.js app — UI, API routes, Inngest handler
apps/extension/    WXT browser extension (Phase 3)
packages/shared/   Zod schemas, TypeScript types, shared constants
supabase/          Postgres migrations and local dev config
```

## Getting started

### Prerequisites

- Node 22+
- pnpm 11+
- [Supabase CLI](https://supabase.com/docs/guides/cli)

### Install

```bash
pnpm install
```

### Local Supabase

```bash
supabase start          # starts local Postgres, Studio, Auth
supabase db push        # applies migrations
```

### Environment

Copy `apps/web/.env.example` to `apps/web/.env.local` and fill in the values.

### Dev server

```bash
pnpm dev
```

## Tech stack

| Concern | Choice |
|---------|--------|
| Web app | Next.js 15 App Router, TypeScript, Tailwind CSS, shadcn/ui |
| Database / Auth / Realtime | Supabase (Postgres + RLS) |
| Background jobs | Inngest |
| LLM | Vercel AI SDK + Zod structured output |
| Spaced repetition | ts-fsrs |
| Extraction | @mozilla/readability + linkedom |
| Extension | WXT + React (Manifest V3) |
| Email | Resend |
| Rate limiting | Upstash Ratelimit |
| Testing | Vitest (unit), Playwright (E2E) |
