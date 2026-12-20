"use server";
import { revalidatePath } from "next/cache";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { createClient } from "@/supabase/server";

export async function getCurrentUser() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  return user;
}

export async function logoutAction() {
  const supabase = await createClient();
  await supabase.auth.signOut();
  revalidatePath("/", "layout");
}

export async function logoutUser() {
  const headersList = await headers();
  const referer = headersList.get("referer") || "/";

  const supabase = await createClient();
  await supabase.auth.signOut();
  redirect(referer);
}

export async function getAuthenticatedContext(options?: {
  requireAuth?: boolean;
}) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user && options?.requireAuth) {
    const headersList = await headers();
    const pathname = headersList.get("x-current-path") || "";
    const finalRedirect = pathname
      ? `/auth?next=${encodeURIComponent(pathname)}`
      : "/auth";

    redirect(finalRedirect);
  }

  return { user, supabase };
}

export async function getSession() {
  const supabase = await createClient();
  const {
    data: { session },
  } = await supabase.auth.getSession();

  return session;
}
