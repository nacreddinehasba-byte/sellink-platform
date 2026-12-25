import type { Metadata } from "next";
import ResetForm from "./ResetForm";

export const metadata: Metadata = {
  title: "Réinitialiser mon mot de passe",
  description: "Choisissez un nouveau mot de passe Sellink à partir du lien reçu par e-mail.",
  robots: { index: false, follow: false },
};

// Le jeton arrive en query string : page dynamique, jamais mise en cache.
export default async function Page({ searchParams }: { searchParams: Promise<{ token?: string }> }) {
  const { token } = await searchParams;
  return <ResetForm token={token ?? ""} />;
}
