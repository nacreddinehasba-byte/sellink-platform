"use client";
import { useState } from "react";
import { Send } from "lucide-react";
import { useDB, Toast, MatchBar } from "@/components/ui";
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
    <section className="card p-6 sm:p-8 mt-6">
      <h2 className="font-extrabold text-lg flex items-center gap-2"><Send size={18} className="text-[#2563EB]" />Inviter à postuler</h2>
      <p className="text-sm text-slate-500 mt-1">L&apos;agent reçoit une notification avec votre mission. Gratuit, sans engagement.</p>
      <div className="flex flex-wrap gap-3 items-end mt-4">
        <div className="grow min-w-56">
          <label htmlFor="mission">Mission</label>
          <select id="mission" className="input mt-1.5" value={missionId} onChange={e => setMissionId(e.target.value)}>
            <option value="">— Choisir une mission —</option>
            {missions.map(m => <option key={m.id} value={m.id}>{m.title}</option>)}
          </select>
        </div>
        <button type="button" className="btn btn-p" disabled={!missionId} onClick={async () => {
          const x = await act("inviteRep", { repId: agent.id, missionId });
          setMsg(x || "Invitation envoyée. L'agent la voit dans ses notifications.");
        }}>Envoyer l&apos;invitation</button>
      </div>
      {match && <MatchBar score={match.score} reasons={match.reasons} label="Correspondance avec cette mission (démo)" />}
      {match && <p className="text-xs text-slate-500 mt-2">{MATCH_CRITERIA}</p>}
      <Toast msg={msg} kind={msg.includes("envoyée") ? "ok" : "err"} />
    </section>
  );
}
