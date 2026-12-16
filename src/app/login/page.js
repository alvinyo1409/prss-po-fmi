import { redirect } from "next/navigation";
import AuthForm from "@/components/AuthForm";
import PortalShell from "@/components/PortalShell";
import { getSafeNextPath } from "@/lib/supabase/auth-redirect";
import { getVerifiedClaims } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

export default async function LoginPage({ searchParams }) {
  const params = await searchParams;
  const rawNext = typeof params?.next === "string" ? params.next : "/";
  const safeNext = getSafeNextPath(rawNext, "http://localhost");

  const { claims } = await getVerifiedClaims();
  if (claims) {
    redirect(safeNext);
  }

  return (
    <PortalShell cardClassName="auth-card">
      <AuthForm nextPath={safeNext} />
    </PortalShell>
  );
}
