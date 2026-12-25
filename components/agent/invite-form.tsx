"use client";
import { useState } from "react";
import { Send } from "lucide-react";
import { useDB, Toast } from "@/components/ui";
import { matchScore, MATCH_CRITERIA } from "@/lib/match";
import type { User, Mission } from "@/lib/store";

// Îlot client : invitation d'un agent à postuler (sélection de mission + score de correspondance).
export function InviteForm({ agent }: { agent: User }) {
  const { db, act } = useDB();
  const me = db?.users.find(u => u.id === db.session);
  const missions: Mission[] = me?.role === "company" ? (db?.missions ?? []).filter(m => m.companyId === me.id) : [];
  const [missionId, setMissionId] = useState("");
  const [msg, setMsg] = useState("");
  if (!db || me?.role !== "company" || missions.length === 0) return null;
  const mission = missions.find(m => m.id === missionId);
  const match = mission ? matchScore(agent, mission) : null;
  return (
    <section className="mk-section" aria-labelledby="inviter-h">
      <h2 id="inviter-h" className="mk-h2"><Send size={19} />Inviter à postuler</h2>
      <p style={{ fontSize: ".92rem", color: "var(--mk-muted)", marginTop: ".5rem", lineHeight: 1.6 }}>
        L&apos;agent reçoit une notification avec votre mission. Gratuit, sans engagement.
      </p>
      <div style={{ display: "flex", flexWrap: "wrap", gap: ".8rem", alignItems: "flex-end", marginTop: "1.1rem" }}>
        <div style={{ flex: 1, minWidth: "14rem" }}>
          <label htmlFor="mission">Mission</label>
          <select id="mission" className="mk-field" style={{ marginTop: ".4rem" }} value={missionId} onChange={e => setMissionId(e.target.value)}>
            <option value="">— Choisir une mission —</option>
            {missions.map(m => <option key={m.id} value={m.id}>{m.title}</option>)}
          </select>
        </div>
        <button
          type="button"
          className="mk-btn mk-btn-primary"
          disabled={!missionId}
          onClick={async () => {
            const x = await act("inviteRep", { repId: agent.id, missionId });
            setMsg(x || "Invitation envoyée. L'agent la voit dans ses notifications.");
          }}
        >
          Envoyer l&apos;invitation
        </button>
      </div>
      {match && (
        <div className="mk-match">
          <div className="mk-match-head">
            <span>Correspondance avec cette mission (démo)</span>
            <span className="mk-match-score">{match.score}/100</span>
          </div>
          <div className="mk-match-track" role="progressbar" aria-valuenow={match.score} aria-valuemin={0} aria-valuemax={100} aria-label={`Correspondance : ${match.score} sur 100`}>
            <div className="mk-match-fill" style={{ width: `${Math.min(100, Math.max(0, match.score))}%` }} />
          </div>
          {match.reasons.length > 0 && <ul>{match.reasons.map(r => <li key={r}>• {r}</li>)}</ul>}
        </div>
      )}
      {match && <p className="mk-note">{MATCH_CRITERIA}</p>}
      <Toast msg={msg} kind={msg.includes("envoyée") ? "ok" : "err"} />
    </section>
  );
}
