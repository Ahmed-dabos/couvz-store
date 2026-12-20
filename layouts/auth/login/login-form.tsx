"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useTransition } from "react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { FormInput } from "@/components/inputs/form-input";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Field, FieldGroup } from "@/components/ui/field";
import { cn } from "@/lib/utils";
import { type LoginFormValues, loginSchema } from "./login.dto";
import { loginAction } from "./login.server";

type LoginFormProps = {
  redirectTo?: string;
  className?: string;
} & React.ComponentProps<"div">;

export function LoginForm({ redirectTo, className, ...props }: LoginFormProps) {
  const [isPending, startTransition] = useTransition();

  const form = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: "",
      password: "",
      redirectTo: redirectTo ?? "",
    },
  });

  function onSubmit(data: LoginFormValues) {
    startTransition(async () => {
      const result = await loginAction(data);

      if (!result.success || result.error) {
        form.setError("root", {
          message: result.error ?? "An unknown error occurred",
        });
        toast.error(result.error);
      } else {
        window.open(redirectTo ?? "/dashboard", "_self");
      }
    });
  }

  return (
    <div className={cn("flex flex-col gap-6", className)} {...props}>
      <Card className="w-full sm:max-w-md">
        <CardHeader className="text-center">
          <CardTitle className="text-xl">Welcome back</CardTitle>
          <CardDescription>Login with your account</CardDescription>
        </CardHeader>
        <CardContent>
          <form
            id="form-login"
            noValidate
            onSubmit={form.handleSubmit(onSubmit)}
          >
            <FieldGroup>
              <FormInput
                autoComplete="email"
                control={form.control}
                disabled={isPending}
                formId="form-login"
                label="Email"
                name="email"
                placeholder="m@example.com"
                type="email"
              />
              <FormInput
                autoComplete="current-password"
                control={form.control}
                disabled={isPending}
                formId="form-login"
                label="Password"
                name="password"
                placeholder="••••••••"
                type="password"
              />
            </FieldGroup>
          </form>
        </CardContent>
        <CardFooter>
          <Field orientation="horizontal">
            <Button
              className="flex-1"
              disabled={isPending}
              onClick={() => form.reset()}
              type="button"
              variant="outline"
            >
              Reset
            </Button>
            <Button
              className="flex-1"
              disabled={isPending}
              form="form-login"
              type="submit"
            >
              {isPending ? "Signing in..." : "Sign in"}
            </Button>
          </Field>
        </CardFooter>
      </Card>
    </div>
  );
}
