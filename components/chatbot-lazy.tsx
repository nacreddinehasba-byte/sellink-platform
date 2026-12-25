"use client";

// Enveloppe légère de l'assistant : le panneau (~40 Ko de JS avec le moteur de
// réponses) n'est téléchargé qu'au premier besoin (clic, ouverture depuis la barre
// d'onglets mobile), ou après une interaction/un délai d'inactivité.
// Le bouton flottant affiché avant chargement reprend exactement le style du vrai.

import { useEffect, useState } from "react";
import dynamic from "next/dynamic";
import { MessageCircle } from "lucide-react";

const ChatbotInner = dynamic(() => import("./chatbot").then((m) => m.Chatbot), {
  ssr: false,
  loading: () => null,
});

export function Chatbot() {
  const [ready, setReady] = useState(false);
  const [pendingOpen, setPendingOpen] = useState(false);

  // Déclencheurs : événement global (barre d'onglets mobile), interaction
  // quelconque après le chargement, ou 12 s d'inactivité.
  useEffect(() => {
    const open = () => {
      setReady(true);
      setPendingOpen(true);
    };
    const warm = () => setReady(true);

    window.addEventListener("sellink:chat", open);
    window.addEventListener("pointerdown", warm, { once: true, passive: true });
    window.addEventListener("keydown", warm, { once: true });
    const idle = window.setTimeout(warm, 12000);

    return () => {
      window.removeEventListener("sellink:chat", open);
      window.removeEventListener("pointerdown", warm);
      window.removeEventListener("keydown", warm);
      clearTimeout(idle);
    };
  }, []);

  // Si l'ouverture a été demandée avant le montage réel, on la rejoue une fois
  // que le panneau a enregistré son écouteur.
  useEffect(() => {
    if (!ready || !pendingOpen) return;
    setPendingOpen(false);
    const t = window.setTimeout(() => window.dispatchEvent(new Event("sellink:chat")), 0);
    return () => clearTimeout(t);
  }, [ready, pendingOpen]);

  if (ready) return <ChatbotInner />;

  return (
    <button
      type="button"
      onClick={() => {
        setReady(true);
        setPendingOpen(true);
      }}
      aria-label="Ouvrir l'assistant Sellink"
      className="hidden md:flex fixed bottom-5 right-5 z-50 items-center gap-2.5 rounded-full bg-[#0A1128] text-white ps-4 pe-4 py-3 shadow-xl shadow-slate-900/20 hover:bg-[#2563EB] focus-ring transition motion-reduce:transition-none"
    >
      <MessageCircle size={19} />
      <span className="text-sm font-bold">Assistant Sellink</span>
      <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" aria-hidden />
    </button>
  );
}
