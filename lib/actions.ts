'use server';

import { createClient } from '@supabase/supabase-js';
import { redirect } from 'next/navigation';
import { revalidatePath } from 'next/cache';
import * as XLSX from 'xlsx';
import { SUPABASE_URL } from './env';
import { getProfile } from './session';
import { supabaseServer } from './supabase/server';
import { roleName } from './utils';

const s = (f: FormData, k: string) => String(f.get(k) ?? '').trim();
const done = (path: string, msg: string): never => {
  revalidatePath('/app', 'layout');
  redirect(`${path}${path.includes('?') ? '&' : '?'}ok=${encodeURIComponent(msg)}`);
};
const fail = (path: string, msg: string): never => redirect(`${path}${path.includes('?') ? '&' : '?'}error=${encodeURIComponent(msg)}`);
const sb = () => supabaseServer() as any;

async function audit(action: string, target: string) {
  try { const p = await getProfile(); if (p) await sb().from('audit_log').insert({ actor_id: p.id, action, target }); } catch { /* non-fatal */ }
}
const siteUrl = () => process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000';

/* ═════════ Auth ═════════ */
export async function loginAction(f: FormData) {
  const identifier = s(f, 'identifier'), password = s(f, 'password'), next = s(f, 'next');
  const c = sb();
  let email = identifier;
  if (!identifier.includes('@')) {
    const { data } = await c.rpc('email_for_login', { identifier });
    email = data || '';
  }
  const { error } = await c.auth.signInWithPassword({ email, password });
  if (error) return fail('/login', 'Invalid email/student number or password.');
  const p = await getProfile();
  if (p && !p.active) { await c.auth.signOut(); return fail('/login', 'This account has been deactivated.'); }
  redirect(next && next.startsWith('/app') ? next : p?.role === 'admin' ? '/app/admin' : '/app/home');
}

export async function logoutAction() {
  await sb().auth.signOut();
  redirect('/');
}

export async function registerAction(f: FormData) {
  const email = s(f, 'email'), password = s(f, 'password');
  const isFaculty = s(f, 'account_type') === 'faculty';
  const position = s(f, 'position');
  if (password.length < 8) return fail('/register', 'Password must be at least 8 characters.');
  if (password !== s(f, 'confirm')) return fail('/register', 'Passwords do not match.');
  if (f.get('terms') !== 'on') return fail('/register', 'Please accept the terms and data privacy notice.');
  const { data, error } = await sb().auth.signUp({
    email, password,
    options: {
      emailRedirectTo: `${siteUrl()}/auth/callback?next=/app/home`,
      data: {
        account_type: isFaculty ? 'faculty' : 'student',
        first_name: s(f, 'first_name'),
        last_name: s(f, 'last_name'),
        student_number: s(f, 'student_number'),
        program: s(f, 'program'),
        year_level: isFaculty ? null : s(f, 'year_level'),
        contact: s(f, 'contact'),
        officer_position: isFaculty ? position : null,
        membership_claim: !isFaculty && s(f, 'membership') === 'member' ? 'member' : 'non_member',
      },
    },
  });
  if (error) return fail('/register', error.message);
  if (isFaculty && data?.user?.id) {
    const admin = adminClient();
    if (admin) {
      await admin
        .from('profiles')
        .update({ role: 'faculty', officer_position: position || null })
        .eq('id', data.user.id);
    }
  }
  if (data?.session) redirect('/app/home');
  if (data?.user?.id) {
    const admin = adminClient();
    if (admin) {
      await admin.auth.admin.updateUserById(data.user.id, { email_confirm: true });
    }
    const { data: signInData } = await sb().auth.signInWithPassword({ email, password });
    if (signInData?.session) redirect('/app/home');
  }
  redirect('/login?ok=' + encodeURIComponent('Account created! Please log in.'));
}

export async function forgotPasswordAction(f: FormData) {
  const email = s(f, 'email');
  await sb().auth.resetPasswordForEmail(email, { redirectTo: `${siteUrl()}/auth/callback?next=/reset-password` });
  redirect('/check-email?mode=reset&email=' + encodeURIComponent(email));
}

export async function resendEmailAction(f: FormData) {
  const email = s(f, 'email');
  if (email) await sb().auth.resend({ type: 'signup', email });
  redirect('/check-email?email=' + encodeURIComponent(email) + '&sent=1');
}

export async function updatePasswordAction(f: FormData) {
  const pw = s(f, 'password');
  if (pw.length < 8 || !/\d/.test(pw) || !/[^A-Za-z0-9]/.test(pw)) return fail('/reset-password', 'Use at least 8 characters with a number and a symbol.');
  if (pw !== s(f, 'confirm')) return fail('/reset-password', 'Passwords do not match.');
  const { error } = await sb().auth.updateUser({ password: pw }); if (error) return fail('/reset-password', error.message);
  redirect('/login?ok=' + encodeURIComponent('Password updated. Please log in.'));
}

export async function changePasswordAction(f: FormData) {
  const pw = s(f, 'new_password');
  if (!pw) return done('/app/profile/edit', 'Profile saved');
  if (pw.length < 8) return fail('/app/profile/edit', 'New password must be at least 8 characters.');
  const { error } = await sb().auth.updateUser({ password: pw }); if (error) return fail('/app/profile/edit', error.message);
  return done('/app/profile/edit', 'Password changed');
}

/* ═════════ Feed: likes, comments, events ═════════ */
export async function toggleLike(postId: string, liked: boolean) {
  const p = await getProfile(); if (!p) return;
  if (liked) await sb().from('content_likes').insert({ content_id: postId, user_id: p.id });
  else await sb().from('content_likes').delete().eq('content_id', postId).eq('user_id', p.id);
}

export async function addComment(f: FormData) {
  const id = s(f, 'post_id'), body = s(f, 'body'), back = s(f, 'back') || `/app/posts/${id}`;
  if (!body) return redirect(back);
  const p = await getProfile(); if (p) await sb().from('content_comments').insert({ content_id: id, user_id: p.id, body });
  done(back, 'Comment posted');
}

export async function toggleRegistration(f: FormData) {
  const id = s(f, 'post_id'), mode = s(f, 'mode'), back = s(f, 'back') || `/app/events/${id}`;
  const p = await getProfile(); if (!p) return redirect('/login');
  const c = sb();
  if (mode === 'cancel') await c.from('event_registrations').update({ status: 'cancelled' }).eq('content_id', id).eq('user_id', p.id);
  else {
    const { error } = await c.from('event_registrations').upsert({ content_id: id, user_id: p.id, status: 'registered' }, { onConflict: 'content_id,user_id' });
    if (error) return fail(back, 'Could not register: ' + error.message);
    await c.from('notifications').insert({ user_id: p.id, kind: 'event', title: 'Registration confirmed', body: 'You are registered for the event.', link: '/app/registrations' });
  }

  done(back, mode === 'cancel' ? 'Registration cancelled' : 'You are registered');
}

export async function setRegistrationOpen(f: FormData) {
  const id = s(f, 'id'), open = s(f, 'open') === '1', back = s(f, 'back') || '/app/content';
  await sb().from('content').update({ registration_open: open }).eq('id', id);
  done(back, open ? 'Registration reopened' : 'Registration closed');
}
export async function markAttendance(f: FormData) {
  const id = s(f, 'reg_id'), status = s(f, 'status'), back = s(f, 'back');
  await sb().from('event_registrations').update({ status }).eq('id', id);
  done(back, 'Attendance updated');
}

/* ═════════ Membership ═════════ */
export async function applyMembership(f: FormData) {
  const p = await getProfile(); if (!p) return redirect('/login');
  const c = sb();
  const { data: existing } = await c.from('membership_applications').select('id').eq('user_id', p.id).eq('status', 'pending').limit(1);
  if (existing?.length) redirect('/app/membership/status?state=pending');
  const sn = s(f, 'student_number');
  const { data: m } = await c.from('masterlist_records').select('id').eq('kind', 'member').eq('student_number', sn).limit(1);
  const { error } = await c.from('membership_applications').insert({ user_id: p.id, student_number: sn, program: s(f, 'program'), year_level: s(f, 'year_level'), in_masterlist: !!m?.length, note: s(f, 'note') });
  if (error) return fail('/app/membership', error.message);

  done('/app/membership/status?state=pending', 'Application submitted');
}
export async function cancelApplication(f: FormData) {
  await sb().from('membership_applications').update({ status: 'cancelled' }).eq('id', s(f, 'id'));
  done('/app/membership', 'Application cancelled');
}
export async function reviewApplication(f: FormData) {
  const id = s(f, 'id'), decision = s(f, 'decision') as 'approved' | 'rejected', userId = s(f, 'user_id'), back = s(f, 'back') || '/app/officer/applications';
  const p = await getProfile(); const c = sb();
  if (decision === 'approved') {
    const { data: appRow } = await c.from('membership_applications').select('in_masterlist').eq('id', id).single();
    if (appRow && !appRow.in_masterlist) return fail(back, 'Cannot approve without a matching masterlist record.');
  }
  await c.from('membership_applications').update({ status: decision, note: s(f, 'remarks') || null, reviewed_by: p?.id, reviewed_at: new Date().toISOString() }).eq('id', id);
  if (decision === 'approved') await c.from('profiles').update({ role: 'member' }).eq('id', userId).eq('role', 'non_member');
  await c.from('notifications').insert({ user_id: userId, kind: 'membership', title: decision === 'approved' ? 'Membership approved' : 'Membership not approved', body: decision === 'approved' ? 'Welcome to ICpEP.SE – member-only content is now unlocked.' : 'You may re-apply after checking your details.', link: '/app/membership/status' });
  await audit(decision === 'approved' ? 'Approved membership' : 'Rejected membership', userId);

  done(back, decision === 'approved' ? 'Application approved' : 'Application rejected');
}

/* ═════════ Profile ═════════ */
export async function updateProfile(f: FormData) {
  const p = await getProfile(); if (!p) return redirect('/login');
  const c = sb();
  const patch: Record<string, any> = { first_name: s(f, 'display_name').split(' ')[0] || p.first_name, last_name: s(f, 'display_name').split(' ').slice(1).join(' ') || p.last_name, program: s(f, 'program'), year_level: s(f, 'year_level'), contact: s(f, 'contact'), bio: s(f, 'bio') };
  const file = f.get('avatar') as File | null;
  if (file && file.size > 0) {
    const path = `${p.id}/avatar-${Date.now()}`;
    const { error } = await c.storage.from('avatars').upload(path, file, { upsert: true, contentType: file.type });
    if (!error) patch.avatar_url = c.storage.from('avatars').getPublicUrl(path).data.publicUrl;
  }
  const banner = f.get('banner') as File | null;
  if (banner && banner.size > 0) {
    const path = `${p.id}/banner-${Date.now()}`;
    const { error } = await c.storage.from('avatars').upload(path, banner, { upsert: true, contentType: banner.type });
    if (!error) patch.banner_url = c.storage.from('avatars').getPublicUrl(path).data.publicUrl;
  }
  if (s(f, 'remove_avatar') === '1') patch.avatar_url = null;
  await c.from('profiles').update(patch).eq('id', p.id);

  const pw = s(f, 'new_password');
  if (pw) { const { error } = await sb().auth.updateUser({ password: pw }); if (error) return fail('/app/profile/edit', error.message); }
  done('/app/profile', 'Profile saved');
}

/* ═════════ Messages & notifications ═════════ */
export async function sendMessage(f: FormData) {
  const p = await getProfile(); if (!p) return redirect('/login');
  const to = s(f, 'to'), body = s(f, 'body'), back = s(f, 'back') || '/app/messages';
  if (!to || !body) return fail(back, 'Choose a recipient and write a message.');
  const { error } = await sb().from('messages').insert({ sender_id: p.id, recipient_id: to, subject: s(f, 'subject'), body }); if (error) return fail(back, error.message);
  done(back, 'Message sent');
}
export async function deleteMessage(f: FormData) {
  await sb().from('messages').delete().eq('id', s(f, 'id'));
  done('/app/messages', 'Message deleted');
}
export async function markMessageRead(f: FormData) {
  await sb().from('messages').update({ read: true }).eq('id', s(f, 'id'));
  revalidatePath('/app', 'layout');
}
export async function markAllNotificationsRead() {
  const p = await getProfile();
  if (p) await sb().from('notifications').update({ read: true }).eq('user_id', p.id);
  revalidatePath('/app', 'layout');
}
export async function markNotificationRead(f: FormData) {
  const ids = s(f, 'id').split(',').map((x) => x.trim()).filter(Boolean);
  if (ids.length) await sb().from('notifications').update({ read: true }).in('id', ids);
  const link = s(f, 'link');
  revalidatePath('/app', 'layout');
  if (link) redirect(link);
}

/* ═════════ Content management ═════════ */
async function notifyAnnouncement(c: ReturnType<typeof sb>, actor: { id: string; role: string; full_name: string }, contentId: string, title: string) {
  if (!['officer', 'faculty'].includes(actor.role)) return;
  const { data: users } = await c.from('profiles').select('id').eq('active', true).neq('role', 'admin').neq('id', actor.id);
  if (!users?.length) return;
  const rows = users.map((u: { id: string }) => ({
    user_id: u.id,
    kind: 'announcement',
    title: `New announcement from ${actor.full_name}`,
    body: title,
    link: `/app/posts/${contentId}`,
  }));
  for (let i = 0; i < rows.length; i += 500) {
    await c.from('notifications').insert(rows.slice(i, i + 500));
  }
}

export async function saveContent(f: FormData) {
  const p = await getProfile(); if (!p) return redirect('/login');
  const id = s(f, 'id'), type = s(f, 'type') || 'post', status = s(f, 'intent') || 'draft';
  const row: Record<string, any> = {
    type, title: s(f, 'title'), summary: s(f, 'summary'), body: s(f, 'body'), visibility: s(f, 'visibility') || 'public', status,
    event_date: type === 'event' ? s(f, 'event_date') || null : null, start_time: type === 'event' ? s(f, 'start_time') : null, end_time: type === 'event' ? s(f, 'end_time') : null,
    venue: type === 'event' ? s(f, 'venue') : null, capacity: type === 'event' && s(f, 'capacity') ? Number(s(f, 'capacity')) : null,
    registration_open: f.get('registration_open') === 'on',
  };
  if (!row.title) return fail(id ? `/app/content/${id}/edit` : '/app/content/new', 'A title is required.');
  if (status === 'published') row.published_at = new Date().toISOString();
  let media: { url: string; edits?: any }[] = [];
  try { media = JSON.parse(s(f, 'media') || '[]'); } catch { /* ignore */ }
  row.cover_url = media[0]?.url || null;
  const c = sb();
  let wasPublished = false;
  if (id) {
    const { data: prev } = await c.from('content').select('status').eq('id', id).single();
    wasPublished = prev?.status === 'published';
  }
  let cid = id;
  if (id) await c.from('content').update(row).eq('id', id);
  else { const { data } = await c.from('content').insert({ ...row, author_id: p.id }).select('id').single(); cid = data?.id; }
  if (cid) {
    await c.from('content_media').delete().eq('content_id', cid);
    if (media.length) await c.from('content_media').insert(media.map((m, i) => ({ content_id: cid, url: m.url, position: i, edits: m.edits || {} })));
    if (type === 'announcement' && status === 'published' && !wasPublished) {
      await notifyAnnouncement(c, p, cid, row.title);
    }
  }
  await audit(status === 'published' ? 'Published ' + type : 'Saved ' + type, row.title);

  done('/app/content', status === 'published' ? 'Published' : 'Draft saved');
}
export async function setContentStatus(f: FormData) {
  const id = s(f, 'id'), status = s(f, 'status'), back = s(f, 'back') || '/app/content';
  const c = sb();
  const [{ data: prev }, p] = await Promise.all([
    c.from('content').select('type, title, status').eq('id', id).single(),
    getProfile(),
  ]);
  await c.from('content').update({ status, ...(status === 'published' ? { published_at: new Date().toISOString() } : {}) }).eq('id', id);
  if (p && prev && prev.type === 'announcement' && status === 'published' && prev.status !== 'published') {
    await notifyAnnouncement(c, p, id, prev.title);
  }
  await audit('Set content ' + status, id);
  done(back, 'Content ' + status);
}
export async function deleteContent(f: FormData) {
  const back = s(f, 'back') || '/app/content';
  await sb().from('content').delete().eq('id', s(f, 'id')); await audit('Deleted content', s(f, 'id'));
  done(back, 'Content deleted');
}
export async function flagContent(f: FormData) {
  await sb().from('content').update({ flagged: s(f, 'flag') === '1' }).eq('id', s(f, 'id'));
  done('/app/admin/moderation', 'Updated');
}
export async function hideComment(f: FormData) {
  await sb().from('content_comments').update({ hidden: s(f, 'hide') === '1' }).eq('id', s(f, 'id'));
  done('/app/admin/moderation?tab=comments', 'Comment updated');
}

/* ═════════ Masterlists, activities, officers ═════════ */
export async function uploadMasterlist(f: FormData) {
  const kind = s(f, 'kind') === 'student' ? 'student' : 'member';
  const back = kind === 'student' ? '/app/faculty/masterlist' : '/app/officer/masterlist';
  const file = f.get('file') as File | null;
  if (!file || file.size === 0) return fail(back, 'Choose a .csv or .xlsx file first.');
  let rows: any[] = [];
  try {
    const wb = XLSX.read(Buffer.from(await file.arrayBuffer()), { type: 'buffer' });
    rows = XLSX.utils.sheet_to_json(wb.Sheets[wb.SheetNames[0]], { defval: '' });
  } catch { return fail(back, 'Could not read that file.'); }
  const pick = (r: any, keys: string[]) => { const k = Object.keys(r).find((x) => keys.includes(x.toLowerCase().replace(/[^a-z]/g, ''))); return k ? String(r[k]).trim() : ''; };
  const recs = rows.map((r) => ({ student_number: pick(r, ['studentnumber', 'studentno', 'idnumber', 'id', 'studentid']), full_name: pick(r, ['fullname', 'name', 'studentname']) || `${pick(r, ['firstname'])} ${pick(r, ['lastname'])}`.trim(), program: pick(r, ['program', 'course']), year_level: pick(r, ['yearlevel', 'year']) })).filter((r) => r.student_number);
  if (!recs.length) return fail(back, 'No rows with a "Student Number" column were found.');
  const p = await getProfile(); const c = sb();
  const { data: up, error } = await c.from('masterlist_uploads').insert({ kind, file_name: file.name, record_count: recs.length, uploaded_by: p?.id }).select('id').single();
  if (error) return fail(back, error.message);
  for (let i = 0; i < recs.length; i += 500) await c.from('masterlist_records').upsert(recs.slice(i, i + 500).map((r) => ({ ...r, kind, upload_id: up.id })), { onConflict: 'kind,student_number' });
  if (kind === 'member') { // refresh the "in masterlist" flag of pending applications
    const nums = recs.map((r) => r.student_number);
    await c.from('membership_applications').update({ in_masterlist: true }).in('student_number', nums.slice(0, 1000)).eq('status', 'pending');
  }
  await audit('Uploaded masterlist', file.name);

  done(back, `${recs.length} records saved`);
}
export async function recordActivity(f: FormData) {
  const back = s(f, 'back') || '/app/officer/activities';
  const p = await getProfile(); const id = s(f, 'id');
  const row = { activity: s(f, 'activity'), participation: s(f, 'participation') || 'Attended', notes: s(f, 'notes') || null };
  const { error } = id
    ? await sb().from('member_activities').update(row).eq('id', id)
    : await sb().from('member_activities').insert({ member_id: s(f, 'member'), ...row, activity_date: s(f, 'date') || undefined, recorded_by: p?.id });
  if (error) return fail(back, error.message);

  done(back, 'Activity saved');
}
export async function assignOfficer(f: FormData) {
  const profileId = s(f, 'profile_id'), position = s(f, 'position'), sy = s(f, 'school_year') || '2025–2026';
  if (profileId) {
    const c = sb();
    await c.from('officer_assignments').insert({ profile_id: profileId, position, school_year: sy });
    await c.from('profiles').update({ role: 'officer', officer_position: position }).eq('id', profileId);
    await audit('Assigned officer', `${profileId} → ${position}`);
  }
  done('/app/faculty/officers', 'Officer assigned');
}
export async function removeOfficer(f: FormData) {
  const c = sb();
  const { data } = await c.from('officer_assignments').select('profile_id').eq('id', s(f, 'id')).single();
  await c.from('officer_assignments').delete().eq('id', s(f, 'id'));
  if (data?.profile_id) await c.from('profiles').update({ role: 'member', officer_position: null }).eq('id', data.profile_id).eq('role', 'officer');
  await audit('Removed officer', s(f, 'id'));

  done('/app/faculty/officers', 'Officer removed');
}

/* ═════════ Mail (Officer ↔ Faculty) ═════════ */
export async function sendMail(f: FormData) {
  const p = await getProfile(); if (!p) return redirect('/login');
  const draft = s(f, 'intent') === 'draft';
  const { error } = await sb().from('mails').insert({ sender_id: p.id, recipient_id: s(f, 'to') || null, subject: s(f, 'subject') || '(no subject)', body: s(f, 'body'), label: s(f, 'label') || null, is_draft: draft });
  if (error) return fail('/app/mail', error.message);

  done(draft ? '/app/mail?folder=drafts' : '/app/mail?folder=sent', draft ? 'Draft saved' : 'Mail sent');
}
export async function mailFlag(f: FormData) {
  const p = await getProfile(); const id = s(f, 'id'), back = s(f, 'back') || '/app/mail';
  if (p) {
    const patch: any = { mail_id: id, user_id: p.id };
    if (f.get('starred') !== null) patch.starred = s(f, 'starred') === '1';
    if (f.get('folder')) patch.folder = s(f, 'folder');
    if (f.get('read') !== null) patch.read = s(f, 'read') === '1';
    await sb().from('mail_flags').upsert(patch, { onConflict: 'mail_id,user_id' });
  }
  done(back, 'Mail updated');
}

/* ═════════ Administration ═════════ */
function adminClient() {
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!key) return null;
  return createClient(SUPABASE_URL, key, { auth: { persistSession: false } });
}
export async function saveUser(f: FormData) {
  const id = s(f, 'id'), back = '/app/admin/users';
  const patch: Record<string, any> = { first_name: s(f, 'first_name'), last_name: s(f, 'last_name'), student_number: s(f, 'student_number') || null, program: s(f, 'program'), year_level: s(f, 'year_level'), role: s(f, 'role'), active: s(f, 'status') !== 'Deactivated', officer_position: s(f, 'officer_position') || null, must_reset_password: s(f, 'must_reset') === '1' };
  const c = sb();
  if (id) { const { error } = await c.from('profiles').update(patch).eq('id', id); if (error) return fail(`/app/admin/users/${id}`, error.message); await audit('Updated user', s(f, 'email') || id); }
  else {
    const admin = adminClient();
    if (!admin) return fail('/app/admin/users/new', 'SUPABASE_SERVICE_ROLE_KEY is required to create users.');
    const { data, error } = await admin.auth.admin.createUser({ email: s(f, 'email'), password: s(f, 'password') || Math.random().toString(36).slice(2) + 'A1!', email_confirm: true, user_metadata: { first_name: patch.first_name, last_name: patch.last_name, student_number: patch.student_number, program: patch.program, year_level: patch.year_level } });
    if (error) return fail('/app/admin/users/new', error.message);
    await admin.from('profiles').update({ role: patch.role, active: patch.active, officer_position: patch.officer_position, must_reset_password: patch.must_reset_password }).eq('id', data.user.id);
    await audit('Created user', s(f, 'email'));
  }

  done(back, id ? 'User updated' : 'User created');
}
export async function setUserActive(f: FormData) {
  await sb().from('profiles').update({ active: s(f, 'active') === '1' }).eq('id', s(f, 'id')); await audit(s(f, 'active') === '1' ? 'Activated account' : 'Deactivated account', s(f, 'id'));
  done(s(f, 'back') || '/app/admin/users', 'Account updated');
}
export async function resetUserPassword(f: FormData) {
  const email = s(f, 'email'), back = s(f, 'back') || '/app/admin/users';
  if (email) {
    const { error } = await sb().auth.resetPasswordForEmail(email, { redirectTo: `${siteUrl()}/auth/callback?next=/reset-password` });
    if (error) return fail(back, error.message);
    await audit('Sent password reset', email);
  }
  done(back, 'Password reset email sent');
}
export async function adminUpdateProfile(f: FormData) {
  const id = s(f, 'id'), back = s(f, 'back') || '/app/admin/profiles';
  if (id) {
    const c = sb();
    const name = s(f, 'full_name');
    const patch: Record<string, any> = { first_name: name.split(' ')[0], last_name: name.split(' ').slice(1).join(' '), program: s(f, 'program'), year_level: s(f, 'year_level'), contact: s(f, 'contact') };
    const file = f.get('avatar') as File | null;
    if (file && file.size > 0) {
      const path = `${id}/avatar-${Date.now()}`;
      const { error } = await c.storage.from('avatars').upload(path, file, { upsert: true, contentType: file.type });
      if (!error) patch.avatar_url = c.storage.from('avatars').getPublicUrl(path).data.publicUrl;
    }
    const { error } = await c.from('profiles').update(patch).eq('id', id);
    if (error) return fail(back, error.message);
    await audit('Edited profile', id);
  }
  done(back, 'Profile saved');
}
export async function deleteComment(f: FormData) {
  await sb().from('content_comments').delete().eq('id', s(f, 'id')); await audit('Removed comment', s(f, 'id'));
  done(s(f, 'back') || '/app/admin/moderation', 'Comment removed');
}
export async function savePermissions(f: FormData) {
  const rows: any[] = [];
  for (const [k] of f.entries()) { if (k.startsWith('perm::')) { const [, feature, role] = k.split('::'); rows.push({ feature, role, allowed: true }); } }
  const c = sb();
  await c.from('role_permissions').delete().neq('feature', '');
  if (rows.length) await c.from('role_permissions').insert(rows);
  await audit('Updated permissions', 'Roles & Access Permissions');

  done('/app/admin/roles', 'Permissions saved');
}
export async function saveSettings(f: FormData) {
  const section = s(f, 'section') || 'organization';
  const value: Record<string, any> = {};
  for (const [k, v] of f.entries()) { if (k === 'section' || k.startsWith('$') || typeof v !== 'string') continue; value[k] = v === 'on' ? true : v; }
  const logo = f.get('logo') as File | null;
  if (logo && logo.size > 0) { const path = `site/logo-${Date.now()}`; const { error } = await sb().storage.from('avatars').upload(path, logo, { upsert: true, contentType: logo.type }); if (!error) value.logo_url = sb().storage.from('avatars').getPublicUrl(path).data.publicUrl; }
  // unchecked boxes are not submitted → mark known toggles false
  const toggles: Record<string, string[]> = { landing: ['show_stats'], access: ['open_registration', 'require_email_verification', 'member_only_events', 'allow_mail', 'maintenance'], notifications: ['likes', 'events', 'messages', 'membership'] };
  (toggles[section] || []).forEach((k) => { if (!(k in value)) value[k] = false; });
  const { data: old } = await sb().from('site_settings').select('value').eq('key', section).maybeSingle(); await sb().from('site_settings').upsert({ key: section, value: { ...(old?.value || {}), ...value } }); await audit('Updated settings', section);
  done(`/app/admin/settings?tab=${section}`, 'Settings saved');
}

/* ═════════ Feed pagination (endless scroll) ═════════ */
export async function loadMorePosts(offset: number, type: string, scope: string) {
  const { listPosts } = await import('./data');
  const p = await getProfile();
  const all = await listPosts(p, { type: type === 'all' ? undefined : type, scope });
  return all.slice(offset, offset + 5);
}

/* ═════════ Inline comments (feed) ═════════ */
export async function loadComments(postId: string) {
  const { getComments } = await import('./data');
  return getComments(postId);
}
export async function commentInline(postId: string, body: string) {
  const p = await getProfile();
  if (!p || !body.trim()) return null;
  await sb().from('content_comments').insert({ content_id: postId, user_id: p.id, body: body.trim() });
  return { id: 'tmp-' + Date.now(), author: p.full_name, role: roleName[p.role], body: body.trim(), created_at: new Date().toISOString() };
}
