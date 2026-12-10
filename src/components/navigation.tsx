"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";

import { Button } from "@/components/ui/button";
import { useAuth } from "@/hooks/use-auth";
import { authClient } from "@/lib/auth-client";

export function Navigation() {
  const { user, isLoading } = useAuth();
  const router = useRouter();

  const handleSignOut = async () => {
    await authClient.signOut();
    router.push("/");
    router.refresh();
  };

  return (
    <nav className="dark sticky top-0 z-50 border-b border-border bg-background/80 backdrop-blur-sm">
      <div className="mx-auto flex h-16 w-full max-w-6xl items-center justify-between px-4 md:px-6">
        <Link
          href="/"
          className="rounded-md text-lg font-semibold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          ProCom
        </Link>

        <div className="flex items-center gap-3">
          {isLoading ? (
            <div
              aria-hidden
              className="size-8 animate-pulse rounded-full bg-muted"
            />
          ) : user ? (
            <>
              <span className="hidden max-w-xs truncate text-sm text-muted-foreground sm:inline">
                {user.name || user.email}
              </span>
              <Button
                variant="outline"
                size="lg"
                className="min-h-11"
                onClick={handleSignOut}
              >
                Sign out
              </Button>
            </>
          ) : (
            <Button
              variant="secondary"
              size="lg"
              className="min-h-11"
              asChild
            >
              <Link href="/auth">Sign in</Link>
            </Button>
          )}
        </div>
      </div>
    </nav>
  );
}
