"use client";
import { useState } from "react";
import { Bookmark, BookmarkCheck } from "lucide-react";
import { useDB, Toast } from "@/components/ui";

// Îlot client : shortlist d'un agent (le profil lui-même est rendu serveur).
export function AgentActions({ agentId }: { agentId: string }) {
  const { db, act } = useDB();
  const [msg, setMsg] = useState("");
  const [isSaved, setIsSaved] = useState(Boolean(db?.saved?.includes(agentId)));
  const me = db?.users.find(u => u.id === db.session);
  if (!db || !me || me.id === agentId) return null;
  return (
    <>
      <button
        type="button"
        aria-pressed={isSaved}
        className="mk-btn mk-btn-ghost mk-btn-sm"
        onClick={async () => {
          const x = await act("toggleSaved", { userId: agentId });
          if (x) { setMsg(x); return; }
          setIsSaved(v => !v);
          setMsg(isSaved ? "Retiré de votre shortlist." : "Ajouté à votre shortlist.");
        }}
      >
        {isSaved ? <BookmarkCheck size={15} /> : <Bookmark size={15} />}{isSaved ? "Dans ma shortlist" : "Sauvegarder"}
      </button>
      <Toast msg={msg} kind={msg.includes("Retiré") || msg.includes("Ajouté") ? "ok" : "err"} />
    </>
  );
}
