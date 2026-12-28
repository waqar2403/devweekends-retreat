"use client";

import { useActionState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { signIn } from "./actions";

/** Opens the admin panel after signing in, or `next` when it is given. */
export function SignInForm({ next }: { next?: string }) {
  const [error, action, pending] = useActionState(signIn, null);
  return (
    <form action={action} className="paper mt-8 rounded-2xl border-3 border-ink bg-background p-5 sm:p-6">
      {next && <input type="hidden" name="next" value={next} />}
      <Label htmlFor="password" className="text-base">
        Password
      </Label>
      <Input
        id="password"
        name="password"
        type="password"
        autoComplete="current-password"
        required
        aria-invalid={error ? true : undefined}
        aria-describedby={error ? "password-error" : undefined}
        className="mt-2"
      />
      {error && (
        <p id="password-error" role="alert" className="mt-2 text-destructive">
          {error}
        </p>
      )}
      <Button type="submit" disabled={pending} className="mt-4 w-full">
        {pending ? "Signing in" : "Sign in"}
      </Button>
    </form>
  );
}
