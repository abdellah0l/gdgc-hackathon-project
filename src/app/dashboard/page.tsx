import { Suspense } from "react";
import type { Metadata } from "next";

import { DashboardList } from "@/components/dashboard/DashboardList";

export const metadata: Metadata = {
  title: "Dashboard",
  description: "Your product ad tests and their verdicts.",
};

export default function DashboardPage() {
  // The list reads its filters from the URL, which needs a Suspense boundary.
  return (
    <Suspense>
      <DashboardList />
    </Suspense>
  );
}
