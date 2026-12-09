import type * as M2 from './types';
import * as M from './defaults';
import { supabaseServer } from './supabase/server';
import { roleName } from './utils';
import type { Activity, Application, AuditEntry, Comment, Mail, Message, Notification, Post, Profile, Registration, Role, Upload } from './types';

const sb = () => supabaseServer() as any;
const safe = async <T,>(fn: () => Promise<T>, fb: T): Promise<T> => { try { return await fn(); } catch { return fb; } };

/* ───────────── settings ───────────── */
export async function getSettings(): Promise<M.Settings> {
  return safe(async () => {
    const { data } = await sb().from('site_settings').select('*');
    const out: any = { ...M.DEFAULT_SETTINGS };
    (data || []).forEach((r: any) => { out[r.key] = { ...(out[r.key] || {}), ...r.value }; });
    if (out.landing?.headline === 'Official portal of the CIT-U Computer Engineering student organization') {
      out.landing.headline = M.DEFAULT_SETTINGS.landing.headline;
    }
    return out;
  }, M.DEFAULT_SETTINGS);
}

/* ───────────── posts & events ───────────── */
const authorOf = (a: any) =>
  a ? { id: a.id, name: a.full_name, role: a.role as Role, position: a.role === 'faculty' ? (a.officer_position || 'Faculty Adviser') : `ICpEP Officer${a.officer_position ? ' · ' + a.officer_position : ''}` } : null;

function mapPost(r: any, uid: string | undefined, seats: Record<string, number>, mine: Set<string>): Post {
  const media = [...(r.content_media || [])].sort((a: any, b: any) => a.position - b.position).map((m: any) => m.url);
  return {
    id: r.id, type: r.type, title: r.title, summary: r.summary || '', body: r.body || '', cover_url: r.cover_url, media,
    visibility: r.visibility, status: r.status, author: authorOf(r.author), event_date: r.event_date, start_time: r.start_time, end_time: r.end_time,
    venue: r.venue, capacity: r.capacity, registered: seats[r.id] || 0, registration_open: r.registration_open, registered_by_me: mine.has(r.id),
    likes: (r.content_likes || []).length, liked: !!uid && (r.content_likes || []).some((l: any) => l.user_id === uid),
    comments: r.content_comments?.[0]?.count ?? 0, flagged: r.flagged, created_at: r.created_at, published_at: r.published_at,
  };
}
const SEL = '*, author:profiles!content_author_id_fkey(id,full_name,officer_position,role), content_media(url,position), content_likes(user_id), content_comments(count)';

async function seatsAndMine(uid?: string) {
  const seats: Record<string, number> = {};
  const mine = new Set<string>();
  const { data } = await sb().rpc('event_seat_counts');
  (data || []).forEach((r: any) => { seats[r.content_id] = r.seats; });
  if (uid) {
    const { data: m } = await sb().from('event_registrations').select('content_id').eq('user_id', uid).neq('status', 'cancelled');
    (m || []).forEach((r: any) => mine.add(r.content_id));
  }
  return { seats, mine };
}

const canSee = (p: Post, role?: Role) => p.status === 'published' && (p.visibility === 'public' || (p.visibility === 'registered' && !!role) || (p.visibility === 'members' && (role === 'member' || role === 'officer' || role === 'faculty' || role === 'admin')));

export interface PostFilter { type?: string; q?: string; events?: boolean; members?: boolean; limit?: number; scope?: string }

export async function listPosts(profile: Profile | null, f: PostFilter = {}): Promise<Post[]> {
  const role = profile?.role;
  let rows: Post[];
  rows = await safe(async () => {
    const { seats, mine } = await seatsAndMine(profile?.id);
    const { data } = await sb().from('content').select(SEL).eq('status', 'published').order('published_at', { ascending: false }).limit(200);
    return (data || []).map((r: any) => mapPost(r, profile?.id, seats, mine)).filter((p: Post) => canSee(p, role));
  }, [] as Post[]);
  if (f.type && f.type !== 'all') rows = rows.filter((p) => p.type === f.type || (f.type === 'posts' && p.type === 'post') || (f.type === 'events' && p.type === 'event') || (f.type === 'announcements' && p.type === 'announcement') || (f.type === 'news' && p.type === 'news'));
  if (f.events) rows = rows.filter((p) => p.type === 'event');
  if (f.members) rows = rows.filter((p) => p.visibility === 'members');
  if (f.q) rows = rows.filter((p) => (p.title + ' ' + p.summary).toLowerCase().includes(f.q!.toLowerCase()));
  return f.limit ? rows.slice(0, f.limit) : rows;
}

export async function getPost(id: string, profile: Profile | null): Promise<Post | null> {
  return safe(async () => {
    const { seats, mine } = await seatsAndMine(profile?.id);
    const { data } = await sb().from('content').select(SEL).eq('id', id).single();
    return data ? mapPost(data, profile?.id, seats, mine) : null;
  }, null);
}
const isStaffRole = (r?: Role) => r === 'officer' || r === 'faculty' || r === 'admin';

export async function getComments(id: string): Promise<Comment[]> {
  return safe(async () => {
    const { data } = await sb().from('content_comments').select('id,body,created_at,hidden,author:profiles(full_name,role)').eq('content_id', id).order('created_at');
    return (data || []).map((c: any) => ({ id: c.id, body: c.body, created_at: c.created_at, hidden: c.hidden, flagged: c.flagged, author: c.author?.full_name || 'User', role: roleName[c.author?.role] || '' }));
  }, []);
}

export async function getOfficers() {
  return safe(async () => {
    const { data } = await sb().rpc('public_officers');
    return data || [];
  }, [] as any[]);
}

/* ───────────── registrations ───────────── */
export async function myRegistrations(profile: Profile): Promise<Registration[]> {
  return safe(async () => {
    const { data } = await sb().from('event_registrations').select('id,status,content:content(id,title,event_date,start_time,venue)').eq('user_id', profile.id).order('created_at', { ascending: false });
    return (data || []).map((r: any) => ({ id: r.id, content_id: r.content?.id, title: r.content?.title, event_date: r.content?.event_date, start_time: r.content?.start_time, venue: r.content?.venue, status: r.status }));
  }, []);
}
export async function eventRegistrations(contentId: string): Promise<Registration[]> {
  return safe(async () => {
    const { data } = await sb().from('event_registrations').select('id,status,created_at,user:profiles(full_name,role,student_number)').eq('content_id', contentId);
    return (data || []).map((r: any) => ({ id: r.id, content_id: contentId, title: '', status: r.status, user: r.user?.full_name, user_role: roleName[r.user?.role], student_number: r.user?.student_number, registered_at: r.created_at }));
  }, []);
}

/* ───────────── membership ───────────── */
export async function myApplication(profile: Profile): Promise<Application | null> {
  return safe(async () => {
    const { data } = await sb().from('membership_applications').select('*').eq('user_id', profile.id).order('created_at', { ascending: false }).limit(1);
    const r = data?.[0];
    return r ? { id: r.id, user_id: r.user_id, name: profile.full_name, student_number: r.student_number, program: r.program, year_level: r.year_level, status: r.status, in_masterlist: r.in_masterlist, created_at: r.created_at } : null;
  }, null);
}
export async function listApplications(status = 'pending', q = ''): Promise<Application[]> {
  let rows: Application[];
  rows = await safe(async () => {
    const { data } = await sb().from('membership_applications').select('*, user:profiles!membership_applications_user_id_fkey(full_name)').order('created_at', { ascending: false });
    return (data || []).map((r: any) => ({ id: r.id, user_id: r.user_id, name: r.user?.full_name || '', student_number: r.student_number, program: r.program, year_level: r.year_level, status: r.status, in_masterlist: r.in_masterlist, note: r.note, created_at: r.created_at }));
  }, [] as Application[]);
  if (status !== 'all') rows = rows.filter((a) => a.status === status);
  if (q) rows = rows.filter((a) => (a.name + a.student_number).toLowerCase().includes(q.toLowerCase()));
  return rows;
}
export async function pendingCount() {
  return (await listApplications('pending')).length;
}
export async function listMembers(q = ''): Promise<Profile[]> {
  let rows: Profile[];
  rows = await safe(async () => { const { data } = await sb().from('profiles').select('*').eq('role', 'member').order('last_name'); return data || []; }, []);
  return q ? rows.filter((u) => (u.full_name + u.student_number).toLowerCase().includes(q.toLowerCase())) : rows;
}
export async function listUploads(kind: 'member' | 'student'): Promise<Upload[]> {
  return safe(async () => {
    const { data } = await sb().from('masterlist_uploads').select('*, by:profiles(full_name)').eq('kind', kind).order('created_at', { ascending: false });
    return (data || []).map((u: any) => ({ id: u.id, kind: u.kind, file_name: u.file_name, record_count: u.record_count, uploaded_by: u.by?.full_name || '', created_at: u.created_at }));
  }, []);
}
export async function listRecords(kind: 'member' | 'student', q = ''): Promise<M2.MasterRecord[]> {
  let rows: M2.MasterRecord[];
  rows = await safe(async () => { const { data } = await sb().from('masterlist_records').select('student_number,full_name,program,year_level').eq('kind', kind).order('student_number').limit(500); return (data || []) as M2.MasterRecord[]; }, [] as M2.MasterRecord[]);
  return q ? rows.filter((r) => (r.student_number + r.full_name).toLowerCase().includes(q.toLowerCase())) : rows;
}
export async function listActivities(q = ''): Promise<Activity[]> {
  let rows: Activity[];
  rows = await safe(async () => {
    const { data } = await sb().from('member_activities').select('id,activity,activity_date,participation,member:profiles!member_activities_member_id_fkey(full_name)').order('activity_date', { ascending: false });
    return (data || []).map((a: any) => ({ id: a.id, member: a.member?.full_name || '', activity: a.activity, date: a.activity_date, participation: a.participation }));
  }, []);
  return q ? rows.filter((a) => (a.member + a.activity).toLowerCase().includes(q.toLowerCase())) : rows;
}

/* ───────────── content (staff) ───────────── */
export async function listContentStaff(o: { type?: string; q?: string; status?: string } = {}): Promise<Post[]> {
  let rows: Post[];
  rows = await safe(async () => {
    const { seats, mine } = await seatsAndMine();
    const { data } = await sb().from('content').select(SEL).order('created_at', { ascending: false }).limit(300);
    return (data || []).map((r: any) => mapPost(r, undefined, seats, mine));
  }, []);
  if (o.type && o.type !== 'all') rows = rows.filter((p) => p.type + 's' === o.type || p.type === o.type);
  if (o.status && o.status !== 'all') rows = rows.filter((p) => p.status === o.status);
  if (o.q) rows = rows.filter((p) => p.title.toLowerCase().includes(o.q!.toLowerCase()));
  return rows;
}

/* ───────────── notifications / messages / mail ───────────── */
export async function notificationsFor(profile: Profile): Promise<Notification[]> {
  return safe(async () => {
    const { data } = await sb().from('notifications').select('*').eq('user_id', profile.id).order('created_at', { ascending: false }).limit(60);
    return data || [];
  }, []);
}
export async function messagesFor(profile: Profile): Promise<Message[]> {
  return safe(async () => {
    const { data } = await sb().from('messages').select('*, from:profiles!messages_sender_id_fkey(full_name), to:profiles!messages_recipient_id_fkey(full_name)').or(`sender_id.eq.${profile.id},recipient_id.eq.${profile.id}`).order('created_at', { ascending: false }).limit(100);
    return (data || []).map((m: any) => ({ id: m.id, from_id: m.sender_id, from: m.from?.full_name || '', to_id: m.recipient_id, to: m.to?.full_name || '', subject: m.subject || '', body: m.body, read: m.read, created_at: m.created_at }));
  }, []);
}
export async function searchUsers(q: string, exclude?: string): Promise<{ id: string; name: string; sub: string }[]> {
  if (!q) return [];
  return safe(async () => {
    const { data } = await sb().from('profiles').select('id,full_name,student_number,email').or(`full_name.ilike.%${q}%,student_number.ilike.%${q}%,email.ilike.%${q}%`).neq('id', exclude || '').limit(6);
    return (data || []).map((u: any) => ({ id: u.id, name: u.full_name, sub: u.student_number || u.email }));
  }, []);
}
export async function mailFor(profile: Profile, folder = 'inbox', label = ''): Promise<Mail[]> {
  let rows: Mail[];
  rows = await safe(async () => {
    const { data } = await sb().from('mails').select('*, from:profiles!mails_sender_id_fkey(full_name,role), to:profiles!mails_recipient_id_fkey(full_name), flags:mail_flags(user_id,starred,read,folder)').or(`sender_id.eq.${profile.id},recipient_id.eq.${profile.id}`).order('created_at', { ascending: false }).limit(100);
    return (data || []).map((m: any) => {
      const fl = (m.flags || []).find((f: any) => f.user_id === profile.id);
      const mine = m.sender_id === profile.id;
      return { id: m.id, from: m.from?.full_name || '', from_role: m.from?.role || '', to: m.to?.full_name || '', subject: m.subject, preview: (m.body || '').slice(0, 90), body: m.body, label: m.label, starred: !!fl?.starred, read: mine || !!fl?.read, folder: m.is_draft ? 'drafts' : fl?.folder && fl.folder !== 'inbox' ? fl.folder : mine ? 'sent' : 'inbox', attachments: m.attachments || [], created_at: m.created_at };
    });
  }, []);
  if (folder === 'starred') rows = rows.filter((m) => m.starred);
  else rows = rows.filter((m) => m.folder === folder);
  if (label) rows = rows.filter((m) => m.label === label);
  return rows;
}
export async function getMail(id: string, profile: Profile): Promise<Mail | null> {
  const all = await Promise.all(['inbox', 'sent', 'drafts', 'archive', 'trash'].map((f) => mailFor(profile, f)));
  return all.flat().find((m) => m.id === id) || null;
}
export async function recipientsForMail(profile: Profile) {
  const want = profile.role === 'faculty' ? 'officer' : 'faculty';
  return safe(async () => { const { data } = await sb().from('profiles').select('id,full_name').eq('role', want).eq('active', true); return (data || []).map((u: any) => ({ id: u.id, name: u.full_name })); }, []);
}

/* ───────────── users / admin ───────────── */
export async function listUsers(o: { q?: string; role?: string; status?: string } = {}) {
  let rows: (Profile & { status: string })[];
  rows = await safe(async () => { const { data } = await sb().from('profiles').select('*').order('created_at', { ascending: false }).limit(500); return (data || []).map((u: Profile) => ({ ...u, status: u.active ? 'Active' : 'Deactivated' })); }, []);
  if (o.q) rows = rows.filter((u) => (u.full_name + u.email + (u.student_number || '')).toLowerCase().includes(o.q!.toLowerCase()));
  if (o.role && o.role !== 'all') rows = rows.filter((u) => u.role === o.role);
  if (o.status && o.status !== 'all') rows = rows.filter((u) => u.status.toLowerCase() === o.status);
  return rows;
}
export async function getUser(id: string): Promise<Profile | null> {
  return safe(async () => { const { data } = await sb().from('profiles').select('*').eq('id', id).single(); return data; }, null);
}
export async function profileActivity(id: string) {
  return safe(async () => {
    const { data } = await sb().from('event_registrations').select('created_at,content:content(title)').eq('user_id', id).order('created_at', { ascending: false }).limit(5);
    return (data || []).map((r: any) => `Registered for ${r.content?.title} · ${new Date(r.created_at).toLocaleDateString()}`);
  }, [] as string[]);
}
export async function moderationItems(tab = 'all'): Promise<{ posts: Post[]; comments: Comment[] }> {
  const posts = (await listContentStaff({})).filter((p) => (tab === 'flagged' ? p.flagged : tab === 'comments' ? false : tab === 'all' ? true : p.type + 's' === tab || p.type === tab));
  let comments: Comment[] = [];
  if (tab === 'comments' || tab === 'all' || tab === 'flagged') comments = await safe(async () => {
    const { data } = await sb().from('content_comments').select('id,body,created_at,hidden,flagged,author:profiles(full_name,role),post:content(title)').order('created_at', { ascending: false }).limit(50);
    return (data || []).map((c: any) => ({ id: c.id, body: c.body, created_at: c.created_at, hidden: c.hidden, flagged: c.flagged, author: c.author?.full_name || '', role: roleName[c.author?.role] || '', post_title: c.post?.title }));
  }, []);
  return { posts, comments };
}
export async function auditLog(q = ''): Promise<AuditEntry[]> {
  let rows: AuditEntry[];
  rows = await safe(async () => {
    const { data } = await sb().from('audit_log').select('id,action,target,created_at,actor:profiles(full_name)').order('created_at', { ascending: false }).limit(200);
    return (data || []).map((a: any) => ({ id: a.id, when: new Date(a.created_at).toLocaleString('en-US', { month: 'short', day: '2-digit', hour: '2-digit', minute: '2-digit' }), actor: a.actor?.full_name || 'System', action: a.action, target: a.target || '' }));
  }, []);
  return q ? rows.filter((a) => (a.actor + a.action + a.target).toLowerCase().includes(q.toLowerCase())) : rows;
}
export async function permissions(): Promise<Record<string, Role[]>> {
  return safe(async () => {
    const { data } = await sb().from('role_permissions').select('*');
    if (!data?.length || !data.some((r: any) => M.FEATURES.includes(r.feature))) return M.DEFAULT_PERMS;
    const out: Record<string, Role[]> = {};
    data.forEach((r: any) => { if (r.allowed) (out[r.feature] ||= []).push(r.role); });
    return out;
  }, M.DEFAULT_PERMS);
}
export async function officerAssignments() {
  return safe(async () => {
    const { data } = await sb().from('officer_assignments').select('id,position,school_year,profile:profiles(id,full_name)').order('created_at');
    return (data || []).map((o: any) => ({ id: o.id, name: o.profile?.full_name || '', position: o.position, school_year: o.school_year }));
  }, []);
}

/* ───────────── analytics / counts ───────────── */
export async function analytics() {
  const empty = { totalMembers: 0, members: 0, nonMembers: 0, students: 0, registrations: 0, avgParticipation: 0, posts: 0, events: 0, comments: 0, messages: 0, activeUsers: 0, pending: 0, byYear: [0, 0, 0, 0], yearLabels: ['1st', '2nd', '3rd', '4th'], byMonth: [] as number[], monthLabels: [] as string[], partic: [] as number[], particLabels: [] as string[] };
  return safe(async () => {
    const c = async (q: any) => (await q).count || 0;
    const [members, all, regs, posts, events, pending, attended, comments, messages] = await Promise.all([
      c(sb().from('profiles').select('id', { count: 'exact', head: true }).eq('role', 'member')),
      c(sb().from('profiles').select('id', { count: 'exact', head: true })),
      c(sb().from('event_registrations').select('id', { count: 'exact', head: true })),
      c(sb().from('content').select('id', { count: 'exact', head: true }).neq('type', 'event')),
      c(sb().from('content').select('id', { count: 'exact', head: true }).eq('type', 'event')),
      c(sb().from('membership_applications').select('id', { count: 'exact', head: true }).eq('status', 'pending')),
      c(sb().from('event_registrations').select('id', { count: 'exact', head: true }).eq('status', 'attended')),
      c(sb().from('comments').select('id', { count: 'exact', head: true })),
      c(sb().from('messages').select('id', { count: 'exact', head: true })),
    ]);
    const { data: prof } = await sb().from('profiles').select('year_level').in('role', ['member', 'non_member']).limit(5000);
    const byYear = [0, 0, 0, 0]; (prof || []).forEach((r: any) => { const n = parseInt(String(r.year_level || '')[0] || '0', 10); if (n >= 1 && n <= 4) byYear[n - 1]++; });
    const { data: rg } = await sb().from('event_registrations').select('created_at,status,content:content(title,event_date)').order('created_at', { ascending: false }).limit(2000);
    const now = new Date(); const months: { l: string; k: string }[] = [];
    for (let i = 5; i >= 0; i--) { const d = new Date(now.getFullYear(), now.getMonth() - i, 1); months.push({ l: d.toLocaleString('en-US', { month: 'short' }), k: `${d.getFullYear()}-${d.getMonth()}` }); }
    const byMonth = months.map((m) => (rg || []).filter((r: any) => { const d = new Date(r.created_at); return `${d.getFullYear()}-${d.getMonth()}` === m.k; }).length);
    const ev: Record<string, number> = {}; (rg || []).forEach((r: any) => { if (r.status === 'attended' && r.content?.title) ev[r.content.title] = (ev[r.content.title] || 0) + 1; });
    const top = Object.values(ev).slice(0, 5);
    return { totalMembers: members, members, nonMembers: Math.max(all - members, 0), students: all, registrations: regs, avgParticipation: regs ? Math.round((attended / regs) * 100) : 0, posts, events, comments, messages, activeUsers: all, pending, byYear, yearLabels: ['1st', '2nd', '3rd', '4th'], byMonth, monthLabels: months.map((m) => m.l), partic: top, particLabels: top.map((_, i) => `E${i + 1}`) };
  }, empty);
}
export async function navCounts(profile: Profile) {
  const masterlist = profile.role === 'officer' ? await pendingCount() : undefined;
  const mail = profile.role === 'officer' || profile.role === 'faculty' ? (await mailFor(profile, 'inbox')).filter((m) => !m.read).length || undefined : undefined;
  return { masterlist: masterlist || undefined, mail };
}

/* ───────────── admin dashboard / faculty overview ───────────── */
export async function adminStats() {
  const labels = ['Oct', 'Nov', 'Dec', 'Jan', 'Feb', 'Mar'];
  const base = { total: 346, active: 338, deactivated: 8, content: 94, roles: { non_member: 214, member: 132, officer: 12, faculty: 5, admin: 2 } as Record<string, number>, perMonth: [24, 38, 31, 52, 47, 68], labels };
  return safe(async () => {
    const { data } = await sb().from('profiles').select('role,active,created_at').limit(5000);
    const rows = data || [];
    const { count } = await sb().from('content').select('id', { count: 'exact', head: true });
    const roles: Record<string, number> = { non_member: 0, member: 0, officer: 0, faculty: 0, admin: 0 };
    rows.forEach((r: any) => { roles[r.role] = (roles[r.role] || 0) + 1; });
    const now = new Date(); const ms: { l: string; k: string }[] = [];
    for (let i = 5; i >= 0; i--) { const d = new Date(now.getFullYear(), now.getMonth() - i, 1); ms.push({ l: d.toLocaleString('en-US', { month: 'short' }), k: `${d.getFullYear()}-${d.getMonth()}` }); }
    const perMonth = ms.map((m) => rows.filter((r: any) => { const d = new Date(r.created_at); return `${d.getFullYear()}-${d.getMonth()}` === m.k; }).length);
    const active = rows.filter((r: any) => r.active).length;
    return { total: rows.length, active, deactivated: rows.length - active, content: count || 0, roles, perMonth, labels: ms.map((m) => m.l) };
  }, base);
}
export interface OrgRow { id: string; title: string; type: 'Event' | 'Post' | 'Announcement' | 'Member Activity'; owner: string; date: string; status: 'Published' | 'Draft' | 'Recorded' }
export async function orgActivities(): Promise<OrgRow[]> {
  const [posts, acts] = await Promise.all([listContentStaff({}), listActivities('')]);
  const cap = (s: string) => (s === 'event' ? 'Event' : s === 'announcement' ? 'Announcement' : 'Post') as OrgRow['type'];
  const a: OrgRow[] = posts.map((p) => ({ id: p.id, title: p.title, type: cap(p.type), owner: p.author?.name || '—', date: (p.event_date || p.published_at || p.created_at || '').slice(0, 10), status: p.status === 'published' ? 'Published' : 'Draft' }));
  const b: OrgRow[] = acts.map((x) => ({ id: x.id, title: x.activity, type: 'Member Activity', owner: x.member, date: x.date, status: 'Recorded' }));
  return [...a, ...b].sort((x, y) => (y.date || '').localeCompare(x.date || ''));
}
