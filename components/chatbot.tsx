"use client";
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { MessageCircle, X, Send } from "lucide-react";
import { answerChat, QUICK_ACTIONS, type ChatAnswer } from "@/lib/chatbot";
interface Msg { from: "user" | "bot"; text: string; links?: ChatAnswer["links"]; suggestions?: string[] }
export function Chatbot() {
 const [open, setOpen] = useState(false);
 const [input, setInput] = useState("");
 const [msgs, setMsgs] = useState<Msg[]>([{ from:"bot", text:"Bonjour ! Assistant Sellink — réponses basées sur la FAQ et les règles de la plateforme, pas une IA générative. Posez une question ou choisissez un sujet.", links:[{label:"FAQ",href:"/faq"},{label:"Contact",href:"/contact"}] }]);
 const endRef = useRef<HTMLDivElement>(null);
 useEffect(() => { endRef.current?.scrollIntoView({ behavior:"smooth", block:"nearest" }); }, [msgs, open]);
 useEffect(() => { const h = (e: KeyboardEvent) => { if (e.key === "Escape") setOpen(false); }; window.addEventListener("keydown", h); return () => window.removeEventListener("keydown", h); }, []);
 // Mobile : l'assistant s'ouvre depuis la barre d'onglets (évènement global, pas de contexte partagé)
 useEffect(() => { const openChat = () => setOpen(true); window.addEventListener("sellink:chat", openChat); return () => window.removeEventListener("sellink:chat", openChat); }, []);
 const ask = (q: string) => { const query = q.trim(); if (!query) return; const a = answerChat(query); setMsgs(m => [...m, { from:"user", text:query }, { from:"bot", text:a.text, links:a.links, suggestions:a.suggestions }]); setInput(""); };
 return <>
  <button type="button" onClick={() => setOpen(o => !o)} aria-expanded={open} aria-label={open ? "Fermer l'assistant Sellink" : "Ouvrir l'assistant Sellink"}
   className="hidden md:flex fixed bottom-5 right-4 sm:right-5 z-50 items-center gap-2 rounded-full bg-[#0A1128] text-white px-4 py-3 shadow-lg hover:bg-[#2563EB] transition motion-reduce:transition-none">
   {open ? <X size={20}/> : <MessageCircle size={20}/>}<span className="text-sm font-bold hidden sm:inline">Assistant Sellink</span>
  </button>
  {open && <section role="dialog" aria-label="Assistant Sellink" className="fixed bottom-[calc(4.5rem+env(safe-area-inset-bottom))] md:bottom-20 right-3 sm:right-5 z-50 w-[calc(100vw-1.5rem)] max-w-sm rounded-2xl border border-slate-200 bg-white shadow-2xl flex flex-col overflow-hidden">
   <header className="bg-[#0A1128] text-white px-4 py-3 flex items-start gap-3">
    <div className="min-w-0 flex-1">
     <p className="font-bold">Assistant Sellink</p>
     <p className="text-xs text-slate-300">Réponses basées sur la FAQ et les règles Sellink v1.</p>
    </div>
    <button type="button" onClick={() => setOpen(false)} aria-label="Fermer l'assistant" className="-me-1 -mt-0.5 w-8 h-8 grid place-items-center rounded-lg text-slate-300 hover:text-white hover:bg-white/10 shrink-0"><X size={18}/></button>
   </header>
   <div className="p-3 flex flex-wrap gap-2 border-b border-slate-100" aria-label="Questions fréquentes">
    {QUICK_ACTIONS.map(q => <button key={q.label} type="button" onClick={() => ask(q.query)} className="text-xs font-semibold rounded-full border border-slate-200 px-3 py-1.5 hover:border-[#2563EB] hover:text-[#2563EB]">{q.label}</button>)}
   </div>
   <div className="p-4 space-y-3 overflow-y-auto max-h-[42dvh] md:max-h-[45vh]" aria-live="polite">
    {msgs.map((m, i) => <div key={i} className={m.from === "user" ? "text-right" : "text-left"}>
     <p className={`inline-block rounded-2xl px-3 py-2 text-sm leading-relaxed ${m.from === "user" ? "bg-[#2563EB] text-white" : "bg-[#F8FAFC] text-slate-800 border border-slate-100"}`}>{m.text}</p>
     {m.links && <span className="flex flex-wrap gap-2 mt-2">{m.links.map(l => <Link key={l.href + l.label} href={l.href} onClick={() => setOpen(false)} className="text-xs font-bold text-[#2563EB] underline">{l.label}</Link>)}</span>}
     {m.suggestions && i === msgs.length - 1 && <span className="flex flex-wrap gap-1.5 mt-2">{m.suggestions.map(s => <button key={s} type="button" onClick={() => ask(s)} className="text-xs font-semibold rounded-full border border-slate-200 bg-white px-2.5 py-1 hover:border-[#2563EB] hover:text-[#2563EB]">{s}</button>)}</span>}
    </div>)}
    <div ref={endRef}/>
   </div>
   <form className="flex gap-2 p-3 border-t border-slate-100" onSubmit={e => { e.preventDefault(); ask(input); }}>
    <label className="sr-only" htmlFor="sellink-chat-input">Votre question</label>
    <input id="sellink-chat-input" value={input} onChange={e => setInput(e.target.value)} placeholder="Votre question…" className="flex-1 min-w-0 rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none focus:border-[#2563EB]"/>
    <button type="submit" aria-label="Envoyer" className="rounded-xl bg-emerald-500 text-white px-3 py-2 hover:opacity-90"><Send size={18}/></button>
   </form>
  </section>}
 </>;
}
