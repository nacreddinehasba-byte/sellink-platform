"use client";
import { useEffect, useRef, useState } from "react";
import { Bookmark, BookmarkCheck, Share2 } from "lucide-react";
import { useDB, Toast } from "@/components/ui";

// Îlot client : sauvegarde, partage et comptage des vues.
export function MissionActions({ missionId, title }: { missionId: string; title: string }) {
  const { db, act } = useDB();
  const saved = Boolean(db?.savedMissions?.includes(missionId));
  const [msg, setMsg] = useState("");
  const [err, setErr] = useState("");
  const [copied, setCopied] = useState(false);
  const tracked = useRef("");

  // Une vue par session de page, jamais pour le propriétaire.
  useEffect(() => {
    if (tracked.current === missionId) return;
    tracked.current = missionId;
    const t = setTimeout(() => { void act("trackView", { missionId }); }, 1200);
    return () => clearTimeout(t);
  }, [act, missionId]);

  const share = async () => {
    const url = typeof location !== "undefined" ? location.href : "";
    try {
      if (navigator.share) await navigator.share({ title, url });
      else { await navigator.clipboard.writeText(url); setCopied(true); setTimeout(() => setCopied(false), 2200); }
    } catch { /* partage annulé */ }
  };

  return (
    <div style={{ display: "flex", flexWrap: "wrap", gap: ".55rem" }}>
      <button
        type="button"
        aria-pressed={saved}
        onClick={async () => {
          if (!window.localStorage.getItem("sellink-seen")) { /* premier clic : la session décide côté API */ }
          const x = await act("toggleSavedMission", { missionId });
          if (x) { setErr(x); setMsg(""); } else { setErr(""); setMsg(saved ? "Retirée de vos missions sauvegardées." : "Mission sauvegardée."); }
        }}
        className="mk-btn mk-btn-ghost mk-btn-sm"
      >
        {saved ? <BookmarkCheck size={15} /> : <Bookmark size={15} />}{saved ? "Sauvegardée" : "Sauvegarder"}
      </button>
      <button type="button" onClick={share} className="mk-btn mk-btn-ghost mk-btn-sm">
        <Share2 size={15} />{copied ? "Lien copié !" : "Partager"}
      </button>
      <Toast msg={msg || err} kind={err ? "err" : "ok"} />
    </div>
  );
}
