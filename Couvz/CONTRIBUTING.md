# Contributing to Couvz

This guide ensures consistent code quality, architecture, and developer experience across the Couvz project.

---

## Architecture Overview

Couvz is built with **Next.js 14+ (App Router)** for the frontend, **Supabase** for authentication and database, **Drizzle ORM** for type-safe queries, and **shadcn/ui** for component library.

### Key Principles

1. **Type Safety First** — Leverage TypeScript and Drizzle-generated types; avoid `any`
2. **Server-by-Default** — Use Server Components; only Client Components when interactive
3. **Database at the Core** — Drizzle ORM is the single source of truth for schema and queries
4. **Auth Everywhere** — All protected routes check session; RLS policies enforce DB-level security
5. **Component Simplicity** — Small, focused components; pass data as props

---

## Development Workflow

### Setup

```bash
# Clone and install
git clone <repo>
cd couvz
npm install

# Configure environment
cp .env.example .env.local
# Add Supabase credentials:
# NEXT_PUBLIC_SUPABASE_URL=...
# NEXT_PUBLIC_SUPABASE_ANON_KEY=...
# SUPABASE_SERVICE_ROLE_KEY=... (server-side only)

# Start dev server
npm run dev

# Run TypeScript check
npm run typecheck
```

### Database Changes

```bash
# 1. Update schema in lib/db/schema.ts
# 2. Generate migration
npm run db:generate

# 3. Review migration in lib/db/migrations/
# 4. Apply migration
npm run db:push

# 5. Use new types in components
```

---

## Code Patterns

### 1. Fetching Data (Server Component)

✅ **Preferred:**
```typescript
// app/dashboard/page.tsx
import { db } from '@/lib/db/client';
import { users } from '@/lib/db/schema';

export default async function DashboardPage() {
  const allUsers = await db.select().from(users).limit(10);
  return <div>{/* render users */}</div>;
}
```

❌ **Avoid:**
```typescript
'use client';
import { useEffect, useState } from 'react';
export default function DashboardPage() {
  const [users, setUsers] = useState([]);
  useEffect(() => {
    fetch('/api/users').then(r => r.json()).then(setUsers);
  }, []);
  // ...
}
```

### 2. Mutations (Server Actions)

✅ **Preferred:**
```typescript
// app/actions.ts
'use server';
import { db } from '@/lib/db/client';
import { users } from '@/lib/db/schema';

export async function createUser(formData: FormData) {
  const email = formData.get('email') as string;
  const result = await db.insert(users).values({ email }).returning();
  return result[0];
}

// app/create-user.tsx
import { createUser } from '@/app/actions';
export default function CreateForm() {
  return (
    <form action={createUser}>
      <input name="email" type="email" required />
      <button type="submit">Create</button>
    </form>
  );
}
```

❌ **Avoid:**
```typescript
// Using useEffect + fetch for mutations
'use client';
export default function CreateForm() {
  async function handleSubmit(e) {
    e.preventDefault();
    const email = new FormData(e.target).get('email');
    await fetch('/api/users', { method: 'POST', body: JSON.stringify({ email }) });
  }
  return <form onSubmit={handleSubmit}>{/* ... */}</form>;
}
```

### 3. Authentication

✅ **Preferred:**
```typescript
// lib/auth/middleware.ts
import { getSession } from '@/lib/auth/session';

export async function middleware(request: NextRequest) {
  const session = await getSession();
  if (!session && request.nextUrl.pathname.startsWith('/dashboard')) {
    return NextResponse.redirect(new URL('/login', request.url));
  }
}

// app/(dashboard)/layout.tsx
import { getSession } from '@/lib/auth/session';
import { redirect } from 'next/navigation';

export default async function DashboardLayout({ children }) {
  const session = await getSession();
  if (!session) redirect('/login');
  
  return <div>{children}</div>;
}
```

❌ **Avoid:**
```typescript
// Checking auth on client-side only
'use client';
import { useEffect } from 'react';
export default function DashboardPage() {
  useEffect(() => {
    const session = localStorage.getItem('session');
    if (!session) window.location.href = '/login';
  }, []);
  // ...
}
```

### 4. Database Queries with Relations

✅ **Preferred:**
```typescript
import { db } from '@/lib/db/client';
import { users } from '@/lib/db/schema';
import { eq } from 'drizzle-orm';

// With relations
const user = await db.query.users.findFirst({
  where: eq(users.id, userId),
  with: {
    posts: { limit: 5, orderBy: (posts, { desc }) => [desc(posts.createdAt)] },
    profile: true
  }
});

// Simple select
const activeUsers = await db
  .select({ id: users.id, email: users.email })
  .from(users)
  .where(eq(users.active, true));
```

### 5. Components (UI + Logic Separation)

✅ **Preferred:**
```typescript
// components/UserCard.tsx (Server Component by default)
import { User } from '@/lib/db/schema';

export function UserCard({ user }: { user: User }) {
  return <div>{user.email}</div>;
}

// app/dashboard/page.tsx
import { db } from '@/lib/db/client';
import { UserCard } from '@/components/UserCard';

export default async function DashboardPage() {
  const users = await db.select().from(users).limit(10);
  return <div>{users.map(u => <UserCard key={u.id} user={u} />)}</div>;
}
```

❌ **Avoid:**
```typescript
// Logic mixed into component
'use client';
export function UserCard({ userId }: { userId: string }) {
  const [user, setUser] = useState(null);
  useEffect(() => {
    fetch(`/api/users/${userId}`).then(r => r.json()).then(setUser);
  }, [userId]);
  return <div>{user?.email}</div>;
}
```

---

## Folder Structure

### App Router (`app/`)

```
app/
├── (auth)/                 # Public auth routes (grouped)
│   ├── login/
│   ├── signup/
│   └── reset-password/
├── (dashboard)/            # Protected routes (grouped)
│   ├── layout.tsx          # Auth check here
│   ├── page.tsx            # Dashboard home
│   ├── settings/
│   └── [resource]/
├── api/
│   ├── auth/               # Auth endpoints (if using Route Handlers)
│   ├── [resource]/
│   └── middleware.ts       # API-level middleware
├── layout.tsx              # Root layout
├── globals.css             # Global styles
└── actions.ts              # Shared Server Actions
```

### Library (`lib/`)

```
lib/
├── db/
│   ├── client.ts           # Drizzle client instance
│   ├── schema.ts           # All table definitions
│   └── migrations/         # Auto-generated SQL
├── auth/
│   ├── supabase.ts         # Supabase client setup
│   ├── session.ts          # Session utilities
│   └── middleware.ts       # Auth middleware
├── hooks/
│   └── useAuth.ts          # Custom hooks (if needed)
└── utils/
    ├── cn.ts               # Tailwind merge utility
    └── [utilities].ts
```

### Components (`components/`)

```
components/
├── ui/                     # shadcn/ui (auto-generated)
│   ├── button.tsx
│   ├── input.tsx
│   └── ...
├── layout/                 # Page layout components
│   ├── Header.tsx
│   └── Sidebar.tsx
├── auth/                   # Auth-specific
│   ├── LoginForm.tsx
│   └── SignupForm.tsx
└── [feature]/              # Feature-specific
    ├── FeatureCard.tsx
    └── FeatureForm.tsx
```

---

## TypeScript & Type Safety

### Schema Types

Drizzle auto-generates types from your schema. Use them everywhere:

```typescript
import { users } from '@/lib/db/schema'; // This exports a type
import { InferSelectModel } from 'drizzle-orm';

type User = InferSelectModel<typeof users>;

export function UserCard({ user }: { user: User }) {
  return <div>{user.email}</div>;
}
```

### Avoid `any`

```typescript
// ❌ Never
const data: any = await db.query.users.findFirst(...);

// ✅ Instead, use Drizzle types or generics
const data = await db.query.users.findFirst(...);
type UserData = typeof data; // Inferred type
```

---

## Testing

- **Unit Tests:** Jest for utilities, hooks
- **Integration Tests:** Playwright for user flows
- **Database Tests:** Use a test database; seed fixtures before tests

```bash
npm run test              # Jest unit tests
npm run test:e2e          # Playwright integration tests
```

---

## Commit & PR Guidelines

- **Branch naming:** `feat/`, `fix/`, `chore/`, `docs/`
- **Commit messages:** Descriptive, e.g., "feat: add user profile page with Drizzle query"
- **PR description:** Explain *why*, reference related issues
- **Tests:** Include tests for new features
- **TypeScript:** No `any` types, all `tsconfig.json` strict rules pass
- **Linting:** `npm run lint` must pass

---

## Performance Checklist

- [ ] Data fetched server-side (not in useEffect)
- [ ] No unused dependencies
- [ ] Images optimized (use `<Image />`)
- [ ] Long lists use Suspense or pagination
- [ ] No N+1 queries (use Drizzle relations)
- [ ] API routes return early with proper status codes

---

## Security Checklist

- [ ] All protected routes check session
- [ ] Environment secrets in `.env.local`, never committed
- [ ] Admin operations use Service Role Key (Route Handlers only)
- [ ] RLS policies enforced at DB level
- [ ] User input validated (forms, API params)
- [ ] No sensitive data in URLs or logs

---

## Troubleshooting

### TypeScript errors after schema changes
```bash
npm run db:generate   # Regenerate migrations
npm run typecheck     # Re-check types
```

### Session issues
Check that middleware runs and `getSession()` returns a valid session. Verify Supabase session cookie is set.

### Drizzle query returns wrong data
Use `.with()` for relations; check RLS policies if user-scoped data is missing.

---

## Need Help?

- Review `CLAUDE.md` for project conventions
- Check Drizzle docs: https://orm.drizzle.team
- Check Next.js docs: https://nextjs.org/docs
- Check Supabase docs: https://supabase.com/docs
