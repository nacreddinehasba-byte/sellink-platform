"use client";
/* Dashboard V22 — slim icon sidebar, glass cards, hero banner, calendar,
   notifications, members/team, focus/impact charts. Adapted from the video
   frame reference to Sellink data only: every figure comes from the caller
   (real account data, demo content labelled "démo"). Black + blue palette,
   lucide icons, CSS motion only (no framer-motion in this repo). */
import Link from "next/link";
import { ArrowRight, Bell, CalendarDays, Sparkles, Target, Users } from "lucide-react";

export type V22Event = { date: string; label: string };
export type V22Member = { id: string; name: string; sub: string; demo?: boolean; href?: string };
export type V22Notif = { id: string; text: string; link?: string; read?: boolean; at?: string };

const initials = (name: string) =>
  name.replace(/[—–-].*$/, "").trim().split(/\s+/).slice(0, 2).map((w) => w.charAt(0)).join("").toUpperCase() || "S";

export function V22Hero({ eyebrow, title, subtitle, badge, ctaLabel, ctaHref, secondaryLabel, secondaryHref }: {
  eyebrow: string; title: string; subtitle: string; badge?: string;
  ctaLabel: string; ctaHref: string; secondaryLabel?: string; secondaryHref?: string;
}) {
  return (
    <section className="v22-hero" aria-label={eyebrow}>
      <div className="v22-hero-glow" aria-hidden="true" />
      <div className="v22-hero-body">
        <p className="v22-eyebrow"><Sparkles size={14} /> {eyebrow}{badge ? <span className="v22-badge">{badge}</span> : null}</p>
        <h2 className="v22-hero-title">{title}</h2>
        <p className="v22-hero-sub">{subtitle}</p>
        <div className="v22-hero-actions">
          <Link href={ctaHref} className="v22-btn-primary">{ctaLabel} <ArrowRight size={15} /></Link>
          {secondaryLabel && secondaryHref ? <Link href={secondaryHref} className="v22-btn-ghost">{secondaryLabel}</Link> : null}
        </div>
      </div>
      <div className="v22-hero-rings" aria-hidden="true"><i /><i /><i /></div>
    </section>
  );
}

export function V22Calendar({ title, events, note }: { title: string; events: V22Event[]; note: string }) {
  const now = new Date();
  const year = now.getFullYear(), month = now.getMonth();
  const first = new Date(year, month, 1);
  const startOffset = (first.getDay() + 6) % 7; // Monday first
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const eventDays = new Set(events.filter((e) => {
    const d = new Date(e.date); return d.getFullYear() === year && d.getMonth() === month;
  }).map((e) => new Date(e.date).getDate()));
  const monthLabel = new Intl.DateTimeFormat("fr-FR", { month: "long", year: "numeric" }).format(now);
  const upcoming = [...events].filter((e) => !Number.isNaN(Date.parse(e.date)))
    .sort((a, b) => Date.parse(a.date) - Date.parse(b.date))
    .filter((e) => Date.parse(e.date) >= Date.parse(now.toISOString().slice(0, 10)))
    .slice(0, 3);
  const cells: (number | null)[] = [
    ...Array.from({ length: startOffset }, () => null),
    ...Array.from({ length: daysInMonth }, (_, i) => i + 1),
  ];
  return (
    <section className="v22-glass" aria-label={title}>
      <h3 className="v22-card-title"><CalendarDays size={17} /> {title}</h3>
      <p className="v22-cal-month">{monthLabel}</p>
      <div className="v22-cal-grid" role="img" aria-label={`Calendrier ${monthLabel}, ${eventDays.size} jour(s) avec échéance`}>
        {["L", "M", "M", "J", "V", "S", "D"].map((d, i) => <span key={i} className="v22-cal-dow">{d}</span>)}
        {cells.map((d, i) => d === null
          ? <span key={i} />
          : <span key={i} className={`v22-cal-day${d === now.getDate() ? " is-today" : ""}${eventDays.has(d) ? " has-event" : ""}`}>{d}</span>)}
      </div>
      {upcoming.length ? (
        <ul className="v22-cal-events">
          {upcoming.map((e, i) => (
            <li key={i}><span className="v22-dot" aria-hidden="true" />
              <span className="v22-cal-event-label">{e.label}</span>
              <time dateTime={e.date.slice(0, 10)}>{new Intl.DateTimeFormat("fr-FR", { day: "numeric", month: "short" }).format(new Date(e.date))}</time>
            </li>
          ))}
        </ul>
      ) : <p className="v22-empty">{note}</p>}
    </section>
  );
}

export function V22Members({ title, members, empty, ctaLabel, ctaHref }: {
  title: string; members: V22Member[]; empty: string; ctaLabel?: string; ctaHref?: string;
}) {
  return (
    <section className="v22-glass" aria-label={title}>
      <h3 className="v22-card-title"><Users size={17} /> {title}</h3>
      {members.length ? (
        <ul className="v22-members">
          {members.slice(0, 6).map((m) => {
            const inner = (<>
              <span className="v22-avatar" aria-hidden="true">{initials(m.name)}</span>
              <span className="v22-member-meta">
                <span className="v22-member-name">{m.name.split("—")[0].trim()}{m.demo ? <span className="v22-badge v22-badge-demo">démo</span> : null}</span>
                <span className="v22-member-sub">{m.sub}</span>
              </span>
            </>);
            return <li key={m.id}>{m.href ? <Link href={m.href} className="v22-member">{inner}</Link> : <span className="v22-member">{inner}</span>}</li>;
          })}
        </ul>
      ) : <p className="v22-empty">{empty}</p>}
      {ctaLabel && ctaHref ? <Link href={ctaHref} className="v22-card-link">{ctaLabel} <ArrowRight size={14} /></Link> : null}
    </section>
  );
}

export function V22Notifications({ title, items, empty, action }: {
  title: string; items: V22Notif[]; empty: string; action?: React.ReactNode;
}) {
  return (
    <section className="v22-glass" aria-label={title}>
      <div className="v22-card-head">
        <h3 className="v22-card-title"><Bell size={17} /> {title}</h3>
        {action}
      </div>
      {items.length ? (
        <ul className="v22-notifs">
          {items.slice(0, 5).map((n) => {
            const inner = (<>
              <span className={`v22-notif-dot${n.read ? " is-read" : ""}`} aria-hidden="true" />
              <span className="v22-notif-text">{n.text}</span>
            </>);
            return <li key={n.id}>{n.link ? <Link href={n.link} className={`v22-notif${n.read ? " is-read" : ""}`}>{inner}</Link> : <span className={`v22-notif${n.read ? " is-read" : ""}`}>{inner}</span>}</li>;
          })}
        </ul>
      ) : <p className="v22-empty">{empty}</p>}
    </section>
  );
}

export function V22FocusImpact({ focusPct, focusLabel, impact, note }: {
  focusPct: number; focusLabel: string;
  impact: { label: string; value: number }[]; note: string;
}) {
  const pct = Math.max(0, Math.min(100, Math.round(focusPct)));
  const r = 34, c = 2 * Math.PI * r;
  const max = Math.max(1, ...impact.map((x) => x.value));
  return (
    <section className="v22-glass" aria-label="Focus et impact">
      <h3 className="v22-card-title"><Target size={17} /> Focus &amp; impact</h3>
      <div className="v22-focus">
        <svg width="92" height="92" viewBox="0 0 92 92" role="img" aria-label={`${focusLabel} : ${pct} %`}>
          <circle cx="46" cy="46" r={r} className="v22-ring-track" />
          <circle cx="46" cy="46" r={r} className="v22-ring-value"
            strokeDasharray={`${(pct / 100) * c} ${c}`} transform="rotate(-90 46 46)" />
          <text x="46" y="51" textAnchor="middle" className="v22-ring-text">{pct}%</text>
        </svg>
        <div className="v22-impact">
          <p className="v22-focus-label">{focusLabel}</p>
          {impact.map((x) => (
            <div key={x.label} className="v22-impact-row">
              <span>{x.label}</span>
              <span className="v22-impact-bar" aria-hidden="true"><i style={{ width: `${Math.max(4, (x.value / max) * 100)}%` }} /></span>
              <b>{x.value}</b>
            </div>
          ))}
        </div>
      </div>
      <p className="v22-note">{note}</p>
    </section>
  );
}
