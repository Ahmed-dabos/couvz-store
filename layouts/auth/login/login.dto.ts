import { z } from "zod/v3";

export const loginSchema = z.object({
  email: z
    .string()
    .min(1, "Email is required.")
    .email("Please enter a valid email address."),
  password: z
    .string()
    .min(1, "Password is required.")
    .min(6, "Password must be at least 6 characters."),
  redirectTo: z.string().optional(),
});

export type LoginFormValues = z.infer<typeof loginSchema>;
