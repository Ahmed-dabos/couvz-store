"use server";

import { handleServerActionError } from "@/lib/helpers";
import { createClient } from "@/supabase/server";
import { type LoginFormValues, loginSchema } from "./login.dto";

export type LoginState = {
  error?: string;
};

export async function loginAction(data: LoginFormValues) {
  try {
    const validatedData = loginSchema.parse(data);
    const { email, password } = validatedData;
    const supabase = await createClient();
    const { error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    if (error) {
      throw new Error(error.message);
    }

    return { success: true, data: null, error: null };
  } catch (error) {
    return handleServerActionError(error);
  }
}
