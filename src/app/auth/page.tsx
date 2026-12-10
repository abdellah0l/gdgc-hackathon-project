import type { Metadata } from "next";
import AuthForm from "@/components/auth/AuthForm";

export const metadata: Metadata = {
  title: "Sign in or create an account | ProCom",
  description: "Sign in or create a ProCom account.",
};

type AuthPageProps = {
  searchParams: Promise<{ next?: string | string[] }>;
};

export default async function AuthPage({ searchParams }: AuthPageProps) {
  const { next } = await searchParams;
  const redirectTo = next === "new-test" ? "/dashboard/new" : "/dashboard";

  return <AuthForm redirectTo={redirectTo} />;
}
