// Single commission rule for the whole platform (server, simulators, chatbot).
// 10 % after a confirmed sale = 7 % sales agent + 3 % Sellink.
// Canonical rounding (centime-exact, parts always sum to the total):
//   total    = round2(amount × 0.10)
//   rep      = round2(amount × 0.07)
//   platform = total − rep
const round2 = (n: number) => Math.round(n * 100) / 100;

export interface Commission {
  amount: number;
  total: number;
  rep: number;
  platform: number;
}

export function commission(amount: number): Commission {
  const a = Number.isFinite(amount) ? Math.max(0, amount) : 0;
  const total = round2(a * 0.1);
  const rep = round2(a * 0.07);
  return { amount: a, total, rep, platform: round2(total - rep) };
}
