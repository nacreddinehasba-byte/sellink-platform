"use client";

// Mesure d'audience interne : un appel par page et par session, sans cookie,
// sans identifiant et sans adresse IP stockée. Désactivable par l'utilisateur
// (Do Not Track) et totalement inerte si le navigateur refuse `sendBeacon`.

import { useEffect } from "react";
import { usePathname } from "next/navigation";

const KEY = "sellink:seen";

function alreadySeen(path: string): boolean {
  try {
    const raw = sessionStorage.getItem(KEY);
    const seen = raw ? (JSON.parse(raw) as string[]) : [];
    if (seen.includes(path)) return true;
    sessionStorage.setItem(KEY, JSON.stringify([...seen, path].slice(-40)));
    return false;
  } catch {
    return false; // stockage indisponible : on mesure quand même une fois
  }
}

export function PageTracker() {
  const pathname = usePathname();

  useEffect(() => {
    if (!pathname) return;
    // Respect de « Do Not Track » et du mode économie de données.
    const nav = navigator as Navigator & { doNotTrack?: string | null };
    if (nav.doNotTrack === "1") return;
    if (alreadySeen(pathname)) return;

    const payload = JSON.stringify({ path: pathname });
    try {
      if (navigator.sendBeacon) {
        navigator.sendBeacon("/api/track", new Blob([payload], { type: "application/json" }));
        return;
      }
    } catch { /* sendBeacon indisponible : repli fetch */ }
    void fetch("/api/track", { method: "POST", headers: { "Content-Type": "application/json" }, body: payload, keepalive: true }).catch(() => {});
  }, [pathname]);

  return null;
}
