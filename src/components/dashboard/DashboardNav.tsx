"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { House, Package, SquarePlus, type LucideIcon } from "lucide-react";

import { cn } from "@/lib/utils";

const LINKS: { href: string; label: string; icon: LucideIcon }[] = [
  { href: "/", label: "Home", icon: House },
  { href: "/dashboard", label: "Products", icon: Package },
  { href: "/dashboard/new", label: "New test", icon: SquarePlus },
];

export function DashboardNav() {
  const pathname = usePathname();
  // A test page (/dashboard/<id>) belongs to "Products".
  const current = pathname === "/dashboard/new" ? pathname : "/dashboard";

  return (
    <nav
      aria-label="Dashboard"
      className="border-b border-border bg-card lg:min-h-screen lg:w-48 lg:shrink-0 lg:border-r lg:border-b-0"
    >
      <ul className="flex lg:sticky lg:top-16 lg:flex-col lg:gap-1 lg:py-6">
        {LINKS.map(({ href, label, icon: Icon }) => {
          const active = href === current;
          return (
            <li key={href} className="flex-1">
              <Link
                href={href}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "flex min-h-12 items-center justify-center gap-2 border-b-2 px-2 text-sm outline-none transition-colors hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset lg:justify-start lg:gap-3 lg:border-b-0 lg:border-l-2 lg:px-6 lg:text-base",
                  active
                    ? "border-primary font-medium text-foreground"
                    : "border-transparent text-muted-foreground",
                )}
              >
                <Icon aria-hidden className="size-5" />
                {label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
