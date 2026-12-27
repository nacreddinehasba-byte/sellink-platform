"use client";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ArrowUpRight, Bot, MessageCircle, RotateCcw, Send, Sparkles, UserRound, X } from "lucide-react";
import { answerChat, QUICK_ACTIONS, CHAT_TOPICS, type ChatAnswer } from "@/lib/chatbot";

interface Msg { id: string; from: "user" | "bot"; text: string; at: number; links?: ChatAnswer["links"]; suggestions?: string[]; intent?: string; escalate?: boolean }

const STORAGE_KEY = "sellink:chat:v2";
const MAX_STORED = 40;

function welcome(): Msg {
  return {
    id: "welcome",
    from: "bot",
    at: Date.now(),
    intent: "accueil",
    text: "Bonjour 👋 Je suis l'assistant Sellink. Je réponds avec la FAQ et les règles de la plateforme — pas un modèle génératif, donc pas d'invention. Pose une question, donne un montant à calculer, ou choisis un sujet.",
    links: [{ label: "Aide technique", href: "/aide-technique" }, { label: "FAQ", href: "/faq" }],
  };
}

const time = (ms: number) => new Date(ms).toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit" });

export function Chatbot({ autoOpen = false }: { autoOpen?: boolean } = {}) {
  const [open, setOpen] = useState(autoOpen);
  const [input, setInput] = useState("");
  const [typing, setTyping] = useState(false);
  const [msgs, setMsgs] = useState<Msg[]>([welcome()]);
  const [showTopics, setShowTopics] = useState(true);
  const path = usePathname();
  const [role, setRole] = useState<"company" | "rep" | null>(null);
  const [ticket, setTicket] = useState<null | { name: string; email: string; message: string; consent: boolean; busy: boolean; ref: string; err: string }>(null);
  // Contexte rôle : lu une fois à l'ouverture (session existante, aucun envoi).
  useEffect(() => {
    if (!open) return;
    fetch("/api/data").then(r => r.json()).then(d => {
      const me = d?.users?.find((u: { id: string }) => u.id === d.session);
      setRole(me?.role ?? null);
    }).catch(() => setRole(null));
  }, [open]);
  const endRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);

  // Historique local (jamais envoyé au serveur).
  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return;
      const parsed = JSON.parse(raw) as Msg[];
      if (Array.isArray(parsed) && parsed.length) { setMsgs(parsed.slice(-MAX_STORED)); setShowTopics(false); }
    } catch { /* historique illisible : on repart de l'accueil */ }
  }, []);
  useEffect(() => {
    if (msgs.length <= 1) return;
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(msgs.slice(-MAX_STORED))); } catch { /* quota */ }
  }, [msgs]);

  // Ouverture depuis la barre d'onglets mobile (évènement global).
  useEffect(() => {
    const openChat = () => setOpen(true);
    window.addEventListener("sellink:chat", openChat);
    return () => window.removeEventListener("sellink:chat", openChat);
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") setOpen(false); };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  useEffect(() => {
    if (!open) return;
    const t = setTimeout(() => inputRef.current?.focus(), 220);
    const isSheet = window.matchMedia("(max-width: 767px)").matches;
    if (isSheet) document.body.style.overflow = "hidden";
    return () => { clearTimeout(t); document.body.style.overflow = ""; };
  }, [open]);

  useEffect(() => { endRef.current?.scrollIntoView({ behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth", block: "nearest" }); }, [msgs, typing, open]);
  useEffect(() => () => { timers.current.forEach(clearTimeout); }, []);

  const ask = useCallback((raw: string) => {
    const query = raw.trim();
    if (!query) return;
    const userMsg: Msg = { id: `u${Date.now()}`, from: "user", text: query, at: Date.now() };
    setMsgs(m => [...m, userMsg]);
    setInput("");
    setShowTopics(false);
    setTyping(true);
    const a = answerChat(query, { path: path ?? undefined, role });
    // Petit délai : lecture naturelle, et évite l'effet « texte instantané ».
    const t = setTimeout(() => {
      setTyping(false);
      setMsgs(m => [...m, { id: `b${Date.now()}`, from: "bot", text: a.text, at: Date.now(), links: a.links, suggestions: a.suggestions, intent: a.intent, escalate: a.escalate }]);
    }, 340);
    timers.current.push(t);
  }, [path, role]);

  const reset = useCallback(() => {
    timers.current.forEach(clearTimeout);
    timers.current = [];
    setTyping(false);
    setMsgs([welcome()]);
    setShowTopics(true);
    try { localStorage.removeItem(STORAGE_KEY); } catch { /* ignore */ }
    inputRef.current?.focus();
  }, []);

  const openTicket = () => {
    const lastUser = [...msgs].reverse().find(m => m.from === "user")?.text ?? "";
    setTicket({ name: "", email: "", message: lastUser ? `Problème (depuis l'assistant, page ${path ?? "/"}) : ${lastUser}` : "", consent: false, busy: false, ref: "", err: "" });
  };
  const sendTicket = async (e: React.FormEvent) => {
    e.preventDefault(); if (!ticket) return;
    setTicket({ ...ticket, busy: true, err: "" });
    try {
      const r = await fetch("/api/actions", { method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ type: "contact", name: ticket.name, email: ticket.email, message: ticket.message,
          subject: "Assistance technique (assistant)", accountType: role === "company" ? "entreprise" : role === "rep" ? "commercial" : "autre",
          consent: ticket.consent, website: "" }) });
      const d = await r.json().catch(() => ({}));
      if (!r.ok) { setTicket(t => t && { ...t, busy: false, err: d.error ?? "Envoi impossible." }); return; }
      setTicket(t => t && { ...t, busy: false, ref: d.reference ?? "" });
    } catch { setTicket(t => t && { ...t, busy: false, err: "Envoi impossible : vérifiez votre connexion." }); }
  };

  const lastBot = useMemo(() => [...msgs].reverse().find(m => m.from === "bot"), [msgs]);
  const suggestions = lastBot?.suggestions ?? [];

  return <>
    {/* Bouton flottant (desktop / tablette ; sur mobile la barre d'onglets l'ouvre) */}
    <button type="button" onClick={() => setOpen(o => !o)} aria-expanded={open} aria-controls="sellink-chat-panel"
      aria-label={open ? "Fermer l'assistant Sellink" : "Ouvrir l'assistant Sellink"}
      className="chat-fab hidden md:flex fixed bottom-5 right-5 z-50 items-center gap-2.5 rounded-full bg-[#0B1226] text-white ps-4 pe-4 py-3 shadow-xl shadow-slate-900/20 hover:bg-[#1D4ED8] focus-ring transition motion-reduce:transition-none">
      {open ? <X size={19} /> : <><MessageCircle size={19} /><span className="text-sm font-bold">Assistant Sellink</span><span className="w-1.5 h-1.5 rounded-full bg-sky-400" aria-hidden /></>}
    </button>

    {open && <>
      <div className="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-[2px] md:hidden" onClick={() => setOpen(false)} aria-hidden />
      <section id="sellink-chat-panel" role="dialog" aria-modal="true" aria-label="Assistant Sellink"
        className="chat-panel fixed z-50 inset-0 md:inset-auto md:bottom-20 md:right-5 md:w-[24rem] md:max-h-[min(36rem,calc(100dvh-7rem))] bg-[#05070D] md:rounded-3xl md:border md:border-[#38BDF8]/30 md:shadow-2xl flex flex-col overflow-hidden">

        <header className="bg-[#0B1226] text-white px-4 pt-[max(0.9rem,env(safe-area-inset-top))] pb-3.5 flex items-start gap-3 shrink-0">
          <span className="w-10 h-10 rounded-2xl bg-white/10 grid place-items-center shrink-0"><Sparkles size={18} className="text-[#7DD3FC]" /></span>
          <div className="min-w-0 flex-1">
            <p className="font-extrabold leading-tight">Assistant Sellink</p>
            <p className="text-[11px] text-slate-300 mt-0.5 inline-flex items-center gap-1.5">
              <span className="w-1.5 h-1.5 rounded-full bg-sky-400" aria-hidden />
              Réponses instantanées · FAQ + règles v2
            </p>
          </div>
          <button type="button" onClick={reset} aria-label="Réinitialiser la conversation" title="Réinitialiser"
            className="w-9 h-9 grid place-items-center rounded-xl text-slate-300 hover:text-white hover:bg-white/10 shrink-0 focus-ring"><RotateCcw size={16} /></button>
          <button type="button" onClick={() => setOpen(false)} aria-label="Fermer l'assistant"
            className="w-9 h-9 grid place-items-center rounded-xl text-slate-300 hover:text-white hover:bg-white/10 shrink-0 focus-ring"><X size={18} /></button>
        </header>

        <div className="flex-1 overflow-y-auto px-4 py-4 space-y-4 bg-[#05070D]" aria-live="polite" aria-atomic="false">
          {msgs.map(m => (
            <div key={m.id} className={`flex gap-2.5 ${m.from === "user" ? "flex-row-reverse" : ""}`}>
              <span className={`w-7 h-7 rounded-full grid place-items-center shrink-0 mt-0.5 ${m.from === "user" ? "bg-[#1D4ED8] text-white" : "bg-[#0B1226] text-[#38BDF8] border border-white/15"}`} aria-hidden>
                {m.from === "user" ? <UserRound size={14} /> : <Bot size={14} />}
              </span>
              <div className={`min-w-0 max-w-[85%] ${m.from === "user" ? "text-right" : ""}`}>
                <div className={`chat-bubble ${m.from === "user" ? "chat-bubble-user" : "chat-bubble-bot"} inline-block text-left rounded-2xl px-3.5 py-2.5 text-sm leading-relaxed ${m.from === "user" ? "bg-[#1D4ED8] text-white rounded-tr-md" : "bg-[#0B1226] text-slate-100 border border-white/10 rounded-tl-md shadow-sm"}`}>
                  {m.text}
                </div>
                {m.links && m.links.length > 0 && (
                  <div className="flex flex-wrap gap-1.5 mt-2">
                    {m.links.map(l => (
                      <Link key={l.href + l.label} href={l.href} onClick={() => setOpen(false)}
                        className="inline-flex items-center gap-1 text-xs font-extrabold text-[#38BDF8] bg-blue-50 border border-blue-100 rounded-full px-2.5 py-1 hover:bg-blue-100 focus-ring">
                        {l.label}<ArrowUpRight size={12} />
                      </Link>
                    ))}
                  </div>
                )}
                <p className="text-[10px] font-semibold text-slate-500 mt-1">{time(m.at)}</p>
              </div>
            </div>
          ))}

          {typing && (
            <div className="flex gap-2.5" aria-label="L'assistant écrit">
              <span className="w-7 h-7 rounded-full grid place-items-center bg-[#0B1226] text-[#38BDF8] border border-white/15 shrink-0" aria-hidden><Bot size={14} /></span>
              <span className="rounded-2xl rounded-tl-md bg-white border border-slate-200 px-3.5 py-3 inline-flex gap-1 items-center">
                {[0, 150, 300].map(d => <span key={d} className="w-1.5 h-1.5 rounded-full bg-slate-400 animate-bounce motion-reduce:animate-none" style={{ animationDelay: `${d}ms` }} />)}
              </span>
            </div>
          )}

          {showTopics && !typing && (
            <div className="pt-1">
              <p className="text-[10px] font-extrabold uppercase tracking-wide text-slate-500 mb-2">Sujets fréquents</p>
              <div className="flex flex-wrap gap-1.5">
                {QUICK_ACTIONS.map(q => q.href ? (
                  <Link key={q.label} href={q.href} onClick={() => setOpen(false)}
                    className="text-xs font-bold rounded-full border border-[#38BDF8]/50 bg-[#0B1226] px-3 py-1.5 text-[#7DD3FC] hover:bg-[#1D4ED8] hover:text-white focus-ring">{q.label} ↗</Link>
                ) : (
                  <button key={q.label} type="button" onClick={() => ask(q.query)}
                    className="text-xs font-bold rounded-full border border-white/15 bg-[#0B1226] px-3 py-1.5 text-slate-200 hover:border-[#38BDF8] hover:text-[#38BDF8] focus-ring">{q.label}</button>
                ))}
              </div>
            </div>
          )}

          {!typing && suggestions.length > 0 && !showTopics && (
            <div className="flex flex-wrap gap-1.5">
              {suggestions.map(s => (
                <button key={s} type="button" onClick={() => ask(s)}
                  className="text-xs font-bold rounded-full border border-white/15 bg-[#0B1226] px-2.5 py-1 text-slate-200 hover:border-[#38BDF8] hover:text-[#38BDF8] focus-ring">{s}</button>
              ))}
            </div>
          )}
          {lastBot?.escalate && !ticket && !typing && (
            <button type="button" onClick={openTicket} className="w-full rounded-xl bg-[#1D4ED8] text-white text-sm font-extrabold px-4 py-3 hover:bg-[#2563EB] focus-ring">
              Créer un ticket support (référence SUP-…)
            </button>
          )}
          {ticket && (
            ticket.ref ? (
              <p role="status" className="rounded-xl border border-[#38BDF8]/50 bg-[#0B1226] text-sm font-bold px-4 py-3">
                Ticket créé : <span className="text-[#7DD3FC]">{ticket.ref}</span>. Il est visible dans la boîte support de l'administration. Conservez la référence.
              </p>
            ) : (
              <form onSubmit={sendTicket} className="rounded-2xl border border-white/15 bg-[#0B1226] p-4 grid gap-2.5" aria-label="Créer un ticket support">
                <p className="font-extrabold text-sm">Ticket support — assistance technique</p>
                {ticket.err && <p role="alert" className="text-sm font-semibold text-red-600">{ticket.err}</p>}
                <input required aria-label="Nom" placeholder="Nom" className="input" value={ticket.name} onChange={e => setTicket({ ...ticket, name: e.target.value })} />
                <input required aria-label="E-mail" type="email" placeholder="E-mail de réponse" className="input" value={ticket.email} onChange={e => setTicket({ ...ticket, email: e.target.value })} />
                <textarea required aria-label="Description du problème" placeholder="Décrivez le problème (page, action, message d'erreur)" className="input" rows={3} value={ticket.message} onChange={e => setTicket({ ...ticket, message: e.target.value })} />
                <label className="flex gap-2 text-xs font-semibold"><input type="checkbox" required checked={ticket.consent} onChange={e => setTicket({ ...ticket, consent: e.target.checked })} />J'accepte le traitement de ces informations pour traiter ma demande.</label>
                <button type="submit" disabled={ticket.busy} className="btn btn-p w-full">{ticket.busy ? "Envoi…" : "Envoyer le ticket"}</button>
              </form>
            )
          )}
          <div ref={endRef} />
        </div>

        <div className="border-t border-white/10 bg-[#05070D] shrink-0">
          {msgs.length > 1 && suggestions.length === 0 && (
            <div className="px-3 pt-2 flex flex-wrap gap-1.5">
              {CHAT_TOPICS.slice(0, 3).map(t => (
                <button key={t} type="button" onClick={() => ask(t)}
                  className="text-[11px] font-semibold text-slate-500 hover:text-[#38BDF8] focus-ring">{t}</button>
              ))}
            </div>
          )}
          <form className="flex gap-2 p-3 pb-[max(0.75rem,env(safe-area-inset-bottom))]" onSubmit={e => { e.preventDefault(); ask(input); }}>
            <label className="sr-only" htmlFor="sellink-chat-input">Votre question</label>
            <input id="sellink-chat-input" ref={inputRef} value={input} onChange={e => setInput(e.target.value)} enterKeyHint="send"
              placeholder="Votre question…" autoComplete="off" maxLength={300}
              className="flex-1 min-w-0 rounded-xl border border-slate-200 px-3.5 py-2.5 text-base sm:text-sm text-slate-900 outline-none focus:border-[#38BDF8] focus:ring-2 focus:ring-blue-100" />
            <button type="submit" aria-label="Envoyer la question" disabled={!input.trim()}
              className="chat-send rounded-xl bg-[#1D4ED8] text-white px-3.5 py-2.5 hover:bg-[#1D4ED8] disabled:bg-slate-300 disabled:cursor-not-allowed focus-ring shrink-0">
              <Send size={18} />
            </button>
          </form>
          <div className="px-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] -mt-1 flex flex-wrap items-center justify-between gap-2">
            <p className="text-[10px] text-slate-500 font-semibold">Réponses issues de la FAQ, pas d'IA générative.</p>
            <Link href="/aide-technique" onClick={() => setOpen(false)} className="text-[11px] font-extrabold text-[#38BDF8] hover:underline focus-ring">Aide technique →</Link>
          </div>
        </div>
      </section>
    </>}
  </>;
}
