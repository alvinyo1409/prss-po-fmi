import { redirect } from "next/navigation";
import OrderPortalClient from "@/components/OrderPortalClient";
import { getVerifiedClaims } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const { claims } = await getVerifiedClaims();
  if (!claims) {
    redirect("/login");
  }

  const user = {
    id: String(claims.sub || ""),
    email: String(claims.email || ""),
    name: String(claims.user_metadata?.full_name || ""),
  };

  return <OrderPortalClient user={user} />;
}
