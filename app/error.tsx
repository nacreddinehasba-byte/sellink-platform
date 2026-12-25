"use client";
import Link from "next/link";
import { useEffect } from "react";
import { AlertTriangle, Home, RotateCcw } from "lucide-react";

// Barrière d'erreur applicative : une exception n'affiche plus l'écran brut de Next.
export default function Error({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => { console.error("[sellink] erreur applicative :", error.digest ?? error.message); }, [error]);
  return (
    <div className="container-x py-16 sm:py-24 max-w-xl">
      <div className="card p-6 sm:p-8 text-center">
        <span className="w-12 h-12 rounded-2xl bg-amber-50 text-amber-600 grid place-items-center mx-auto"><AlertTriangle size={22} /></span>
        <h1 className="text-2xl sm:text-3xl font-extrabold mt-4">Quelque chose s&apos;est mal passé</h1>
        <p className="text-slate-600 mt-2 text-sm leading-relaxed">
          L&apos;erreur a été journalisée côté serveur. Vos données (missions, ventes, candidatures) ne sont pas affectées.
          Réessayez, ou écrivez au support avec la référence ci-dessous.
        </p>
        {error.digest && <p className="mt-3 text-xs font-mono bg-slate-50 border border-slate-200 rounded-lg inline-block px-3 py-1.5">référence : {error.digest}</p>}
        <div className="flex flex-wrap gap-3 justify-center mt-6">
          <button type="button" onClick={reset} className="btn btn-p"><RotateCcw size={16} />Réessayer</button>
          <Link href="/" className="btn btn-o"><Home size={16} />Accueil</Link>
          <Link href="/contact" className="btn btn-o">Contacter le support</Link>
        </div>
      </div>
    </div>
  );
}
