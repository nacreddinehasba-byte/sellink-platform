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
    // Ne pas précharger sur le pointerdown du bouton lui-même : le placeholder
    // serait remplacé avant le click, qui ne serait jamais reçu (1er clic perdu).
    const warm = (e?: Event) => {
      if (e?.target instanceof Element && e.target.closest(".chat-fab")) return;
      setReady(true);
    };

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

  // Ouverture demandée avant le montage réel : passée en prop (autoOpen).
  // L'ancien rejeu d'évènement à 0 ms partait avant l'enregistrement de
  // l'écouteur du panneau chargé en différé : le premier clic ne faisait
  // que charger, il fallait cliquer une deuxième fois.
  if (ready) return <ChatbotInner autoOpen={pendingOpen} />;

  return (
    <button
      type="button"
      onClick={() => {
        setReady(true);
        setPendingOpen(true);
      }}
      aria-label="Ouvrir l'assistant Sellink"
      className="chat-fab hidden md:flex fixed bottom-5 right-5 z-50 items-center gap-2.5 rounded-full bg-[#0B1226] text-white ps-4 pe-4 py-3 shadow-xl shadow-slate-900/20 hover:bg-[#1D4ED8] focus-ring transition motion-reduce:transition-none"
    >
      <MessageCircle size={19} />
      <span className="text-sm font-bold">Assistant Sellink</span>
      <span className="w-1.5 h-1.5 rounded-full bg-sky-400" aria-hidden />
    </button>
  );
}
