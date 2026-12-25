import Link from "next/link";
import { BadgeCheck, Bookmark, BookmarkCheck, Briefcase, Clock3, Languages, MapPin } from "lucide-react";
import type { User } from "@/lib/store";
import { MkAvatar, MkDemoBadge } from "@/components/mission/mission-card";

/**
 * Carte agent marketplace. Présentationnelle (le toggle favori reste
 * géré par la page via onToggleSaved). Coordonnées privées jamais
 * affichées : ni email, ni téléphone — contact via la messagerie.
 */
export function MkAgentCard({
  u, score, reasons, saved, onToggleSaved,
}: {
  u: User;
  score?: number;
  reasons?: string[];
  saved?: boolean;
  onToggleSaved?: () => void;
}) {
  const skills = (u.skills || "").split(",").map(s => s.trim()).filter(Boolean);
  const availableNow = (u.availability || "").trim().toLowerCase().startsWith("disponible");
  return (
    <article className="mk-card">
      <div className="mk-company-row" style={{ marginTop: 0 }}>
        <MkAvatar name={u.name} size={52} />
        <div style={{ minWidth: 0, flex: 1 }}>
          <h3 className="mk-card-title" style={{ marginTop: 0, fontSize: "1.02rem" }}>
            <Link href={`/agents/${u.id}`}>{u.name}</Link>
          </h3>
          <p style={{ color: "var(--mk-faint)", fontSize: ".82rem", marginTop: ".15rem", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
            {u.title || "Agent commercial indépendant"}
          </p>
        </div>
        <span style={{ display: "flex", gap: ".4rem", flexShrink: 0 }}>
          {u.demo && <MkDemoBadge />}
          {u.verificationStatus === "verified" && (
            <span className="mk-badge mk-badge-verified"><BadgeCheck size={13} />Vérifié</span>
          )}
        </span>
      </div>

      {u.bio && <p className="mk-card-desc">{u.bio}</p>}

      <div className="mk-meta">
        <span><MapPin size={14} />{u.city}</span>
        <span><Briefcase size={14} />{u.sector}</span>
        {u.experience && <span><Clock3 size={14} />{u.experience}</span>}
        {u.languages && <span><Languages size={14} />{u.languages}</span>}
      </div>

      {skills.length > 0 && (
        <div className="mk-chip-row" style={{ marginTop: ".85rem" }}>
          {skills.slice(0, 4).map(s => <span key={s} className="mk-skill">{s}</span>)}
          {skills.length > 4 && <span className="mk-skill">+{skills.length - 4}</span>}
        </div>
      )}

      {u.availability && (
        <p style={{ marginTop: ".9rem" }}>
          <span className={`mk-availability${availableNow ? "" : " is-later"}`}>{u.availability}</span>
        </p>
      )}

      {typeof score === "number" && (
        <div className="mk-match">
          <div className="mk-match-head">
            <span>Correspondance (démo)</span>
            <span className="mk-match-score">{score}/100</span>
          </div>
          <div className="mk-match-track" role="progressbar" aria-valuenow={score} aria-valuemin={0} aria-valuemax={100} aria-label={`Correspondance : ${score} sur 100`}>
            <div className="mk-match-fill" style={{ width: `${Math.min(100, Math.max(0, score))}%` }} />
          </div>
          {reasons && reasons.length > 0 && (
            <ul>{reasons.map(r => <li key={r}>• {r}</li>)}</ul>
          )}
        </div>
      )}

      <div className="mk-card-foot">
        <div className="mk-card-actions" style={{ marginTop: 0 }}>
          <Link href={`/agents/${u.id}`} className="mk-btn mk-btn-primary mk-btn-sm">Voir le profil</Link>
          <Link href={`/messages?to=${u.id}`} className="mk-btn mk-btn-ghost mk-btn-sm">Message</Link>
          {onToggleSaved && (
            <button
              type="button"
              onClick={onToggleSaved}
              aria-pressed={Boolean(saved)}
              aria-label={saved ? "Retirer des favoris" : "Sauvegarder"}
              className="mk-icon-btn"
            >
              {saved ? <BookmarkCheck size={17} /> : <Bookmark size={17} />}
            </button>
          )}
        </div>
      </div>
    </article>
  );
}
