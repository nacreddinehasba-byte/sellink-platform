import { redirect } from "next/navigation";
import { sessionUserFromCookies, isAdminUser } from "@/lib/server";

// Garde serveur : /admin n'est plus rendu (même vide) à un visiteur anonyme.
export const dynamic = "force-dynamic";

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const me = await sessionUserFromCookies();
  if (!me) redirect("/connexion?next=%2Fadmin");
  if (!isAdminUser(me)) redirect("/dashboard");
  return children;
}
