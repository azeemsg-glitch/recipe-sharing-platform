"use client";

import { useActionState } from "react";
import type { AuthState } from "@/app/actions/auth";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

type Field = { name: string; label: string; type: string; placeholder?: string };

export function AuthForm({
  title,
  description,
  submitLabel,
  action,
  fields,
  footer,
  redirect,
}: {
  title: string;
  description: string;
  submitLabel: string;
  action: (prev: AuthState, formData: FormData) => Promise<AuthState>;
  fields: Field[];
  footer?: React.ReactNode;
  redirect?: string;
}) {
  const [state, formAction] = useActionState(action, {});

  return (
    <Card className="w-full max-w-md">
      <CardHeader>
        <CardTitle>{title}</CardTitle>
        <CardDescription>{description}</CardDescription>
      </CardHeader>
      <CardContent>
        <form action={formAction} className="space-y-4">
          {redirect && <input type="hidden" name="redirect" value={redirect} />}
          {state.error && (
            <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700 dark:bg-red-950/50">
              {state.error}
            </p>
          )}
          {state.success && (
            <p className="rounded-lg bg-green-50 px-3 py-2 text-sm text-green-700 dark:bg-green-950/50">
              {state.success}
            </p>
          )}
          {fields.map((field) => (
            <div key={field.name} className="space-y-2">
              <Label htmlFor={field.name}>{field.label}</Label>
              <Input
                id={field.name}
                name={field.name}
                type={field.type}
                required
                placeholder={field.placeholder}
              />
            </div>
          ))}
          <Button type="submit" className="w-full">
            {submitLabel}
          </Button>
        </form>
        {footer && <div className="mt-4 text-center text-sm text-stone-500">{footer}</div>}
      </CardContent>
    </Card>
  );
}
