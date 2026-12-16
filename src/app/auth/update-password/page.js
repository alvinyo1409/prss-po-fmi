import { redirect } from "next/navigation";
import PortalShell from "@/components/PortalShell";
import UpdatePasswordForm from "@/components/UpdatePasswordForm";
import { getVerifiedClaims } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

export default async function UpdatePasswordPage() {
  const { claims } = await getVerifiedClaims();
  if (!claims) {
    redirect("/login?next=/auth/update-password");
  }

  return (
    <PortalShell cardClassName="auth-card">
      <UpdatePasswordForm email={String(claims.email || "")} />
    </PortalShell>
  );
}
