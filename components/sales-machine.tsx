"use client";

import { useCallback, useEffect, useId, useRef, useState } from "react";

/* ============================================================
   La machine à ventes Sellink — composant créatif autonome.
   Tapis roulant animé, engrenages SVG, voyants, levier
   « Lancer une vente » : la carte voyage, le tampon
   CONFIRMÉE claque, puis la commission se partage en MAD
   (montants uniquement, aucun pourcentage affiché).
   Styles : section « Sales machine » en fin de app/globals.css.
   Reduced-motion : le CSS global coupe les animations et les
   timers JS sont court-circuités (résultat immédiat).
   RTL : propriétés logiques + variable de direction --sm-dir.
   ============================================================ */

type Phase = "idle" | "travel" | "stamp" | "split" | "done";

type Scenario = {
  kind: string;
  title: string;
  city: string;
  orderMad: number;
};

const SCENARIOS: readonly Scenario[] = [
  { kind: "Mission", title: "Cosmétiques naturels", city: "Casablanca", orderMad: 1000 },
  { kind: "Commande", title: "Électroménager", city: "Rabat", orderMad: 2000 },
  { kind: "Mission", title: "Prêt-à-porter", city: "Agadir", orderMad: 1500 },
  { kind: "Commande", title: "Mobilier artisanal", city: "Marrakech", orderMad: 3000 },
  { kind: "Mission", title: "Produits du terroir", city: "Tanger", orderMad: 500 },
];

/* Cartes d'ambiance qui défilent sur le tapis (décoratives). */
const BELT_CARDS: readonly { label: string; amountMad: number }[] = [
  { label: "Mission · Beauté", amountMad: 800 },
  { label: "Commande · Maison", amountMad: 2400 },
  { label: "Mission · Mode", amountMad: 1200 },
  { label: "Commande · Sport", amountMad: 650 },
  { label: "Mission · Épicerie fine", amountMad: 950 },
  { label: "Commande · Décoration", amountMad: 1750 },
];

const mad = (amount: number): string =>
  `${new Intl.NumberFormat("fr-MA", { maximumFractionDigits: 0 }).format(amount)} MAD`;

/* Partage de la commission, en dirhams uniquement. */
function splitCommission(orderMad: number): { total: number; commercial: number; sellink: number } {
  const total = Math.round(orderMad / 10);
  const commercial = Math.round(total * 0.7);
  return { total, commercial, sellink: total - commercial };
}

function Gear({ className, teeth = 8 }: { className: string; teeth?: number }) {
  return (
    <svg className={className} viewBox="0 0 100 100" aria-hidden="true" focusable="false">
      {Array.from({ length: teeth }, (_, i) => (
        <rect
          key={i}
          x="45"
          y="3"
          width="10"
          height="17"
          rx="2.5"
          transform={`rotate(${(360 / teeth) * i} 50 50)`}
        />
      ))}
      <circle cx="50" cy="50" r="31" />
      <circle className="sm-gear-hole" cx="50" cy="50" r="12" />
      <circle className="sm-gear-axle" cx="50" cy="50" r="4" />
    </svg>
  );
}

export default function SalesMachine() {
  const headingId = useId();
  const statusId = useId();

  const [phase, setPhase] = useState<Phase>("idle");
  const [scenarioIndex, setScenarioIndex] = useState(0);
  const [runId, setRunId] = useState(0);
  const [hasRun, setHasRun] = useState(false);
  const [salesCount, setSalesCount] = useState(0);
  const [commissionTotal, setCommissionTotal] = useState(0);
  const [ambientOn, setAmbientOn] = useState(true);
  const [reducedMotion, setReducedMotion] = useState(false);
  const [status, setStatus] = useState(
    "La machine est prête. Lancez une vente pour voir le parcours d'une commande.",
  );

  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);
  const [active, setActive] = useState<Scenario | null>(null);
  const runState = useRef({ counted: false, commissionCounted: false, completed: false });
  const activeRef = useRef<Scenario | null>(null);

  const clearTimers = useCallback(() => {
    timers.current.forEach((t) => clearTimeout(t));
    timers.current = [];
  }, []);

  /* Termine une vente une seule fois, même si reduced-motion
     s'active en pleine séquence (compteurs jamais doublés). */
  const finishSale = useCallback((current: Scenario) => {
    const parts = splitCommission(current.orderMad);
    if (!runState.current.counted) {
      runState.current.counted = true;
      setSalesCount((n) => n + 1);
    }
    if (!runState.current.commissionCounted) {
      runState.current.commissionCounted = true;
      setCommissionTotal((n) => n + parts.total);
    }
    if (!runState.current.completed) {
      runState.current.completed = true;
      setScenarioIndex((i) => (i + 1 >= SCENARIOS.length ? 0 : i + 1));
    }
    setPhase("done");
    setStatus(
      `Vente confirmée : ${current.title} à ${current.city}, ${mad(current.orderMad)}. ` +
        `Commission de ${mad(parts.total)} partagée : ${mad(parts.commercial)} pour le commercial, ` +
        `${mad(parts.sellink)} pour Sellink.`,
    );
  }, []);


  /* Respecte prefers-reduced-motion côté JS : pas de timers,
     pas d'ambiance animée, résultat affiché immédiatement. */
  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const apply = () => {
      setReducedMotion(mq.matches);
      if (mq.matches) {
        clearTimers();
        setAmbientOn(false);
        if (activeRef.current && !runState.current.completed) finishSale(activeRef.current);
      }
    };
    apply();
    mq.addEventListener("change", apply);
    return () => mq.removeEventListener("change", apply);
  }, [clearTimers, finishSale]);

  useEffect(() => clearTimers, [clearTimers]);

  const scenario = SCENARIOS[scenarioIndex] ?? SCENARIOS[0];
  const split = splitCommission(scenario.orderMad);
  const busy = phase === "travel" || phase === "stamp" || phase === "split";
  const stamped = phase === "stamp" || phase === "split" || phase === "done";
  const showSplit = hasRun && (phase === "split" || phase === "done");
  const ambientPaused = !ambientOn || reducedMotion;

  const launch = useCallback(() => {
    if (busy) return;
    clearTimers();
    const current = SCENARIOS[scenarioIndex] ?? SCENARIOS[0];
    const parts = splitCommission(current.orderMad);
    setHasRun(true);
    setActive(current);
    activeRef.current = current;
    runState.current = { counted: false, commissionCounted: false, completed: false };
    setRunId((n) => n + 1);

    if (reducedMotion) {
      /* Aucune animation, aucun timer : résultat direct. */
      finishSale(current);
      return;
    }

    setPhase("travel");
    setStatus(`${current.kind} en route sur le tapis : ${current.title}, ${current.city}…`);

    timers.current.push(
      setTimeout(() => {
        setPhase("stamp");
        runState.current.counted = true;
        setSalesCount((n) => n + 1);
        setStatus(`Commande confirmée : ${mad(current.orderMad)} encaissés par l'entreprise.`);
      }, 1550),
      setTimeout(() => {
        setPhase("split");
        runState.current.commissionCounted = true;
        setCommissionTotal((n) => n + parts.total);
        setStatus(
          `La commission de ${mad(parts.total)} se partage : ${mad(parts.commercial)} ` +
            `pour le commercial, ${mad(parts.sellink)} pour Sellink.`,
        );
      }, 2350),
      setTimeout(() => finishSale(current), 3650),
    );
  }, [busy, clearTimers, finishSale, reducedMotion, scenarioIndex]);

  const toggleAmbient = useCallback(() => {
    if (reducedMotion) return;
    setAmbientOn((on) => !on);
  }, [reducedMotion]);

  /* La carte affichée reste celle de la vente en cours ou de la
     dernière terminée, jusqu'au prochain lancement. */
  const displayed = active ?? scenario;
  const displayedSplit = splitCommission(displayed.orderMad);

  return (
    <section
      className="panel-dark sm-machine"
      aria-labelledby={headingId}
      data-phase={phase}
      data-ambient-paused={ambientPaused ? "true" : "false"}
    >
      {/* ---------- En-tête + compteur ---------- */}
      <div className="sm-head">
        <div className="sm-head-text">
          <p className="eyebrow-light">Simulation en direct</p>
          <h2 id={headingId} className="sm-title">
            La machine à ventes Sellink
          </h2>
          <p className="sm-lede">
            Une mission entre d'un côté, une commande confirmée sort de l'autre — et la
            commission se partage en dirhams, sous vos yeux.
          </p>
        </div>
        <div className="sm-counter card-dark" aria-label="Compteur de la simulation">
          <span className="sm-counter-label">Ventes simulées</span>
          <span key={salesCount} className="sm-counter-value">
            {salesCount}
          </span>
          <span className="sm-counter-sub">
            {mad(commissionTotal)} de commissions générées
          </span>
        </div>
      </div>

      {/* ---------- Scène machine ---------- */}
      <div className="sm-stage card-dark">
        <span className="sm-rivet sm-rivet-a" aria-hidden="true" />
        <span className="sm-rivet sm-rivet-b" aria-hidden="true" />
        <span className="sm-rivet sm-rivet-c" aria-hidden="true" />
        <span className="sm-rivet sm-rivet-d" aria-hidden="true" />

        <div className="sm-gears" aria-hidden="true">
          <Gear className="sm-gear sm-gear-big sm-ambient" />
          <Gear className="sm-gear sm-gear-small sm-ambient" teeth={6} />
        </div>

        <div className="sm-lights" aria-hidden="true">
          <span className="sm-light sm-light-lime sm-ambient" />
          <span className="sm-light sm-light-emerald sm-ambient" />
          <span className="sm-light sm-light-sand sm-ambient" />
          <span className="sm-light sm-light-emerald sm-ambient" />
          <span className="sm-light sm-light-lime sm-ambient" />
          <span className={`sm-light sm-light-status${stamped ? " sm-light-on" : ""}`} />
        </div>

        <div className="sm-flow-labels" aria-hidden="true">
          <span>Missions</span>
          <span className="sm-arrow">→</span>
          <span>Commandes confirmées</span>
        </div>

        {/* Carte héro : celle que le levier fait voyager */}
        <article
          key={runId}
          className={`sm-hero-card${phase === "travel" ? " sm-hero-travel" : ""}${
            stamped ? " sm-hero-arrived" : ""
          }`}
          aria-label={`${displayed.kind} : ${displayed.title}, ${displayed.city}, ${mad(displayed.orderMad)}`}
        >
          <div className="sm-hero-top">
            <span className="sm-hero-kind">{displayed.kind}</span>
            <span className="sm-hero-chip">
              {stamped ? "Confirmée" : busy ? "En cours…" : "En attente"}
            </span>
          </div>
          <p className="sm-hero-title">{displayed.title}</p>
          <p className="sm-hero-meta">
            {displayed.city} · {mad(displayed.orderMad)}
          </p>
          {stamped ? (
            <span className="sm-stamp" aria-hidden="true">
              CONFIRMÉE
            </span>
          ) : null}
        </article>

        {/* Tapis roulant + cartes d'ambiance */}
        <div className="sm-belt" aria-hidden="true">
          <div className="sm-belt-track sm-ambient">
            {[...BELT_CARDS, ...BELT_CARDS].map((card, i) => (
              <span key={i} className="sm-belt-slot">
                <span className="sm-belt-card">
                  <span className="sm-belt-card-label">{card.label}</span>
                  <span className="sm-belt-card-amount">{mad(card.amountMad)}</span>
                </span>
              </span>
            ))}
          </div>
          <div className="sm-rollers">
            {Array.from({ length: 9 }, (_, i) => (
              <span key={i} className="sm-roller sm-ambient" />
            ))}
          </div>
        </div>
      </div>

      {/* ---------- Commandes ---------- */}
      <div className="sm-controls">
        <button
          type="button"
          className={`sm-lever${busy ? " sm-lever-pulled" : ""}`}
          onClick={launch}
          aria-disabled={busy}
          aria-describedby={statusId}
        >
          <span className="sm-lever-slot" aria-hidden="true">
            <span className="sm-lever-arm">
              <span className="sm-lever-knob" />
            </span>
          </span>
          <span className="sm-lever-text">
            <span className="sm-lever-label">{busy ? "Vente en cours…" : "Lancer une vente"}</span>
            <span className="sm-lever-hint">Tirez le levier, la machine fait le reste</span>
          </span>
        </button>

        <button
          type="button"
          className="sm-pause"
          onClick={toggleAmbient}
          aria-pressed={ambientPaused}
          aria-label={
            reducedMotion
              ? "Animation désactivée par vos préférences système"
              : ambientPaused
                ? "Reprendre l'animation de la machine"
                : "Mettre l'animation de la machine en pause"
          }
        >
          {ambientPaused ? (
            <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
              <path d="M7 4.5v15l13-7.5z" />
            </svg>
          ) : (
            <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
              <path d="M6 4h4v16H6zM14 4h4v16h-4z" />
            </svg>
          )}
          <span>{ambientPaused ? "Reprendre" : "Pause"}</span>
        </button>
      </div>

      <p id={statusId} className="sm-status" role="status" aria-live="polite">
        {status}
      </p>

      {/* ---------- Partage de la commission ---------- */}
      <div className="sm-split card-dark">
        <div className="sm-split-head">
          <h3>Le partage, en dirhams</h3>
          <p>
            {showSplit
              ? `Commande de ${mad(displayed.orderMad)} · commission totale ${mad(displayedSplit.total)}`
              : "Lancez une vente pour voir la commission se partager."}
          </p>
        </div>

        <div className="sm-bar-row">
          <span className="sm-bar-label">Commercial</span>
          <span className="sm-bar-track" aria-hidden="true">
            <span
              className="sm-bar-fill sm-bar-commercial"
              style={{ transform: `scaleX(${showSplit ? 0.7 : 0})` }}
            />
          </span>
          <span className="sm-bar-amount">
            {showSplit ? mad(displayedSplit.commercial) : "— MAD"}
          </span>
        </div>

        <div className="sm-bar-row">
          <span className="sm-bar-label">Sellink</span>
          <span className="sm-bar-track" aria-hidden="true">
            <span
              className="sm-bar-fill sm-bar-sellink"
              style={{ transform: `scaleX(${showSplit ? 0.3 : 0})` }}
            />
          </span>
          <span className="sm-bar-amount">
            {showSplit ? mad(displayedSplit.sellink) : "— MAD"}
          </span>
        </div>

        <p className="sm-note">
          Simulation pédagogique : montants d'exemple en MAD, aucune vente réelle n'est
          enregistrée.
        </p>
      </div>

      {/* Référence interne : montants de la prochaine vente prête à partir. */}
      <span className="sr-only">
        Prochaine vente prête : {scenario.title} à {scenario.city}, {mad(scenario.orderMad)},
        commission {mad(split.total)}.
      </span>
    </section>
  );
}
