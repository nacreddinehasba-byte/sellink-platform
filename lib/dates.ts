// Strict calendar-date parsing — JS Date.parse silently rolls invalid
// dates over (2026-02-30 -> 2026-03-02). Money deadlines must never be
// computed from a rolled-over date, so ISO date parts are validated
// against the real calendar (leap years included) before parsing.

const ISO_DATE = /^(\d{4})-(\d{2})-(\d{2})(?:[T ](\d{2}):(\d{2})(?::(\d{2})(?:\.(\d{1,3}))?)?(Z|[+-]\d{2}:?\d{2})?)?$/;

export function isLeapYear(year: number): boolean {
  return year % 4 === 0 && (year % 100 !== 0 || year % 400 === 0);
}

export function daysInMonth(year: number, month: number): number {
  return [31, isLeapYear(year) ? 29 : 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31][month - 1] ?? 0;
}

/** True only for a real calendar date in YYYY-MM-DD form. */
export function isValidCalendarDate(value: string): boolean {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value.trim());
  if (!m) return false;
  const [, y, mo, d] = m.map(Number) as unknown as [string, number, number, number];
  return mo >= 1 && mo <= 12 && d >= 1 && d <= daysInMonth(y, mo);
}

/**
 * Parse an ISO date/datetime strictly. Returns epoch ms, or NaN when the
 * calendar date does not exist (2026-02-30, 2025-02-29, month 13, ...).
 * Non-ISO input falls back to Date.parse for legacy values.
 */
export function parseDateStrict(value: string): number {
  const m = ISO_DATE.exec(value.trim());
  if (!m) return Date.parse(value);
  const year = Number(m[1]), month = Number(m[2]), day = Number(m[3]);
  if (month < 1 || month > 12 || day < 1 || day > daysInMonth(year, month)) return NaN;
  const hh = Number(m[4] ?? 0), mm = Number(m[5] ?? 0), ss = Number(m[6] ?? 0);
  if (hh > 23 || mm > 59 || ss > 59) return NaN;
  return Date.parse(value);
}
