# Quick Reference Guide

Fast lookup for common tasks in the Couvz project.

## Database Operations

### Query Examples

```typescript
import { db } from '@/lib/db/client';
import { users, posts } from '@/lib/db/schema';
import { eq, desc, like, and } from 'drizzle-orm';

// Select all
const allUsers = await db.select().from(users);

// Select with where
const user = await db.query.users.findFirst({
  where: eq(users.id, '123')
});

// Select multiple with filter
const activePosts = await db
  .select()
  .from(posts)
  .where(and(
    eq(posts.published, true),
    like(posts.title, '%React%')
  ));

// Select with relations
const userWithPosts = await db.query.users.findFirst({
  where: eq(users.id, '123'),
  with: { posts: true }
});

// Select with aggregation
const postCount = await db
  .select({ count: count(posts.id) })
  .from(posts)
  .where(eq(posts.userId, '123'));

// Insert
const newUser = await db
  .insert(users)
  .values({ email: 'test@example.com' })
  .returning();

// Update
const updated = await db
  .update(users)
  .set({ email: 'new@example.com' })
  .where(eq(users.id, '123'))
  .returning();

// Delete
await db.delete(users).where(eq(users.id, '123'));
```

### Add a New Table

1. **Update schema** in `lib/db/schema.ts`:
   ```typescript
   import { pgTable, text, timestamp } from 'drizzle-orm/pg-core';
   
   export const comments = pgTable('comments', {
     id: text('id').primaryKey(),
     postId: text('post_id').references(() => posts.id),
     content: text('content').notNull(),
     createdAt: timestamp('created_at').defaultNow()
   });
   ```

2. **Generate migration**:
   ```bash
   npm run db:generate
   ```

3. **Review** `lib/db/migrations/` SQL

4. **Apply migration**:
   ```bash
   npm run db:push
   ```

---

## Authentication

### Check User Session

```typescript
// Server Component
import { getSession } from '@/lib/auth/session';
import { redirect } from 'next/navigation';

export default async function ProtectedPage() {
  const session = await getSession();
  if (!session) redirect('/login');
  
  return <div>User: {session.user.email}</div>;
}
```

### Protect a Route

Place the page inside `app/(dashboard)/` and middleware will auto-check:

```
app/(dashboard)/
  layout.tsx    <- Middleware verifies session here
  page.tsx
```

### Sign Up / Login (Client-Side)

```typescript
'use client';
import { createClient } from '@supabase/supabase-js';

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
);

// Sign up
const { error } = await supabase.auth.signUp({
  email: 'test@example.com',
  password: 'secure123'
});

// Sign in
const { error } = await supabase.auth.signInWithPassword({
  email: 'test@example.com',
  password: 'secure123'
});

// Sign out
await supabase.auth.signOut();
```

### Admin Operations (Server-Only)

```typescript
// lib/auth/supabase.ts or Route Handler
import { createClient } from '@supabase/supabase-js';

const supabase = createClient(
  process.env.SUPABASE_URL,
  process.env.SUPABASE_SERVICE_ROLE_KEY
);

// Admin: Create user
const { data, error } = await supabase.auth.admin.createUser({
  email: 'user@example.com',
  password: 'secure123',
  email_confirm: true
});

// Admin: Delete user
await supabase.auth.admin.deleteUser(userId);
```

---

## Components & UI

### Using shadcn Components

```bash
# Install component
npx shadcn-ui@latest add button

# Use in component
import { Button } from '@/components/ui/button';

export default function MyComponent() {
  return <Button onClick={() => alert('Clicked!')}>Click me</Button>;
}
```

### Server Component with Data

```typescript
// app/users/page.tsx
import { db } from '@/lib/db/client';
import { users } from '@/lib/db/schema';
import { UserCard } from '@/components/UserCard';

export default async function UsersPage() {
  const allUsers = await db.select().from(users).limit(20);
  
  return (
    <div className="grid gap-4">
      {allUsers.map(user => (
        <UserCard key={user.id} user={user} />
      ))}
    </div>
  );
}
```

### Form with Server Action

```typescript
// app/create-user/page.tsx
import { createUser } from '@/app/actions';

export default function CreateUserPage() {
  return (
    <form action={createUser}>
      <input name="email" type="email" placeholder="Email" required />
      <input name="name" type="text" placeholder="Name" required />
      <button type="submit">Create User</button>
    </form>
  );
}

// app/actions.ts
'use server';
import { db } from '@/lib/db/client';
import { users } from '@/lib/db/schema';

export async function createUser(formData: FormData) {
  const email = formData.get('email') as string;
  const name = formData.get('name') as string;
  
  const result = await db
    .insert(users)
    .values({ email, name })
    .returning();
  
  return result[0];
}
```

---

## Styling

### Tailwind Utilities

```typescript
// Use className with Tailwind utilities
<div className="flex gap-4 p-6 bg-slate-100 rounded-lg">
  <h1 className="text-2xl font-bold text-blue-600">Title</h1>
  <p className="text-sm text-gray-600">Subtitle</p>
</div>

// Use cn() to conditionally combine classes
import { cn } from '@/lib/utils';

<button className={cn(
  'px-4 py-2 rounded',
  isActive ? 'bg-blue-600 text-white' : 'bg-gray-200'
)}>
  Click
</button>
```

---

## Environment Variables

### Local Development

1. Copy `.env.example` to `.env.local`
2. Fill in Supabase credentials from https://app.supabase.com > Settings > API
3. Restart dev server

### Production

Set in your hosting platform (Vercel, etc.):
- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_ANON_KEY`
- `SUPABASE_SERVICE_ROLE_KEY`

---

## Development Commands

```bash
# Development
npm run dev                 # Start dev server at http://localhost:3000

# Type checking
npm run typecheck           # Check TypeScript errors

# Database
npm run db:generate         # Create migration from schema changes
npm run db:push             # Apply pending migrations
npm run db:studio           # Open Drizzle Studio (local DB viewer)

# Linting
npm run lint                # Run ESLint

# Building
npm run build               # Production build
npm run start               # Start production server
```

---

## Common Errors & Fixes

| Error | Fix |
|-------|-----|
| `Session not found` | Check middleware runs; verify Supabase session cookie |
| `Type not found` | Run `npm run db:generate` to regenerate types from schema |
| `RLS policy denies access` | Check RLS policies in Supabase > SQL Editor; ensure user is authenticated |
| `NEXT_PUBLIC_* undefined` | Add to `.env.local`; restart dev server |
| `Drizzle relation missing` | Use `.with()` in query; check schema relations are defined |

---

## File Locations Cheat Sheet

| Need | Location |
|------|----------|
| Create page | `app/[feature]/page.tsx` |
| Create component | `components/[feature]/Component.tsx` |
| Create API route | `app/api/[resource]/route.ts` |
| Define table | `lib/db/schema.ts` |
| Database client | `lib/db/client.ts` |
| Get session | `lib/auth/session.ts` |
| Server action | `app/actions.ts` or same file with `'use server'` |
| Global styles | `app/globals.css` |
| Tailwind config | `tailwind.config.ts` |
| Environment vars | `.env.local` (local dev) |

---

## Links & Resources

- **Next.js Docs:** https://nextjs.org/docs
- **Drizzle Docs:** https://orm.drizzle.team
- **Supabase Docs:** https://supabase.com/docs
- **shadcn/ui Docs:** https://ui.shadcn.com
- **Tailwind CSS:** https://tailwindcss.com/docs
