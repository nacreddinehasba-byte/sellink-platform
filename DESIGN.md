# Sellink — Identity B: Modern Tech, disciplined

Selected direction (Part A experiments, 2026-12-26). One identity everywhere:
navy + orange, Link-S logo, no blue brand colour, no fake numbers.

## Logo
- **Link-S**: two interlocking link halves forming an S — white upper, orange
  lower. Wordmark **sel|link** lowercase, Inter ExtraBold, tight tracking;
  "sel" white (navy on light), "link" orange `#2563EB`.
- Files: `public/brand/sellink-logo-{dark,light,mono-navy,mono-white}.svg`,
  `sellink-symbol{,-dark}.svg`; favicon/app icon = Link-S on navy rounded tile
  (`public/favicon.svg`, `app/icon.svg`). In-app: `Logo`/`LogoMark` in
  `components/ui.tsx` (nav, footer). Clear space = symbol height / 2; never
  recolour the lower half, never add a tile in-app.

## Tokens
| Token | Value | Use |
|---|---|---|
| `--color-navy` | `#05070D` | Page background, header, footer, tabbar |
| `--color-navy-2/-3` | `#0B1226` / `#101A36` | Raised bands, menus |
| `--color-surface/-2/-3` | `#0B1222` / `#0F1830` / `#16223F` | Cards, panels, inputs |
| `--color-accent` | `#2563EB` | Primary CTA fill, active state, focus ring, figures |
| `--color-accent-dark` | `#60A5FA` | Orange text on light / white-text fills (5.18:1 AA) |
| `--color-accent-soft` | `#7DD3FC` | Eyebrows, soft highlights on navy |
| Text on navy | `#F4F7FC` / `#A9B7CC` / `#8A9AB2` | Three tiers (all ≥ 5.7:1 on navy) |
| Line | `rgba(148,163,184,.16)` | Borders (steel, not blue) |
| Radius | card `1.125rem`, panel `1.5rem`, buttons pill | |
| Type | Inter (display+body, -0.03em display) + Noto Sans Arabic | |
| Motion | 160/320ms, `cubic-bezier(.22,.61,.36,1)`, reduced-motion kill switch | |

## Background system (selected subset, subtle)
Simple radial gradient (faint orange + steel) on body · frosted glass
(nav, panels, toolbars: `backdrop-filter` blur) · topographic contour rings +
blueprint grid in heroes (`.hero-bg`, `.hero-grid`) · film noise overlay
(`body::after`, feTurbulence data-URI, opacity .028, pointer-events none,
hidden in print). No thermal, no stars, no heavy assets.

## Rules
1. **Orange is the single accent.** Primary CTA = orange pill, navy text
   (`#FFFFFF` on `#2563EB` = 6.9:1 AA). White text only on `#60A5FA` or darker.
   Blue survives only as neutral steel tints (badges, avatar variety).
2. **Honest content.** "Inscription gratuite" (never "Entrée 0"). Commission
   **10 % = 7 % commercial + 3 % Sellink** after a confirmed sale, transfer
   within 15 days. **No escrow** — Sellink never holds funds; COD cash goes
   client → company. Demo content labelled "démo". No invented stats.
3. **FR / EN / AR.** Strings via `lib/i18n.ts`; Arabic `dir="rtl"` +
   Noto Sans Arabic; logical properties only. Legal stays French + notice.
4. **Mobile.** Bottom tabbar, hamburger without tabbar duplicates, no
   horizontal overflow 360/390/1280, targets ≥ 44px, inputs ≥ 16px.
5. **Footer minimal.** Essential links only — no email, WhatsApp or chips.
6. **Accessibility.** Orange `:focus-visible` ring, skip link, `aria-current`,
   `aria-pressed`, `aria-live` counts, labelled controls in active locale.

## Where things live
- `app/globals.css` — tokens, base, shared components, cinematic layer.
- `components/marketplace.css` / `components/dashboard.css` — scoped layers,
  same palette.
- `components/ui.tsx` — Logo, Nav + tabbar, Footer, cards, locale hook.

## Refero Brex adaptation (2026-12-27)
Source: https://styles.refero.design/ — chosen style Brex, "White concrete,
single ember" (adaptation only; no Brex logo, assets or fonts copied).
- Light paper body `#05070D`, white cards, navy `#05070D` frame
  (header, footer, hero, navy panels), single orange accent `#2563EB`,
  orange text on light `#60A5FA` (AA). One primary action per region.
- Flat 12px radius (buttons/inputs/cards), 6px chips/badges, hairline
  1px borders `#E5E9F2`, minimal/no shadows, no glow orbs, no film noise,
  no glass blur outside the navy header.
- Inter tracking: -0.01em body, -0.02em h2, -0.03em display.
  Section gap 48–80px (`--space-section`), card padding 24–32px.
- Marketplace (`.mk`) and dashboard (`.db-shell`) scoped layers flipped
  to the same light-paper tokens; legacy class names (`card-dark`,
  `btn-o-dark`, `surface-dark`) now render light outside navy frames.
- Preserved: Link-S logo, demo labelling, 10 % = 7 % + 3 %, footer
  minimal, FR/EN/AR RTL, passkeys/auth, tap targets ≥ 44px, AA contrast.

## Dashboard V22 (2026-12-27)
Video-frame adaptation for entreprise / commercial / admin dashboards:
slim icon rail (76px desktop, horizontal scroll mobile, labels + count
badges, 56px targets), glass cards (blur 14px, blue hairline, black+blue
only `#05070D`/`#2563EB`/`#38BDF8`), hero banner with real counts, stats,
calendar with real deadlines (confirmation 7d / payment 15d / return /
prospect relances), notifications, members/team, focus donut + impact bars.
All figures from account/admin data; demo accounts/members labelled « démo »,
real accounts labelled « Données réelles ». lucide-react icons (already in
repo), CSS motion only — no framer-motion, no new dependency. Components:
`components/dashboard-v22.tsx`, styles scoped `.v22*` in
`components/dashboard.css`. Admin defaults dark, light toggle kept.

## Liquid glass + Perfection (2026-12-27, PR #36 + suite)
Black `#05070D` + blue `#2563EB`/`#38BDF8` liquid glass site-wide
(`app/liquid.css`): nav pill, cards, marketplace, dashboard/admin, auth
(Orbis curved split + spheres + lamp), OTP V2 liquid boxes, ⌘K palette.
Perfection layer (`app/perfection.css` + `app/template.tsx`): every route
gets an entrance (template remounts per navigation) with staggered
grids/lists and a progress sheen; view-transitions as progressive
enhancement; tab ink, sidebar rail indicator, checkout step pulse, AI-chat
bubble/panel spring, search underline sweep. Transform/opacity only.
Accessibility: total `prefers-reduced-motion` kill, `prefers-contrast`,
`forced-colors`, AA muted text on black, focus-visible rings, tablist
keyboard arrows. Performance: ⌘K palette and chatbot load on demand,
mobile backdrop-blur softened, footer `content-visibility`.
Security: TOTP is enforced at login — password and OAuth alone never emit
a session when 2FA is on (signed 5-minute pending challenge, 5 attempts,
anti-replay step, single-use recovery codes, regenerate/disable gated by
password + code). Passkey login stays single-step because WebAuthn
requires user verification (possession + biometric/PIN). Demo accounts
can never enable or bypass 2FA.
