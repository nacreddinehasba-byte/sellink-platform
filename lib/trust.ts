// Trust / valeur ajoutée — calculs purs sur données réelles uniquement.
// Aucun score inventé : sans vente confirmée, un commercial est « nouveau ».
import type { Sale } from "./store";

export interface RepTrust {
  confirmed: number;
  decided: number; // confirmées + refusées
  confirmationRate: number | null; // % ou null si aucune décision
  avgPaymentDays: number | null; // confirmation -> paiement confirmé reçu
  label: "nouveau" | "actif" | "confirmé";
}

const days = (a: string, b: string) => (Date.parse(b) - Date.parse(a)) / 864e5;

export function repTrust(sales: Sale[], repId: string): RepTrust {
  const mine = sales.filter(s => s.repId === repId && !s.commissionCancelled);
  const confirmedSales = mine.filter(s => s.status === "confirmée");
  const refused = mine.filter(s => s.status === "refusée").length;
  const decided = confirmedSales.length + refused;
  const paid = confirmedSales.filter(s => s.paidAt && s.confirmedAt);
  const avg = paid.length
    ? Math.round((paid.reduce((sum, s) => sum + Math.max(0, days(s.confirmedAt!, s.paidAt!)), 0) / paid.length) * 10) / 10
    : null;
  return {
    confirmed: confirmedSales.length,
    decided,
    confirmationRate: decided ? Math.round((confirmedSales.length / decided) * 100) : null,
    avgPaymentDays: avg,
    label: confirmedSales.length === 0 ? "nouveau" : confirmedSales.length >= 5 ? "confirmé" : "actif",
  };
}

export interface CompanyTrust {
  confirmed: number;
  paid: number;
  avgPaymentDays: number | null;
  paysOnTime: boolean; // badge seulement avec paiements réels ≤ 15 j en moyenne
}

export function companyTrust(sales: Sale[], companyId: string): CompanyTrust {
  const mine = sales.filter(s => s.companyId === companyId && s.status === "confirmée" && !s.commissionCancelled);
  const paid = mine.filter(s => s.paidAt && s.confirmedAt);
  const avg = paid.length
    ? Math.round((paid.reduce((sum, s) => sum + Math.max(0, days(s.confirmedAt!, s.paidAt!)), 0) / paid.length) * 10) / 10
    : null;
  return { confirmed: mine.length, paid: paid.length, avgPaymentDays: avg, paysOnTime: avg !== null && avg <= 15 };
}

/** Normalisation contact pour anti-doublon (hashé côté serveur, jamais stocké en clair). */
export function normalizeContact(raw: string): string {
  const v = raw.trim().toLowerCase();
  if (v.includes("@")) return v.replace(/\s+/g, "");
  const digits = v.replace(/\D/g, "");
  if (digits.startsWith("212") && digits.length === 12) return "0" + digits.slice(3);
  return digits;
}

export function slugify(s: string): string {
  return s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase()
    .replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");
}

export interface MonthlyInvoice {
  month: string; // YYYY-MM
  sales: Sale[];
  amount: number;
  commissionTotal: number;
  repShare: number;
  platformShare: number;
  vatAmount: number; // TVA 20 % sur la part Sellink (3 %) uniquement
  totalDue: number;
}

/** Facture mensuelle consolidée : ventes confirmées du mois (par date de confirmation). */
export function monthlyInvoice(sales: Sale[], month: string): MonthlyInvoice {
  const rows = sales.filter(s =>
    s.status === "confirmée" && !s.commissionCancelled && !s.returnedAt &&
    (s.confirmedAt ?? s.createdAt).slice(0, 7) === month);
  const sum = (f: (s: Sale) => number) => Math.round(rows.reduce((a, s) => a + f(s), 0) * 100) / 100;
  const platformShare = sum(s => s.platformShare);
  const vatAmount = Math.round(platformShare * 0.2 * 100) / 100;
  const commissionTotal = sum(s => s.commissionTotal);
  return {
    month, sales: rows,
    amount: sum(s => s.amount),
    commissionTotal,
    repShare: sum(s => s.repShare),
    platformShare, vatAmount,
    totalDue: Math.round((commissionTotal + vatAmount) * 100) / 100,
  };
}

/** Code de vérification certificat : dérivé déterministe (pas de service externe). */
export function certCode(repId: string, confirmed: number): string {
  let h = 0;
  const src = `sellink-cert:${repId}:${confirmed}`;
  for (let i = 0; i < src.length; i++) h = ((h * 31) + src.charCodeAt(i)) >>> 0;
  return "SLK-CERT-" + h.toString(36).toUpperCase().padStart(7, "0");
}
