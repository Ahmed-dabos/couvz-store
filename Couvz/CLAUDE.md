# Claude Working Instructions for Couvz

**Last updated:** 2026-04-16  
**Tech Stack:** Next.js 14+ | Supabase Auth + DB | Drizzle ORM | shadcn/ui | TypeScript

---

## Project Overview

**Couvz** is a modern full-stack web application built with:
- **Frontend:** Next.js with App Router (React 18+)
- **Authentication:** Supabase Auth (email/password, OAuth, MFA)
- **Database:** PostgreSQL via Supabase
- **ORM:** Drizzle ORM with type-safe migrations
- **UI Framework:** shadcn/ui components + Tailwind CSS
- **Language:** TypeScript (strict mode)
- **API:** Server Components & Route Handlers

---

## Project Structure

```
couvz/
├── app/                          # Next.js App Router
│   ├── (auth)/                   # Auth-related routes (grouped)
│   │   ├── login/page.tsx
│   │   ├── signup/page.tsx
│   │   └── reset-password/page.tsx
│   ├── (dashboard)/              # Protected routes (grouped)
│   │   ├── layout.tsx            # Middleware checks auth here
│   │   ├── page.tsx              # Dashboard home
│   │   └── [resource]/           # Dynamic routes
│   ├── api/                       # API routes (Route Handlers)
│   │   ├── auth/                 # Auth endpoints
│   │   ├── [resource]/           # Resource endpoints
│   │   └── middleware.ts         # API-wide middleware
│   ├── layout.tsx                # Root layout
│   └── globals.css               # Global styles
├── lib/
│   ├── db/                       # Database setup
│   │   ├── client.ts             # Drizzle client instance
│   │   ├── schema.ts             # All table schemas
│   │   └── migrations/           # SQL migration files (auto-generated)
│   ├── auth/                     # Auth utilities
│   │   ├── supabase.ts           # Supabase client config
│   │   ├── session.ts            # Session helpers
│   │   └── middleware.ts         # Auth middleware
│   ├── hooks/
│   │   └── useAuth.ts            # Custom hooks
│   └── utils/
│       ├── cn.ts                 # Tailwind class merge utility
│       └── [utilities].ts
├── components/
│   ├── ui/                       # shadcn/ui components (auto-generated)
│   │   ├── button.tsx
│   │   ├── input.tsx
│   │   └── ...
│   ├── layout/                   # Page layout components
│   │   ├── Header.tsx
│   │   ├── Sidebar.tsx
│   │   └── Footer.tsx
│   ├── auth/                     # Auth-specific components
│   │   ├── LoginForm.tsx
│   │   └── SignupForm.tsx
│   └── [feature]/                # Feature-specific components
├── public/                       # Static assets
├── types/                        # Shared TypeScript types
│   └── index.ts
├── .env.local                    # Local environment variables
├── .env.example                  # Example env file (commit to repo)
├── drizzle.config.ts             # Drizzle configuration
├── package.json
├── tsconfig.json
├── tailwind.config.ts
└── next.config.js
```

---

## Key Conventions

### 1. Database & Drizzle ORM

- **Schema Definition:** All tables defined in `lib/db/schema.ts`
- **Type Safety:** Leverage Drizzle's built-in types; avoid `any`
- **Queries:** Use Drizzle client from `lib/db/client.ts`
- **Migrations:** Generated with `drizzle-kit generate:pg` — review before applying

**Example Query Pattern:**
```typescript
import { db } from '@/lib/db/client';
import { users } from '@/lib/db/schema';
import { eq } from 'drizzle-orm';

const user = await db.query.users.findFirst({
  where: eq(users.id, userId)
});
```

### 2. Supabase Authentication

- **Client Setup:** Use `@supabase/supabase-js` for client-side auth
- **Server Auth:** Use Supabase Admin Client (with service key) only in Route Handlers & Server Actions
- **Session Management:** Verify sessions in middleware for protected routes
- **MFA:** Implement as opt-in per user; handle in auth flow

**Auth Flow:**
- Public routes: `/login`, `/signup`, `/reset-password`
- Protected routes: Wrapped in `(dashboard)` group with middleware check
- Middleware checks session; redirects unauthenticated users to `/login`

### 3. React & Next.js Patterns

- **Server Components by default** — fetch data in Server Components
- **Client-side state:** `useState` only when necessary (forms, UI toggles, filters)
- **Form handling:** Use `<form>` elements with Server Actions or API Route Handlers
- **Data fetching:** Prefer Server Components + Drizzle over client-side fetch (SEO, performance)
- **Error boundaries:** Implement for graceful error handling
- **Loading states:** Use Suspense for async UI

### 4. UI Components (shadcn/ui)

- Components live in `components/ui/` (auto-managed by shadcn CLI)
- Extend components in feature folders if needed
- Always use TypeScript for component props
- Combine with Tailwind for consistent styling

### 5. Styling & Tailwind

- Use Tailwind utilities; avoid custom CSS unless unavoidable
- Configure design tokens in `tailwind.config.ts` (spacing, colors, etc.)
- Follow shadcn color scheme for consistency

### 6. Type Safety

- No `any` types — use generics or `unknown` if needed
- Share types in `types/index.ts` for cross-feature usage
- Database schema generates types automatically; use them in components

### 7. Environment Variables

- **Local:** `.env.local` (not committed)
- **Public:** Prefix with `NEXT_PUBLIC_` only for client-side vars
- **Template:** `.env.example` lists all required vars (committed)
- **Secrets:** Store in Supabase Settings or CI/CD secrets

---

## Common Tasks

### Adding a New Table
1. Define schema in `lib/db/schema.ts`
2. Run `drizzle-kit generate:pg` to create migration
3. Review SQL in `lib/db/migrations/`
4. Apply migration: `drizzle-kit push:pg`
5. Use generated types in components

### Creating a Protected Page
1. Place page in `app/(dashboard)/` group
2. Middleware automatically checks auth
3. Fetch user data in Server Component using Drizzle
4. Return error if user not authenticated

### Adding a New API Endpoint
1. Create `app/api/[resource]/route.ts`
2. Verify session in Route Handler
3. Use Drizzle for DB queries
4. Return JSON response with proper HTTP status codes

### Adding a UI Component
1. Install with shadcn CLI: `npx shadcn-ui@latest add [component]`
2. Customize in `components/ui/` if needed
3. Use in pages/components with proper TypeScript

---

## Development Workflow

```bash
# Install dependencies
npm install

# Set up environment
cp .env.example .env.local
# ... fill in Supabase credentials

# Run dev server
npm run dev

# Generate Drizzle migrations after schema changes
drizzle-kit generate:pg

# Run type checking
npm run typecheck
```

---

## What Claude Should Know

- **Always check types:** Use Drizzle-generated types for DB operations
- **Respect auth boundaries:** Public vs protected routes; always verify sessions
- **Server-first:** Fetch data server-side unless explicitly client-side
- **Migrations matter:** Always review generated SQL before applying
- **No hardcoding:** Use environment variables for config
- **Error handling:** Wrap async operations in try-catch; return meaningful errors
- **Code organization:** Follow folder structure; keep components focused
