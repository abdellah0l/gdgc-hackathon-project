import type { Metadata } from "next";

import { NewTestForm } from "@/components/dashboard/NewTestForm";

export const metadata: Metadata = {
  title: "New test",
  description: "Create a product ad test.",
};

export default function NewTestPage() {
  return <NewTestForm />;
}
