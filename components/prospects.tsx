"use client";
import { useState } from "react";
import { AlertTriangle, CalendarClock, Plus, Trash2 } from "lucide-react";
import type { Prospect, ProspectStage } from "@/lib/store";

const STAGES: { key: ProspectStage; label: string; color: string }[] = [
  { key: "nouveau", label: "Nouveau", color: "bg-slate-100 text-slate-700" },
  { key: "contacte", label: "Contacté", color: "bg-blue-50 text-blue-700" },
  { key: "qualifie", label: "Qualifié", color: "bg-amber-50 text-amber-700" },
  { key: "gagne", label: "Gagné", color: "bg-emerald-50 text-emerald-700" },
  { key: "perdu", label: "Perdu", color: "bg-red-50 text-red-600" },
];

/** Pipeline prospects (kanban) du commercial — boutons + glisser-déposer HTML5.
 *  Le contact n'est jamais stocké en clair : hash serveur, anti-doublon sans révéler qui. */
export function ProspectKanban({ prospects, act }: {
  prospects: Prospect[];
  act: (type: string, payload?: Record<string, unknown>) => Promise<string>;
}) {
  const [f, setF] = useState({ name: "", contact: "", relanceAt: "", note: "" });
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);
  const today = new Date().toISOString().slice(0, 10);
  const due = prospects.filter(p => p.relanceAt && p.relanceAt <= today && p.stage !== "gagne" && p.stage !== "perdu");

  const run = async (type: string, payload: Record<string, unknown>) => {
    setBusy(true);
    const x = await act(type, payload);
    setBusy(false);
    setErr(x);
    return !x;
  };

  return (
    <section id="prospects" className="card p-5 sm:p-6 mt-8 scroll-mt-24" aria-labelledby="prospects-h">
      <div className="flex flex-wrap items-center gap-3">
        <h2 id="prospects-h" className="font-extrabold text-xl">Pipeline prospects</h2>
        <span className="text-xs font-bold text-slate-500">{prospects.length} prospect(s) · contact hashé, jamais affiché</span>
        {due.length > 0 && (
          <span className="badge badge-amber ms-auto inline-flex items-center gap-1">
            <CalendarClock size={13} /> {due.length} relance(s) à faire
          </span>
        )}
      </div>

      <form
        className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-[1fr_1fr_auto_auto] gap-3 mt-5"
        onSubmit={async e => {
          e.preventDefault();
          if (await run("addProspect", { ...f, stage: "nouveau" })) setF({ name: "", contact: "", relanceAt: "", note: "" });
        }}
      >
        <label className="text-sm font-semibold">Nom du prospect
          <input required className="input mt-1.5" value={f.name} onChange={e => setF({ ...f, name: e.target.value })} placeholder="Ex. Boutique Atlas" />
        </label>
        <label className="text-sm font-semibold">Téléphone ou e-mail (anti-doublon)
          <input required className="input mt-1.5" value={f.contact} onChange={e => setF({ ...f, contact: e.target.value })} placeholder="+2126… ou email@…" />
        </label>
        <label className="text-sm font-semibold">Relance le
          <input type="date" className="input mt-1.5" value={f.relanceAt} onChange={e => setF({ ...f, relanceAt: e.target.value })} />
        </label>
        <div className="flex items-end">
          <button className="btn btn-p w-full sm:w-auto" disabled={busy}><Plus size={16} /> Ajouter</button>
        </div>
        <label className="text-sm font-semibold sm:col-span-2 xl:col-span-4">Note (optionnel)
          <input className="input mt-1.5" value={f.note} onChange={e => setF({ ...f, note: e.target.value })} placeholder="Ex. intéressé, rappeler après la paie…" />
        </label>
      </form>
      {err && <p role="alert" className="text-sm font-bold text-red-600 mt-3">{err}</p>}

      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-5 gap-3 mt-6">
        {STAGES.map(stage => {
          const col = prospects.filter(p => p.stage === stage.key);
          return (
            <div
              key={stage.key}
              className="rounded-2xl bg-slate-50 border border-slate-100 p-3 min-h-28"
              onDragOver={e => e.preventDefault()}
              onDrop={e => {
                const id = e.dataTransfer.getData("text/plain");
                if (id) void run("moveProspect", { id, stage: stage.key });
              }}
            >
              <p className={`inline-flex rounded-full px-2.5 py-1 text-xs font-extrabold ${stage.color}`}>
                {stage.label} · {col.length}
              </p>
              <div className="space-y-2.5 mt-3">
                {col.map(p => (
                  <article
                    key={p.id}
                    draggable
                    onDragStart={e => e.dataTransfer.setData("text/plain", p.id)}
                    className="card p-3.5 cursor-grab active:cursor-grabbing"
                  >
                    <p className="font-bold text-sm break-safe">{p.name}</p>
                    {p.duplicate && (
                      <p className="mt-1.5 flex items-start gap-1.5 text-xs font-bold text-amber-700 bg-amber-50 border border-amber-200 rounded-lg px-2 py-1.5">
                        <AlertTriangle size={13} className="shrink-0 mt-px" />
                        Un autre commercial suit déjà ce prospect — protégez votre commission avant d&apos;investir du temps.
                      </p>
                    )}
                    {p.note && <p className="text-xs text-slate-500 mt-1.5 break-safe">{p.note}</p>}
                    {p.relanceAt && (
                      <p className={`text-xs font-bold mt-1.5 ${p.relanceAt <= today && p.stage !== "gagne" && p.stage !== "perdu" ? "text-red-600" : "text-slate-500"}`}>
                        Relance : {p.relanceAt}
                      </p>
                    )}
                    <div className="flex flex-wrap gap-1.5 mt-2.5">
                      {STAGES.filter(s => s.key !== p.stage).slice(0, 4).map(s => (
                        <button
                          key={s.key}
                          type="button"
                          disabled={busy}
                          onClick={() => void run("moveProspect", { id: p.id, stage: s.key })}
                          className="min-h-11 px-2.5 rounded-lg border border-slate-200 bg-white text-xs font-bold hover:border-[#047857] hover:text-[#065F46] transition"
                          aria-label={`Déplacer ${p.name} vers ${s.label}`}
                        >
                          → {s.label}
                        </button>
                      ))}
                      <button
                        type="button"
                        disabled={busy}
                        onClick={() => void run("deleteProspect", { id: p.id })}
                        className="min-h-11 px-2.5 rounded-lg border border-slate-200 bg-white text-xs font-bold text-red-600 hover:border-red-300 transition inline-flex items-center gap-1"
                        aria-label={`Supprimer ${p.name}`}
                      >
                        <Trash2 size={13} /> Supprimer
                      </button>
                    </div>
                  </article>
                ))}
                {col.length === 0 && <p className="text-xs text-slate-400 font-semibold py-2">Aucun prospect ici.</p>}
              </div>
            </div>
          );
        })}
      </div>
      <p className="text-xs text-slate-500 mt-4">
        Glissez une carte vers une colonne, ou utilisez les boutons. Le téléphone/e-mail est hashé côté serveur :
        Sellink détecte les doublons entre commerciaux sans révéler qui suit le prospect.
      </p>
    </section>
  );
}
