# Sellink — Design system (Ultimate)

Built on redesign v2. One identity everywhere: deep navy, warm orange accent,
no light inner pages, no fake numbers.

## Tokens

| Token | Value | Use |
|---|---|---|
| `--color-navy` | `#070D1F` | Page background, header, footer, tabbar |
| `--color-navy-2` / `-3` | `#0A1128` / `#101A36` | Raised bands, menus |
| `--color-surface` / `-2` / `-3` | `#0D1526` / `#121E38` / `#182647` | Cards, panels, inputs |
| `--color-accent` | `#F97316` (dark `#C2410C`, soft `#FDBA74`) | Primary CTA, active state, focus ring, commission figures |
| `--color-brand` | `#2563EB` (soft `#60A5FA`) | Secondary emphasis, logo gradient only |
| `--text-on-dark` / `-2` / `-3` | `#EEF2FB` / `#B8C4DD` / `#8494B5` | Text tiers on navy |
| `--color-line-dark` | `rgba(148,178,255,.16)` | Borders on navy |
| Radius | card `1.25rem`, panel `1.75rem`, control `0.9rem` | |
| Type | Plus Jakarta Sans (display) + Inter (body), system fallback | |
| Motion | `--dur-fast 160ms`, `--dur-med 320ms`, `--ease-out cubic-bezier(.22,.61,.36,1)` | |

Marketplace (`.mk-*`) and dashboard (`.db-*`) layers consume the same palette;
their local tokens must stay equal to the table above.

## Rules

1. **Dark coherent.** Every route renders on navy. `.card`, `.input`,
   `.btn-o`, `.chip-toggle`, badges, prose and tables are dark surfaces;
   legacy light Tailwind utilities (`bg-white`, `text-slate-*`, …) are
   remapped globally in `globals.css`. Print is the only light surface
   (receipts/invoices force white in `@media print`).
2. **Orange is the single accent.** One primary action per view (`.btn-p`).
   White text sits only on `#C2410C` or darker (5.18:1, WCAG AA); `#F97316`
   is for text/borders/focus on navy (8.54:1), never behind white text.
   Blue is identity/secondary only, never a second CTA colour.
3. **Honest content.** "Inscription gratuite" (never "Entrée 0"). Commission
   is always **10 % = 7 % commercial + 3 % Sellink**, after a confirmed sale,
   paid by transfer within 15 days. **No escrow is promised** — Sellink never
   holds funds, COD cash goes client → company. Demo profiles/missions are
   always labelled "démo". No invented stats, testimonials or user counts;
   counts shown are live database counts.
4. **FR / EN / AR.** All user-facing strings go through `lib/i18n.ts`
   (`t(loc, key)`); every locale carries every key (TypeScript enforces it).
   Arabic sets `dir="rtl"`; use logical properties (`ms-`, `ps-`,
   `inset-inline-*`) — never physical left/right for layout. Legal documents
   stay French-only with the `legal.frOnly` notice. Data values (sectors,
   cities, mission modes stored in DB, statuses) stay as stored.
5. **Mobile.** One bottom tabbar (Accueil · Missions · Agents · Espace/Compte
   · Assistant), `md:hidden`, safe-area padded. The hamburger menu must not
   duplicate tabbar destinations — it carries account links plus the
   destinations the tabbar lacks (Entreprises, Comment ça marche). No
   horizontal overflow at 360 / 390 / 1280 px. Touch targets ≥ 44 px,
   inputs ≥ 16 px font on mobile (no iOS zoom).
6. **Motion, subtle (MotionSites-style).** Aurora orbs/beams in heroes,
   word-reveal headline, scroll reveal, spotlight hover. Nothing loops loudly; everything is disabled
   under `prefers-reduced-motion: reduce` (global kill switch in
   `globals.css`, JS checks in `components/cinematic.tsx`).
7. **Accessibility.** Visible orange `:focus-visible` ring, skip link,
   `aria-current` on active nav/tab, `aria-pressed` on filter chips,
   `aria-live` on result counts and simulator totals, labelled controls in
   the active locale.

## Where things live

- `app/globals.css` — tokens, base, shared components, cinematic layer.
- `components/marketplace.css` — `.mk-*` (missions / agents / entreprises + detail pages).
- `components/dashboard.css` — `.db-*` (dashboard, paiement, tarifs, messages, paramètres).
- `components/ui.tsx` — Nav + tabbar, Footer, cards, locale hook.
- `lib/i18n.ts` — FR/EN/AR dictionaries.
