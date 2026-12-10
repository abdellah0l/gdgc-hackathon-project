"use client";

import { useEffect, useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useAuth } from "@/hooks/use-auth";
import { authClient } from "@/lib/auth-client";
import { cn } from "@/lib/utils";
import LoadingSpinner from "@/components/loading-spinner";

type AuthMode = "sign-in" | "sign-up";
type FieldName = "name" | "email" | "password";
type FieldErrors = Partial<Record<FieldName, string>>;
type AuthFormProps = {
  redirectTo: "/dashboard" | "/dashboard/new";
};

const minimumPasswordLength = 8;

export default function AuthForm({ redirectTo }: AuthFormProps) {
  const router = useRouter();
  const { isLoading, isSignedIn } = useAuth();
  const [mode, setMode] = useState<AuthMode>("sign-in");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const isSignUp = mode === "sign-up";

  useEffect(() => {
    if (!isLoading && isSignedIn) {
      router.replace(redirectTo);
    }
  }, [isLoading, isSignedIn, redirectTo, router]);

  function changeMode(nextMode: AuthMode) {
    setMode(nextMode);
    setFieldErrors({});
    setFormError(null);
    setSuccessMessage(null);
  }

  function clearFieldError(field: FieldName) {
    setFieldErrors((current) => {
      const next = { ...current };
      delete next[field];
      return next;
    });
    setFormError(null);
    setSuccessMessage(null);
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setFormError(null);
    setSuccessMessage(null);

    const form = event.currentTarget;
    const formData = new FormData(form);
    const name = String(formData.get("name") ?? "").trim();
    const email = String(formData.get("email") ?? "").trim();
    const password = String(formData.get("password") ?? "");
    const emailField = form.elements.namedItem("email");
    const errors: FieldErrors = {};

    if (isSignUp && !name) {
      errors.name = "Enter your name.";
    }
    if (!email) {
      errors.email = "Enter your email address.";
    } else if (
      !(emailField instanceof HTMLInputElement) ||
      !emailField.checkValidity()
    ) {
      errors.email = "Enter a valid email address.";
    }
    if (!password) {
      errors.password = "Enter your password.";
    } else if (password.length < minimumPasswordLength) {
      errors.password = `Use at least ${minimumPasswordLength} characters.`;
    }

    setFieldErrors(errors);
    if (Object.keys(errors).length > 0) {
      return;
    }

    setIsSubmitting(true);
    try {
      if (isSignUp) {
        const { error } = await authClient.signUp.email({
          name,
          email,
          password,
        });
        if (error) {
          setFormError(
            "We couldn't create your account. Check your details or try signing in.",
          );
          return;
        }
        setSuccessMessage("Account created. Redirecting...");
      } else {
        const { error } = await authClient.signIn.email({
          email,
          password,
        });
        if (error) {
          setFormError("Email or password is incorrect. Please try again.");
          return;
        }
        setSuccessMessage("Signed in. Redirecting...");
      }

      router.replace(redirectTo);
      router.refresh();
    } catch {
      setFormError(
        "We couldn't reach the authentication service. Please try again.",
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <main className="px-4 py-12 md:px-6">
      <Card className="mx-auto w-full max-w-md rounded-lg border-transparent p-4 shadow-none md:p-6">
        {isLoading || isSignedIn ? (
          <CardContent className="flex flex-col items-center gap-4 px-0 py-6 text-center">
            <span aria-hidden="true">
              <LoadingSpinner />
            </span>
            <p className="text-base text-muted-foreground" role="status">
              {isSignedIn
                ? "You're signed in. Redirecting..."
                : "Checking your session..."}
            </p>
          </CardContent>
        ) : (
          <>
            <CardHeader className="px-0">
              <CardTitle className="text-center">
                <h1 className="text-2xl font-semibold">
                  {isSignUp ? "Create your account" : "Welcome back"}
                </h1>
              </CardTitle>
              <CardDescription className="text-center text-base">
                {isSignUp
                  ? "Sign up to start testing your product ideas."
                  : "Sign in to continue to your ProCom dashboard."}
              </CardDescription>
            </CardHeader>

            <CardContent className="grid gap-6 px-0">
              <div
                aria-label="Choose sign-in or sign-up"
                className="grid grid-cols-2 gap-2 rounded-md bg-muted p-1"
                role="group"
              >
                <Button
                  aria-pressed={!isSignUp}
                  className={cn("min-h-11", !isSignUp && "bg-card hover:bg-card")}
                  disabled={isSubmitting}
                  onClick={() => changeMode("sign-in")}
                  type="button"
                  variant={!isSignUp ? "outline" : "ghost"}
                >
                  Sign in
                </Button>
                <Button
                  aria-pressed={isSignUp}
                  className={cn("min-h-11", isSignUp && "bg-card hover:bg-card")}
                  disabled={isSubmitting}
                  onClick={() => changeMode("sign-up")}
                  type="button"
                  variant={isSignUp ? "outline" : "ghost"}
                >
                  Sign up
                </Button>
              </div>

              <form
                key={mode}
                className="grid gap-4"
                noValidate
                onSubmit={handleSubmit}
              >
                {isSignUp && (
                  <div className="grid gap-2">
                    <Label htmlFor="name">Name</Label>
                    <Input
                      autoComplete="name"
                      aria-describedby={fieldErrors.name ? "name-error" : undefined}
                      aria-invalid={Boolean(fieldErrors.name)}
                      disabled={isSubmitting}
                      id="name"
                      maxLength={50}
                      name="name"
                      onChange={() => clearFieldError("name")}
                      required
                    />
                    {fieldErrors.name && (
                      <p className="text-sm text-destructive" id="name-error">
                        {fieldErrors.name}
                      </p>
                    )}
                  </div>
                )}

                <div className="grid gap-2">
                  <Label htmlFor="email">Email</Label>
                  <Input
                    autoComplete="email"
                    aria-describedby={
                      fieldErrors.email ? "email-error" : undefined
                    }
                    aria-invalid={Boolean(fieldErrors.email)}
                    disabled={isSubmitting}
                    id="email"
                    maxLength={50}
                    name="email"
                    onChange={() => clearFieldError("email")}
                    required
                    type="email"
                  />
                  {fieldErrors.email && (
                    <p className="text-sm text-destructive" id="email-error">
                      {fieldErrors.email}
                    </p>
                  )}
                </div>

                <div className="grid gap-2">
                  <Label htmlFor="password">Password</Label>
                  <Input
                    autoComplete={isSignUp ? "new-password" : "current-password"}
                    aria-describedby={
                      fieldErrors.password ? "password-error" : undefined
                    }
                    aria-invalid={Boolean(fieldErrors.password)}
                    disabled={isSubmitting}
                    id="password"
                    maxLength={128}
                    minLength={minimumPasswordLength}
                    name="password"
                    onChange={() => clearFieldError("password")}
                    required
                    type="password"
                  />
                  {fieldErrors.password && (
                    <p
                      className="text-sm text-destructive"
                      id="password-error"
                    >
                      {fieldErrors.password}
                    </p>
                  )}
                </div>

                {formError && (
                  <p
                    aria-live="polite"
                    className="text-sm text-destructive"
                    role="alert"
                  >
                    {formError}
                  </p>
                )}
                {successMessage && (
                  <p
                    aria-live="polite"
                    className="text-sm text-muted-foreground"
                    role="status"
                  >
                    {successMessage}
                  </p>
                )}

                <Button
                  className="min-h-11 w-full"
                  disabled={isSubmitting}
                  size="lg"
                  type="submit"
                >
                  {isSubmitting ? (
                    <>
                      <span aria-hidden="true">
                        <LoadingSpinner size="sm" />
                      </span>
                      {isSignUp ? "Creating account..." : "Signing in..."}
                    </>
                  ) : isSignUp ? (
                    "Create account"
                  ) : (
                    "Sign in"
                  )}
                </Button>
              </form>

              <p className="text-center text-sm text-muted-foreground">
                <Link
                  className="text-primary underline-offset-4 hover:underline"
                  href="/"
                >
                  Back to ProCom
                </Link>
              </p>
            </CardContent>
          </>
        )}
      </Card>
    </main>
  );
}
