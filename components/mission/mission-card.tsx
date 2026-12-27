import Link from "next/link";
import { ArrowRight, BadgeCheck, Briefcase, Clock, MapPin } from "lucide-react";
import type { Mission, User } from "@/lib/store";
import { initials, timeAgo } from "@/lib/store";

/* Deterministic premium avatar gradients (original palette, orange kept rare). */
const GRADIENTS = [
  "linear-gradient(135deg,#9a3412,#047857)",
  "linear-gradient(135deg,#0f766e,#10b981)",
  "linear-gradient(135deg,#6d28d9,#4f46e5)",
  "linear-gradient(135deg,#92400e,#065f46)",
  "linear-gradient(135deg,#be123c,#e11d48)",
  "linear-gradient(135deg,#155e75,#0891b2)",
];
export function mkGradient(name: string) {
  let h = 0;
  for (let i = 0; i < name.length; i++) h = (h * 31 + name.charCodeAt(i)) >>> 0;
  return GRADIENTS[h % GRADIENTS.length];
}

export function MkAvatar({ name, size = 40, square = false }: { name: string; size?: number; square?: boolean }) {
  return (
    <span
      className={`mk-avatar${square ? " mk-avatar-square" : ""}`}
      style={{ width: size, height: size, fontSize: Math.round(size * 0.36), background: mkGradient(name) }}
      aria-hidden="true"
    >
      {initials(name)}
    </span>
  );
}

export function MkDemoBadge() {
  return <span className="mk-badge mk-badge-demo">Démo</span>;
}

/**
 * Carte mission marketplace (dark premium). Purement présentationnelle :
 * utilisable côté serveur (fiches) comme côté client (liste).
 * Aucune donnée inventée : commission affichée telle que publiée,
 * rappel part de l'agent / la commission total après vente confirmée.
 */
export function MkMissionCard({ m }: { m: Mission }) {
  const open = (m.status ?? "publiée") === "publiée";
  return (
    <article className="mk-card">
      <div className="mk-card-top">
        <span className="mk-badge mk-badge-sector">{m.sector}</span>
        {m.demo && <MkDemoBadge />}
        <span className={`mk-badge ${open ? "mk-badge-open" : "mk-badge-gray"}`} style={{ marginInlineStart: "auto" }}>
          {m.status ?? "publiée"}
        </span>
      </div>

      <h3 className="mk-card-title">
        <Link href={`/missions/${m.id}`}>{m.title}</Link>
      </h3>
      <p className="mk-card-desc">{m.description}</p>

      <div className="mk-company-row">
        <MkAvatar name={m.companyName} size={34} square />
        <span className="mk-company-name">{m.companyName}</span>
      </div>

      <div className="mk-meta">
        <span><MapPin size={14} />{m.city}</span>
        {m.mode && <span><Briefcase size={14} />{m.mode}</span>}
        <span><Clock size={14} />{timeAgo(m.createdAt)}</span>
      </div>

      <div className="mk-card-foot">
        <div className="mk-commission">
          <span className="mk-commission-main">{m.commission}</span>
          <span className="mk-commission-sub">votre part pour l&apos;agent<br />commission totale, après vente</span>
        </div>
        <div className="mk-card-actions">
          <Link href={`/missions/${m.id}`} className="mk-btn mk-btn-ghost mk-btn-sm">Voir la mission</Link>
          <Link href={`/missions/${m.id}#postuler`} className="mk-btn mk-btn-primary mk-btn-sm">
            Postuler <ArrowRight size={15} />
          </Link>
        </div>
      </div>
    </article>
  );
}

/** Statut de confiance affiché tel quel : vérifié, démo, en cours, ou non vérifié. */
export function MkTrustBadge({ u, feminine = false }: { u: User; feminine?: boolean }) {
  if (u.demo) return <MkDemoBadge />;
  if (u.verificationStatus === "verified")
    return <span className="mk-badge mk-badge-verified"><BadgeCheck size={13} />{feminine ? "Vérifiée" : "Vérifié"}</span>;
  if (u.verificationStatus === "submitted" || u.verificationStatus === "under_review")
    return <span className="mk-badge mk-badge-pending">Vérification en cours</span>;
  return <span className="mk-badge mk-badge-unverified">{feminine ? "Non vérifiée" : "Non vérifié"}</span>;
}
