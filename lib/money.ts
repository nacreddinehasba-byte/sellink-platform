// Money enforcement — single source for Sellink payment deadlines.
// Rules (validated 2026-12-22): 10% after confirmed sale = 7% rep + 3% Sellink,
// no escrow (Sellink never holds funds; COD is collected by the company),
// company confirms within 7 days (silence = dispute review, never auto-confirm),
// transfer within 15 days of confirmation, client return within 14 days of
// confirmation cancels the commission. TVA: Moroccan VAT 20% applies, when it
// applies, to Sellink's service fee (the 3% share) only — never to the rep's
// 7% and never to the sale amount. Amounts are HT (hors livraison et taxes).
import { commission } from "./commission";
import { parseDateStrict } from "./dates";

export const CONFIRM_DAYS = 7;
export const TRANSFER_DAYS = 15;
export const RETURN_DAYS = 14;
export const VAT_RATE = 0.2; // TVA marocaine, sur la part Sellink uniquement

const DAY = 864e5;
const round2 = (n: number) => Math.round(n * 100) / 100;

export function addDays(iso: string, days: number): string {
  const t = parseDateStrict(iso);
  return new Date((Number.isNaN(t) ? Date.now() : t) + days * DAY).toISOString();
}
export const confirmDeadline = (declaredAt: string) => addDays(declaredAt, CONFIRM_DAYS);
export const transferDeadline = (confirmedAt: string) => addDays(confirmedAt, TRANSFER_DAYS);
export const returnDeadline = (confirmedAt: string) => addDays(confirmedAt, RETURN_DAYS);

export interface SaleMoney {
  commissionTotal: number; // 10% HT
  repShare: number; // 7% HT
  platformShare: number; // 3% HT
  vatRate: number;
  vatAmount: number; // TVA on platformShare only
  totalDue: number; // commissionTotal + vatAmount (what the company transfers in total)
}

export function saleMoney(amount: number, vatRate: number = VAT_RATE): SaleMoney {
  const { total, rep, platform } = commission(amount);
  const rate = Number.isFinite(vatRate) && vatRate >= 0 ? vatRate : VAT_RATE;
  const vatAmount = round2(platform * rate);
  return {
    commissionTotal: total,
    repShare: rep,
    platformShare: platform,
    vatRate: rate,
    vatAmount,
    totalDue: round2(total + vatAmount),
  };
}

export interface SaleLike {
  status: string;
  paymentStatus: string;
  createdAt: string;
  confirmedAt?: string;
  confirmDeadline?: string;
  transferDeadline?: string;
  returnDeadline?: string;
  returnedAt?: string;
  commissionCancelled?: boolean;
}

export type MoneyPhase =
  | "awaiting-confirmation" // declared, inside the 7-day window
  | "confirmation-overdue" // declared, 7 days passed -> dispute review
  | "awaiting-transfer" // confirmed, inside the 15-day window
  | "transfer-overdue" // confirmed, 15 days passed, still unpaid
  | "payment-declared"
  | "paid"
  | "returned" // client return inside 14 days: commission cancelled
  | "refused"
  | "dispute";

export function moneyPhase(s: SaleLike, nowIso: string = new Date().toISOString()): MoneyPhase {
  const now = parseDateStrict(nowIso);
  if (s.returnedAt || s.commissionCancelled) return "returned";
  if (s.paymentStatus === "payée") return "paid";
  if (s.status === "refusée") return "refused";
  if (s.status === "litige") return "dispute";
  if (s.paymentStatus === "paiement déclaré") return "payment-declared";
  if (s.status === "déclarée") {
    const dl = parseDateStrict(s.confirmDeadline ?? confirmDeadline(s.createdAt));
    return now > dl ? "confirmation-overdue" : "awaiting-confirmation";
  }
  if (s.status === "confirmée") {
    const base = s.confirmedAt ?? s.createdAt;
    const dl = parseDateStrict(s.transferDeadline ?? transferDeadline(base));
    return now > dl ? "transfer-overdue" : "awaiting-transfer";
  }
  return "dispute";
}

/** A client return cancels the commission only inside the 14-day window
 *  after confirmation and before payment is received. After payment, or
 *  after day 14, it is a dispute/support case — never a silent cancel. */
export function canReturn(s: SaleLike, nowIso: string = new Date().toISOString()): boolean {
  if (s.status !== "confirmée" || s.paymentStatus === "payée" || s.returnedAt) return false;
  const base = s.confirmedAt ?? s.createdAt;
  const dl = parseDateStrict(s.returnDeadline ?? returnDeadline(base));
  return parseDateStrict(nowIso) <= dl;
}

/** Fill deadline/VAT fields for legacy sales that predate enforcement. */
export function backfillSale<T extends SaleLike & Partial<SaleMoney> & { amount: number }>(s: T): T {
  if (!s.confirmDeadline) s.confirmDeadline = confirmDeadline(s.createdAt);
  if (s.confirmedAt) {
    if (!s.transferDeadline) s.transferDeadline = transferDeadline(s.confirmedAt);
    if (!s.returnDeadline) s.returnDeadline = returnDeadline(s.confirmedAt);
  }
  if (s.vatAmount === undefined || s.totalDue === undefined) {
    const m = saleMoney(s.amount);
    s.vatRate = m.vatRate;
    s.vatAmount = m.vatAmount;
    s.totalDue = m.totalDue;
  }
  return s;
}
