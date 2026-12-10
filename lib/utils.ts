import clsx, { type ClassValue } from 'clsx';
import type { Notification } from './types';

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

/** Parse a time string like "2:00 PM", "8:00 AM", or "14:30" into [hours24, minutes]. */
function parseTime24(t?: string | null): [number, number] | null {
  if (!t) return null;
  const m = /^\s*(\d{1,2}):(\d{2})(?:\s*(AM|PM))?\s*$/i.exec(t);
  if (!m) return null;
  let hh = Number(m[1]);
  const mm = Number(m[2]);
  const mer = m[3]?.toUpperCase();
  if (mer === 'PM' && hh < 12) hh += 12;
  if (mer === 'AM' && hh === 12) hh = 0;
  if (hh < 0 || hh > 23 || mm < 0 || mm > 59) return null;
  return [hh, mm];
}

/**
 * Returns the event's end timestamp (in ms, Asia/Manila +08:00) using end_time,
 * falling back to start_time, or 23:59:59 on event_date.
 */
export function eventEndMs(e: { event_date?: string | null; end_time?: string | null; start_time?: string | null }): number | null {
  if (!e.event_date) return null;
  const parsed = parseTime24(e.end_time) || parseTime24(e.start_time);
  const hh = parsed ? String(parsed[0]).padStart(2, '0') : '23';
  const mm = parsed ? String(parsed[1]).padStart(2, '0') : '59';
  const ss = parsed ? '00' : '59';
  const ms = Date.parse(`${e.event_date}T${hh}:${mm}:${ss}+08:00`);
  return Number.isNaN(ms) ? null : ms;
}

/** True when the event's end date/time is earlier than `now`. */
export function isPastEvent(e: { event_date?: string | null; end_time?: string | null; start_time?: string | null }, now = new Date()): boolean {
  const end = eventEndMs(e);
  return end !== null && end < now.getTime();
}

/** Month (YYYY-MM) to open the calendar on: this month if it has events, else the nearest upcoming (or latest) event's month. */
export function defaultMonth(events: { event_date?: string | null }[]) {
  const now = new Date();
  const cur = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
  const dates = events.map((e) => e.event_date).filter(Boolean).sort() as string[];
  if (!dates.length || dates.some((d) => d.startsWith(cur))) return cur;
  const today = now.toISOString().slice(0, 10);
  return (dates.find((d) => d >= today) || dates[dates.length - 1]).slice(0, 7);
}

/** Stack repeated notifications from the same source (like Facebook) into a single summary item. */
export function stackNotifications(notifications: Notification[]): (Notification & { count: number })[] {
  const groups = new Map<string, Notification[]>();

  for (const n of notifications) {
    const key = `${n.kind}::${n.title}::${n.link || ''}`;
    const bucket = groups.get(key);
    if (bucket) bucket.push(n);
    else groups.set(key, [n]);
  }

  return Array.from(groups.values())
    .map((items) => {
      const sorted = [...items].sort((a, b) => +new Date(b.created_at) - +new Date(a.created_at));
      const latest = sorted[0];
      const count = items.length;
      const title =
        count > 1
          ? latest.kind === 'message' && /^New message from /i.test(latest.title)
            ? latest.title.replace(/^New message from /i, `${count} new messages from `)
            : `${latest.title} (${count})`
          : latest.title;

      return {
        ...latest,
        id: items.map((i) => i.id).join(','),
        title,
        read: items.every((i) => i.read),
        count,
      };
    })
    .sort((a, b) => +new Date(b.created_at) - +new Date(a.created_at));
}
