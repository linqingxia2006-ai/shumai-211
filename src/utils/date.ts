/**
 * Local-timezone YYYY-MM-DD date utilities for iPad/Android tablets.
 * Avoids UTC midnight bugs in Asia/Shanghai (+08:00).
 */
export function formatLocalDate(date: Date = new Date()): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function getTodayStr(now: Date = new Date()): string {
  return formatLocalDate(now);
}

export function parseLocalDate(dateStr: string): Date {
  const [y, m, d] = dateStr.split('-').map((n) => parseInt(n, 10));
  return new Date(y, (m || 1) - 1, d || 1, 12, 0, 0, 0);
}

export function addDays(dateStr: string, days: number): string {
  const dt = parseLocalDate(dateStr);
  dt.setDate(dt.getDate() + days);
  return formatLocalDate(dt);
}

export function daysBetween(fromDateStr: string, toDateStr: string): number {
  const a = parseLocalDate(fromDateStr).getTime();
  const b = parseLocalDate(toDateStr).getTime();
  return Math.round((b - a) / 86_400_000);
}

export function isOnOrBefore(dateStr: string, refDateStr: string): boolean {
  return dateStr <= refDateStr;
}
