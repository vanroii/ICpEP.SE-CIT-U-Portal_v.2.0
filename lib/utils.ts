import clsx, { type ClassValue } from 'clsx';

export const cn = (...a: ClassValue[]) => clsx(a);

export function initials(name?: string | null) {
  const p = (name || '?').trim().split(/\s+/);
  return ((p[0]?.[0] || '') + (p.length > 1 ? p[p.length - 1][0] : '')).toUpperCase() || '?';
}

export function fmtDate(d?: string | null, opts: Intl.DateTimeFormatOptions = { month: 'short', day: '2-digit', year: 'numeric' }) {
  if (!d) return '';
  const dt = new Date(d.length <= 10 ? d + 'T00:00:00' : d);
  return isNaN(dt.getTime()) ? d : dt.toLocaleDateString('en-US', opts);
}

export function timeAgo(d?: string | null) {
  if (!d) return '';
  const diff = (Date.now() - new Date(d).getTime()) / 1000;
  if (diff < 60) return 'just now';
  if (diff < 3600) return Math.floor(diff / 60) + 'm ago';
  if (diff < 86400) return Math.floor(diff / 3600) + 'h ago';
  if (diff < 172800) return 'Yesterday';
  return fmtDate(d, { month: 'short', day: '2-digit' });
}

export const roleLabel: Record<string, string> = {
  non_member: 'CpE Student · Non-Member',
  member: 'CpE Student · ICpEP Member',
  officer: 'ICpEP Officer',
  faculty: 'Faculty / Adviser',
  admin: 'Administrator',
};
export const roleName: Record<string, string> = {
  non_member: 'Non-Member', member: 'Member', officer: 'Officer', faculty: 'Faculty', admin: 'Admin',
};

/** Month (YYYY-MM) to open the calendar on: this month if it has events, else the nearest upcoming (or latest) event's month. */
export function defaultMonth(events: { event_date?: string | null }[]) {
  const now = new Date();
  const cur = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
  const dates = events.map((e) => e.event_date).filter(Boolean).sort() as string[];
  if (!dates.length || dates.some((d) => d.startsWith(cur))) return cur;
  const today = now.toISOString().slice(0, 10);
  return (dates.find((d) => d >= today) || dates[dates.length - 1]).slice(0, 7);
}
