"use client";
import { Suspense, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useDB, Empty, Skeleton, Avatar, fmtClock } from "@/components/ui";
import "@/components/dashboard.css";
import { Search, Send, ArrowLeft, MessageSquare, ShieldCheck } from "lucide-react";

function Inner() {
  const { db, act } = useDB();
  const sp = useSearchParams();
  const [to, setTo] = useState(sp.get("to") ?? "");
  const [text, setText] = useState("");
  const [q, setQ] = useState("");
  // Mobile : une seule colonne visible à la fois (liste OU conversation)
  const [pane, setPane] = useState<"list" | "chat">(sp.get("to") ? "chat" : "list");
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);
  const endRef = useRef<HTMLDivElement>(null);

  const me = db?.users.find(u => u.id === db.session);
  const others = useMemo(() => (db?.users ?? []).filter(u => u.id !== me?.id), [db, me?.id]);
  const target = to || others[0]?.id || "";
  const targetUser = others.find(u => u.id === target);

  useEffect(() => {
    if (me && target && db?.messages.some(m => m.fromId === target && m.toId === me.id && !m.read)) act("markRead", { toId: target });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [target, me?.id, db?.messages.length]);

  const thread = useMemo(() => (db?.messages ?? []).filter(m => (m.fromId === me?.id && m.toId === target) || (m.fromId === target && m.toId === me?.id)).sort((a, b) => a.at.localeCompare(b.at)), [db, me?.id, target]);
  useEffect(() => { endRef.current?.scrollIntoView({ block: "nearest" }); }, [thread.length, target]);

  if (!db) return <div className="db-shell"><Skeleton /></div>;
  if (!me) return <div className="db-shell"><div className="max-w-md mx-auto px-4 py-16"><h1 className="text-2xl font-extrabold text-center mb-5">Messages</h1><Empty text="Connectez-vous pour voir vos messages." cta="Connexion" href="/connexion" /></div></div>;

  const unread = (id: string) => db.messages.filter(m => m.fromId === id && m.toId === me.id && !m.read).length;
  const lastMsg = (id: string) => {
    const t = db.messages.filter(m => (m.fromId === me.id && m.toId === id) || (m.fromId === id && m.toId === me.id));
    return t.length ? t[t.length - 1] : null;
  };
  const contacts = others.filter(u => (u.name + " " + u.sector + " " + u.city).toLowerCase().includes(q.toLowerCase()))
    .sort((a, b) => (lastMsg(b.id)?.at ?? "").localeCompare(lastMsg(a.id)?.at ?? "") || unread(b.id) - unread(a.id));
  const totalUnread = db.messages.filter(m => m.toId === me.id && !m.read).length;

  const send = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!text.trim() || !target) return;
    setBusy(true);
    const x = await act("sendMessage", { toId: target, text: text.trim() });
    setBusy(false);
    if (x) { setErr(x); return; }
    setErr(""); setText("");
  };

  return (
    <div className="db-shell"><div className="container-x py-8 lg:py-10">
      <header className="flex flex-wrap items-end gap-3">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold flex items-center gap-2"><MessageSquare size={24} className="text-[#FB923C]" />Messages</h1>
          <p className="text-sm text-slate-500 mt-1">Échangez avec vos {me.role === "company" ? "agents" : "entreprises"} · {totalUnread} non lu(s)</p>
        </div>
        <span className="ms-auto text-xs font-bold text-slate-500 inline-flex items-center gap-1.5"><ShieldCheck size={13} />Messagerie privée entre parties concernées</span>
      </header>

      <div className="card mt-5 overflow-hidden grid grid-cols-1 lg:grid-cols-[300px_minmax(0,1fr)] lg:min-h-[560px]">
        {/* Liste des conversations */}
        <div className={`border-e border-slate-100 flex-col min-w-0 ${pane === "chat" ? "hidden lg:flex" : "flex"}`}>
          <div className="p-3 border-b border-slate-100">
            <div className="relative">
              <Search size={15} className="absolute start-3 top-1/2 -translate-y-1/2 text-slate-500" />
              <input value={q} onChange={e => setQ(e.target.value)} placeholder="Rechercher un contact…" aria-label="Rechercher un contact" className="input !ps-9 !py-2 text-sm" />
            </div>
          </div>
          <div className="overflow-y-auto flex-1 max-h-[calc(100dvh-19rem)] min-h-[240px] lg:max-h-none">
            {contacts.map(u => {
              const lm = lastMsg(u.id); const n = unread(u.id);
              return (
                <button key={u.id} onClick={() => { setTo(u.id); setPane("chat"); }} aria-current={target === u.id ? "true" : undefined}
                  className={`w-full text-start px-3.5 py-3 flex gap-3 items-center transition border-b border-slate-50 ${target === u.id ? "bg-blue-50" : "hover:bg-slate-50"}`}>
                  <Avatar name={u.name} size={38} />
                  <div className="min-w-0 flex-1">
                    <p className={`text-sm truncate ${n ? "font-extrabold" : "font-bold"}`}>{u.name}</p>
                    <p className="text-xs text-slate-500 truncate">{lm ? (lm.fromId === me.id ? "Vous : " : "") + lm.text : `${u.role === "company" ? "Entreprise" : "Agent"} · ${u.city}`}</p>
                  </div>
                  {n > 0 && <span className="badge badge-red shrink-0">{n}</span>}
                </button>
              );
            })}
            {contacts.length === 0 && <p className="p-4 text-sm text-slate-500">Aucun contact pour cette recherche.</p>}
          </div>
        </div>

        {/* Conversation */}
        <div className={`flex-col min-w-0 ${pane === "list" ? "hidden lg:flex" : "flex"}`}>
          {targetUser ? (
            <>
              <div className="p-4 border-b border-slate-100 flex items-center gap-3">
                <button type="button" onClick={() => setPane("list")} className="lg:hidden -ms-1 w-9 h-9 grid place-items-center rounded-xl text-slate-500 hover:text-[#FB923C] hover:bg-slate-50" aria-label="Retour aux contacts"><ArrowLeft size={20} /></button>
                <Avatar name={targetUser.name} size={38} />
                <div className="min-w-0">
                  <p className="font-bold leading-tight break-words">{targetUser.name}</p>
                  <p className="text-xs text-slate-500">{targetUser.role === "company" ? "Entreprise" : "Agent commercial"} · {targetUser.city}</p>
                </div>
                <Link href={targetUser.role === "company" ? `/entreprises/${targetUser.id}` : `/agents/${targetUser.id}`} aria-label="Voir le profil" className="btn btn-o !py-1.5 !px-2.5 sm:!px-3.5 text-xs ms-auto shrink-0">
                  <span className="hidden sm:inline">Voir le profil</span>
                  <span className="sm:hidden" aria-hidden="true">→</span>
                </Link>
              </div>

              <div className="flex-1 overflow-y-auto p-4 space-y-2.5 bg-slate-50/60 max-h-[calc(100dvh-24rem)] min-h-[220px] lg:max-h-[420px]">
                {thread.map(m => {
                  const mine = m.fromId === me.id;
                  return (
                    <div key={m.id} className={`flex ${mine ? "justify-end" : "justify-start"}`}>
                      <div className={`max-w-[78%] rounded-2xl px-3.5 py-2.5 text-sm shadow-sm ${mine ? "bg-[#C2410C] text-white rounded-br-md" : "bg-white border border-slate-100 rounded-bl-md"}`}>
                        <p className="whitespace-pre-line leading-relaxed">{m.text}</p>
                        <span className={`block text-[10px] mt-1 ${mine ? "text-orange-100" : "text-slate-500"}`}>{fmtClock(m.at)}</span>
                      </div>
                    </div>
                  );
                })}
                {thread.length === 0 && (
                  <div className="text-center py-10">
                    <span className="w-11 h-11 rounded-2xl bg-white border border-slate-100 grid place-items-center mx-auto text-slate-500"><MessageSquare size={19} /></span>
                    <p className="text-sm text-slate-500 mt-3">Aucun message avec ce contact. Écrivez le premier : présentez votre activité ou posez vos questions.</p>
                  </div>
                )}
                <div ref={endRef} />
              </div>

              {err && <p className="text-sm font-semibold text-red-600 px-4 pt-2" role="alert">{err}</p>}
              <form className="p-3 border-t border-slate-100 flex gap-2 items-end" onSubmit={send}>
                <textarea value={text} onChange={e => setText(e.target.value)} rows={1} enterKeyHint="send" placeholder="Écrire un message…" aria-label="Votre message"
                  onKeyDown={e => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); send(e as unknown as React.FormEvent); } }}
                  className="input flex-1 resize-none !py-2.5 text-sm" />
                <button className="btn btn-p !py-2.5" disabled={busy || !text.trim()} aria-label="Envoyer"><Send size={16} /></button>
              </form>
            </>
          ) : (
            <div className="flex-1 grid place-items-center p-8 text-center">
              <div><span className="w-12 h-12 rounded-2xl bg-blue-50 text-[#FB923C] grid place-items-center mx-auto"><MessageSquare size={22} /></span>
                <p className="font-bold mt-3">Aucune conversation</p>
                <p className="text-sm text-slate-500 mt-1 max-w-sm">Les messages apparaissent après une candidature, une invitation ou un premier contact depuis un profil.</p>
                <Link href={me.role === "company" ? "/agents" : "/missions"} className="btn btn-p !py-2 text-sm mt-4">Découvrir {me.role === "company" ? "les agents" : "les missions"}</Link></div>
            </div>
          )}
        </div>
      </div>
      <p className="text-xs text-slate-500 mt-3">Conseil : gardez les échanges importants sur Sellink — ils servent de preuve en cas de litige. Ne partagez jamais vos identifiants bancaires.</p>
    </div></div>
  );
}

export default function Page() { return <Suspense fallback={<div className="db-shell"><Skeleton /></div>}><Inner /></Suspense>; }
