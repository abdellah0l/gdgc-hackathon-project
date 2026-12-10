import type { ReactNode } from "react";

import { DashboardNav } from "@/components/dashboard/DashboardNav";

export default function DashboardLayout({ children }: { children: ReactNode }) {
  return (
    <div className="lg:flex">
      <DashboardNav />
      <main className="min-w-0 flex-1">{children}</main>
    </div>
  );
}
