"use client";
// ⌘K chargé à la demande : le panneau (et son fetch /api/data) ne pèse
// plus sur le premier rendu. Le premier ⌘K/clic le monte déjà ouvert.
import { useEffect, useState } from "react";
import dynamic from "next/dynamic";

const PaletteInner = dynamic(
  () => import("./command-palette").then((m) => m.CommandPalette),
  { ssr: false, loading: () => null },
);

export function CommandPaletteLazy() {
  const [ready, setReady] = useState(false);
  useEffect(() => {
    if (ready) return;
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") { e.preventDefault(); setReady(true); }
    };
    const onOpen = () => setReady(true);
    window.addEventListener("keydown", onKey);
    window.addEventListener("sellink:cmdk", onOpen);
    return () => { window.removeEventListener("keydown", onKey); window.removeEventListener("sellink:cmdk", onOpen); };
  }, [ready]);
  if (!ready) return null;
  return <PaletteInner autoOpen />;
}
