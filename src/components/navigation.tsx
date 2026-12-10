"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { LogOut, MapPin, PackageCheck } from "lucide-react";

import { Button } from "@/components/ui/button";
import { useAuth } from "@/hooks/use-auth";
import { authClient } from "@/lib/auth-client";
import { cn } from "@/lib/utils";

export function Navigation() {
  const { user, isLoading } = useAuth();
  const router = useRouter();
  const pathname = usePathname();

  // Buyers on a pre-order page are not sellers, and /auth is already the sign-in page.
  const hideAccount = pathname.startsWith("/p/") || pathname === "/auth";
  const isDashboard = pathname.startsWith("/dashboard");

  const handleSignOut = async () => {
    await authClient.signOut();
    router.push("/");
    router.refresh();
  };

  return (
    <header className="sticky top-0 z-40 border-b border-border bg-card">
      <div
        className={cn(
          "flex h-16 w-full items-center justify-between gap-4 px-4 md:px-6",
          !isDashboard && "mx-auto max-w-6xl",
        )}
      >
        <div className="flex items-center gap-8">
          <Link
            href="/"
            className="flex min-h-11 items-center gap-2 rounded-md text-lg font-semibold outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <span className="flex size-8 items-center justify-center rounded-md bg-primary text-primary-foreground">
              <PackageCheck aria-hidden className="size-5" />
            </span>
            ProCom
          </Link>
          <span className="hidden items-center gap-2 text-sm text-muted-foreground md:flex">
            <MapPin aria-hidden className="size-4" />
            Algeria · prices in DZD
          </span>
        </div>

        {hideAccount ? null : (
          <div className="flex items-center gap-3">
            {isLoading ? (
              <div
                aria-hidden
                className="h-8 w-24 animate-pulse rounded-md bg-muted motion-reduce:animate-none"
              />
            ) : user ? (
              <>
                {isDashboard ? null : (
                  <Button variant="outline" size="lg" className="min-h-11" asChild>
                    <Link href="/dashboard">Dashboard</Link>
                  </Button>
                )}
                <span className="hidden max-w-xs truncate text-sm sm:inline">
                  {user.name || user.email}
                </span>
                <Button
                  variant="ghost"
                  size="icon"
                  className="size-11"
                  aria-label="Sign out"
                  title="Sign out"
                  onClick={handleSignOut}
                >
                  <LogOut aria-hidden className="size-5" />
                </Button>
              </>
            ) : (
              <Button size="lg" className="min-h-11" asChild>
                <Link href="/auth">Sign in</Link>
              </Button>
            )}
          </div>
        )}
      </div>
    </header>
  );
}
