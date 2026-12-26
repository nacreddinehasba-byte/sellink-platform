"use client";
import { useState } from "react";
import Link from "next/link";
import { useLocale } from "@/components/ui";
import { Mail, MessageCircle, CheckCircle2, ArrowRight, HelpCircle, LifeBuoy, Building2, Handshake, Clock, ShieldCheck } from "lucide-react";

const H = {
  fr: { h: "Parlons de votre projet.", s: "Une question sur Sellink ? Envoyez une demande de support : elle est enregistrée avec une référence.", send: "Envoyer ma demande", note: "" },
  en: { h: "Let's talk about your project.", s: "A question about Sellink? Send a support request: it is stored with a reference.", send: "Send my request", note: "Form labels are currently in French." },
  ar: { h: "لنتحدث عن مشروعك.", s: "سؤال حول Sellink؟ أرسل طلب دعم: يتم تسجيله مع مرجع.", send: "إرسال طلبي", note: "عناوين النموذج بالفرنسية حاليا." },
};
const subjects = ["Information générale", "Compte entreprise", "Compte commercial", "Missions", "Commissions", "Problème technique", "Partenariat", "Autre"];

export default function Page() {
  const { loc } = useLocale();
  const t = H[loc];
  const [ref, setRef] = useState("");
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);

  return (
    <div className="container-x py-10 lg:py-14">
      <header className="max-w-3xl">
        <p className="eyebrow">Contact & support</p>
        <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight mt-2">{t.h}</h1>
        <p className="text-slate-600 mt-3 leading-relaxed">{t.s}</p>
        {t.note && <p className="text-amber-600 text-sm mt-2 font-semibold">{t.note}</p>}
      </header>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mt-8">
        {[
          [HelpCircle, "Questions générales", "Modèle, inscription, fonctionnement", "/faq"],
          [LifeBuoy, "Support technique", "Compte, accès, problème sur la plateforme", "/aide"],
          [Building2, "Entreprises", "Missions, candidatures, commissions", "/comment-ca-marche"],
          [Handshake, "Partenariats", "Collaboration avec Sellink", "/a-propos"],
        ].map(([Icon, a, b, h]) => {
          const I = Icon as React.ComponentType<{ size?: number }>;
          return (
            <Link key={a as string} href={h as string} className="card card-hover p-5 group">
              <span className="w-10 h-10 rounded-2xl bg-blue-50 text-[#FB923C] grid place-items-center"><I size={18} /></span>
              <h2 className="font-bold mt-3 group-hover:text-[#FB923C] transition">{a as string}</h2>
              <p className="text-sm text-slate-600 mt-1 leading-relaxed">{b as string}</p>
            </Link>
          );
        })}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_380px] gap-6 mt-8 items-start">
        <div className="card p-6 sm:p-8">
          {ref ? (
            <div role="status" className="text-center py-10">
              <span className="w-14 h-14 rounded-2xl bg-emerald-50 text-emerald-600 grid place-items-center mx-auto"><CheckCircle2 size={26} /></span>
              <h2 className="font-extrabold text-xl mt-4">Demande enregistrée</h2>
              <p className="text-slate-600 mt-2">Votre référence de support : <strong className="text-slate-900">{ref}</strong>. Conservez-la pour tout suivi.</p>
              <div className="flex gap-2 justify-center mt-5 flex-wrap"><Link href="/faq" className="btn btn-o !py-2 text-sm">Voir la FAQ</Link><Link href="/" className="btn btn-p !py-2 text-sm">Retour à l'accueil</Link></div>
            </div>
          ) : (
            <form className="space-y-4" onSubmit={async e => {
              e.preventDefault(); setBusy(true); setErr("");
              const f = new FormData(e.currentTarget);
              try {
                const r = await fetch("/api/actions", {
                  method: "POST", headers: { "Content-Type": "application/json" },
                  body: JSON.stringify({ type: "contact", name: String(f.get("name")), email: String(f.get("email")), phone: String(f.get("phone") || ""), accountType: String(f.get("accountType")), subject: String(f.get("subject")), message: String(f.get("message")), consent: f.get("consent") === "on", website: String(f.get("website") || "") }),
                });
                const d = await r.json().catch(() => ({}));
                if (!r.ok || !d.reference) { setErr(d.error ?? "L'envoi a échoué. Réessayez."); return; }
                setRef(d.reference);
              } catch { setErr("L'envoi a échoué. Vérifiez votre connexion et réessayez."); }
              finally { setBusy(false); }
            }}>
              <h2 className="font-extrabold text-xl">Envoyer une demande</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div><label htmlFor="name">Nom complet</label><input id="name" required name="name" maxLength={120} className="input mt-1.5" /></div>
                <div><label htmlFor="email">Email</label><input id="email" required type="email" name="email" className="input mt-1.5" /></div>
                <div><label htmlFor="phone">Téléphone (optionnel)</label><input id="phone" name="phone" placeholder="+212 6XX XXX XXX" className="input mt-1.5" /></div>
                <div><label htmlFor="accountType">Vous êtes</label><select id="accountType" name="accountType" className="input mt-1.5">
                  <option value="entreprise">Entreprise</option><option value="commercial">Commercial indépendant</option>
                  <option value="partenaire">Partenaire</option><option value="autre">Autre</option></select></div>
              </div>
              <div><label htmlFor="subject">Sujet</label><select id="subject" name="subject" className="input mt-1.5">{subjects.map(s => <option key={s}>{s}</option>)}</select></div>
              <div><label htmlFor="message">Message</label><textarea id="message" required name="message" rows={5} maxLength={3000} className="input mt-1.5" placeholder="Décrivez votre demande avec le plus de détails possible…" /></div>
              <input name="website" tabIndex={-1} autoComplete="off" aria-hidden className="hidden" />
              <label className="flex gap-2 items-start font-normal text-sm text-slate-600">
                <input required type="checkbox" name="consent" className="mt-1" />
                <span>J'accepte que mes informations soient utilisées pour traiter ma demande, selon la <Link href="/confidentialite" className="text-[#FB923C] underline font-semibold">politique de confidentialité</Link>.</span>
              </label>
              {err && <p className="text-red-600 text-sm font-semibold" role="alert">{err}</p>}
              <button disabled={busy} className="btn btn-p disabled:opacity-60">{busy ? "Envoi en cours…" : t.send}<ArrowRight size={15} /></button>
            </form>
          )}
        </div>

        <aside className="space-y-4">
          <a href="mailto:nacreddinehasba@gmail.com" className="card card-hover p-5 flex items-center gap-3">
            <span className="w-10 h-10 rounded-2xl bg-blue-50 text-[#FB923C] grid place-items-center"><Mail size={18} /></span>
            <div className="min-w-0"><p className="font-bold">Email</p><p className="text-sm text-[#FB923C] font-semibold break-all">nacreddinehasba@gmail.com</p></div>
          </a>
          <a href="https://wa.me/212600324491" target="_blank" rel="noopener noreferrer" className="card card-hover p-5 flex items-center gap-3">
            <span className="w-10 h-10 rounded-2xl bg-emerald-50 text-emerald-600 grid place-items-center"><MessageCircle size={18} /></span>
            <div><p className="font-bold">WhatsApp</p><p className="text-sm text-emerald-700 font-semibold">0600 324491</p></div>
          </a>
          <div className="card p-5">
            <p className="font-bold flex items-center gap-2"><Clock size={16} className="text-[#FB923C]" />Délais de réponse</p>
            <p className="text-sm text-slate-600 mt-1.5">Sous 24 h ouvrées pour les demandes générales ; 48 h pour un litige de commission.</p>
          </div>
          <div className="card p-5 !bg-[#0A1128] !border-[#0A1128] text-white">
            <p className="font-bold flex items-center gap-2"><ShieldCheck size={16} className="text-emerald-300" />Litige de paiement ?</p>
            <p className="text-sm text-blue-100 mt-1.5">Ouvrez le litige depuis la vente concernée dans votre tableau de bord : les preuves des deux parties sont alors réunies.</p>
            <Link href="/dashboard#ventes" className="btn btn-white !py-2 text-sm mt-3">Aller aux ventes</Link>
          </div>
        </aside>
      </div>
    </div>
  );
}
