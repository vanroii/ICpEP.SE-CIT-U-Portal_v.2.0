-- ICpEP.SE CIT-U Portal v2.0 – database schema
-- Run this whole file once in Supabase > SQL Editor (or `supabase db push`).

create extension if not exists pgcrypto;

-- ───────────────────────── Enums ─────────────────────────
do $$ begin
  create type user_role as enum ('non_member','member','officer','faculty','admin');
exception when duplicate_object then null; end $$;
do $$ begin
  create type content_type as enum ('event','news','post','announcement');
exception when duplicate_object then null; end $$;
do $$ begin
  create type content_visibility as enum ('public','registered','members');
exception when duplicate_object then null; end $$;
do $$ begin
  create type content_status as enum ('draft','scheduled','published','archived');
exception when duplicate_object then null; end $$;
do $$ begin
  create type application_status as enum ('pending','approved','rejected','cancelled');
exception when duplicate_object then null; end $$;
do $$ begin
  create type registration_status as enum ('registered','attended','absent','cancelled');
exception when duplicate_object then null; end $$;
do $$ begin
  create type masterlist_kind as enum ('member','student');
exception when duplicate_object then null; end $$;

-- ───────────────────────── Profiles ─────────────────────────
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  first_name text not null default '',
  last_name text not null default '',
  full_name text generated always as (trim(coalesce(first_name,'') || ' ' || coalesce(last_name,''))) stored,
  email text unique,
  student_number text unique,
  program text default 'BS Computer Engineering',
  year_level text,
  contact text,
  bio text,
  avatar_url text,
  banner_url text,
  role user_role not null default 'non_member',
  officer_position text,
  active boolean not null default true,
  created_at timestamptz not null default now(),
  last_seen timestamptz
);
create index if not exists profiles_role_idx on public.profiles(role);

-- helper: role of the current user (security definer avoids RLS recursion)
create or replace function public.auth_role() returns user_role
language sql stable security definer set search_path = public as $$
  select role from public.profiles where id = auth.uid()
$$;
create or replace function public.is_staff() returns boolean
language sql stable security definer set search_path = public as $$
  select coalesce(public.auth_role() in ('officer','faculty','admin'), false)
$$;
create or replace function public.is_admin() returns boolean
language sql stable security definer set search_path = public as $$
  select coalesce(public.auth_role() = 'admin', false)
$$;

-- ───────────────────────── Masterlists ─────────────────────────
create table if not exists public.masterlist_uploads (
  id uuid primary key default gen_random_uuid(),
  kind masterlist_kind not null,
  file_name text not null,
  record_count int not null default 0,
  uploaded_by uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default now()
);
create table if not exists public.masterlist_records (
  id uuid primary key default gen_random_uuid(),
  upload_id uuid references public.masterlist_uploads(id) on delete cascade,
  kind masterlist_kind not null,
  student_number text not null,
  full_name text,
  program text,
  year_level text,
  unique (kind, student_number)
);

-- ───────────────────────── Membership ─────────────────────────
create table if not exists public.membership_applications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  student_number text,
  program text,
  year_level text,
  status application_status not null default 'pending',
  in_masterlist boolean not null default false,
  note text,
  reviewed_by uuid references public.profiles(id) on delete set null,
  reviewed_at timestamptz,
  created_at timestamptz not null default now()
);
create index if not exists applications_status_idx on public.membership_applications(status);

-- ───────────────────────── Content ─────────────────────────
create table if not exists public.content (
  id uuid primary key default gen_random_uuid(),
  type content_type not null default 'post',
  title text not null,
  summary text,
  body text,
  cover_url text,
  visibility content_visibility not null default 'public',
  status content_status not null default 'draft',
  author_id uuid references public.profiles(id) on delete set null,
  event_date date,
  start_time text,
  end_time text,
  venue text,
  capacity int,
  registration_open boolean not null default true,
  flagged boolean not null default false,
  created_at timestamptz not null default now(),
  published_at timestamptz
);
create index if not exists content_type_idx on public.content(type, status);
create index if not exists content_published_idx on public.content(published_at desc);

create table if not exists public.content_media (
  id uuid primary key default gen_random_uuid(),
  content_id uuid not null references public.content(id) on delete cascade,
  url text not null,
  position int not null default 0,
  edits jsonb not null default '{}'::jsonb   -- { ratio, rotate, flipH, flipV, zoom, crop }
);
create table if not exists public.content_likes (
  content_id uuid not null references public.content(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (content_id, user_id)
);
create table if not exists public.content_comments (
  id uuid primary key default gen_random_uuid(),
  content_id uuid not null references public.content(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  body text not null,
  hidden boolean not null default false,
  created_at timestamptz not null default now()
);
create table if not exists public.event_registrations (
  id uuid primary key default gen_random_uuid(),
  content_id uuid not null references public.content(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  status registration_status not null default 'registered',
  created_at timestamptz not null default now(),
  unique (content_id, user_id)
);
create table if not exists public.member_activities (
  id uuid primary key default gen_random_uuid(),
  member_id uuid not null references public.profiles(id) on delete cascade,
  event_id uuid references public.content(id) on delete set null,
  activity text not null,
  activity_date date not null default current_date,
  participation text not null default 'Participant',
  notes text,
  recorded_by uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default now()
);
alter table public.member_activities add column if not exists notes text;
alter table public.profiles add column if not exists must_reset_password boolean not null default false;
alter table public.content_comments add column if not exists flagged boolean not null default false;

-- ───────────────────────── Messages / Mail / Notifications ─────────────────────────
create table if not exists public.messages (
  id uuid primary key default gen_random_uuid(),
  sender_id uuid not null references public.profiles(id) on delete cascade,
  recipient_id uuid not null references public.profiles(id) on delete cascade,
  subject text,
  body text not null,
  read boolean not null default false,
  created_at timestamptz not null default now()
);
create index if not exists messages_recipient_idx on public.messages(recipient_id, created_at desc);

create table if not exists public.mails (          -- Officer <-> Faculty / Adviser mail
  id uuid primary key default gen_random_uuid(),
  thread_id uuid,
  sender_id uuid not null references public.profiles(id) on delete cascade,
  recipient_id uuid references public.profiles(id) on delete cascade,
  subject text not null default '(no subject)',
  body text not null default '',
  label text,                                      -- Approvals | Reports | Org Activities | Announcements
  attachments jsonb not null default '[]'::jsonb,
  is_draft boolean not null default false,
  created_at timestamptz not null default now()
);
create table if not exists public.mail_flags (
  mail_id uuid not null references public.mails(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  starred boolean not null default false,
  read boolean not null default false,
  folder text not null default 'inbox',            -- inbox | archive | trash
  primary key (mail_id, user_id)
);
create table if not exists public.notifications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  kind text not null default 'general',            -- like | event | message | membership | general
  title text not null,
  body text,
  link text,
  read boolean not null default false,
  created_at timestamptz not null default now()
);
create index if not exists notifications_user_idx on public.notifications(user_id, created_at desc);

-- ───────────────────────── Admin / Org ─────────────────────────
create table if not exists public.officer_assignments (
  id uuid primary key default gen_random_uuid(),
  profile_id uuid not null references public.profiles(id) on delete cascade,
  position text not null,
  school_year text not null default '2025–2026',
  created_at timestamptz not null default now()
);
create table if not exists public.role_permissions (
  feature text not null,
  role user_role not null,
  allowed boolean not null default false,
  primary key (feature, role)
);
create table if not exists public.site_settings (
  key text primary key,
  value jsonb not null default '{}'::jsonb
);
create table if not exists public.audit_log (
  id uuid primary key default gen_random_uuid(),
  actor_id uuid references public.profiles(id) on delete set null,
  action text not null,
  target text,
  details jsonb,
  created_at timestamptz not null default now()
);

-- ───────────────────────── Triggers ─────────────────────────
-- 1) create a profile row whenever an auth user signs up
create or replace function public.handle_new_user() returns trigger
language plpgsql security definer set search_path = public as $$
declare
  claim text := coalesce(new.raw_user_meta_data->>'membership_claim','non_member');
  sn text := nullif(new.raw_user_meta_data->>'student_number','');
  match boolean := false;
begin
  insert into public.profiles(id, first_name, last_name, email, student_number, program, year_level, contact)
  values (new.id,
          coalesce(new.raw_user_meta_data->>'first_name',''),
          coalesce(new.raw_user_meta_data->>'last_name',''),
          new.email, sn,
          coalesce(new.raw_user_meta_data->>'program','BS Computer Engineering'),
          new.raw_user_meta_data->>'year_level',
          new.raw_user_meta_data->>'contact')
  on conflict (id) do nothing;

  if claim = 'member' then
    select exists(select 1 from public.masterlist_records where kind='member' and student_number = sn) into match;
    insert into public.membership_applications(user_id, student_number, program, year_level, in_masterlist)
    values (new.id, sn, new.raw_user_meta_data->>'program', new.raw_user_meta_data->>'year_level', match);
  end if;
  return new;
end $$;
drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created after insert on auth.users
  for each row execute function public.handle_new_user();

-- 2) only admins may change role / active / officer position
create or replace function public.guard_profile_update() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  if auth.uid() is not null and not public.is_admin() then
    -- officers/faculty may promote a Non-Member to Member (membership approval) only
    if (new.role is distinct from old.role) and not (public.is_staff() and old.role='non_member' and new.role='member') then
      new.role := old.role;
    end if;
    if public.is_staff() is false then
      new.active := old.active;
    end if;
    if public.auth_role() not in ('faculty') then
      new.officer_position := old.officer_position;
    end if;
  end if;
  return new;
end $$;
drop trigger if exists guard_profile_update on public.profiles;
create trigger guard_profile_update before update on public.profiles
  for each row execute function public.guard_profile_update();

-- 3) notify the author when somebody likes a post
create or replace function public.notify_like() returns trigger
language plpgsql security definer set search_path = public as $$
declare a uuid; t text; who text;
begin
  select author_id, title into a, t from public.content where id = new.content_id;
  select full_name into who from public.profiles where id = new.user_id;
  if a is not null and a <> new.user_id then
    insert into public.notifications(user_id, kind, title, body, link)
    values (a, 'like', coalesce(who,'Someone') || ' liked your post', t, '/app/posts/' || new.content_id);
  end if;
  return new;
end $$;
drop trigger if exists on_like on public.content_likes;
create trigger on_like after insert on public.content_likes for each row execute function public.notify_like();

-- 4) notify the recipient of a new message
create or replace function public.notify_message() returns trigger
language plpgsql security definer set search_path = public as $$
declare who text;
begin
  select full_name into who from public.profiles where id = new.sender_id;
  insert into public.notifications(user_id, kind, title, body, link)
  values (new.recipient_id, 'message', 'New message from ' || coalesce(who,'a user'), left(new.body, 90), '/app/messages');
  return new;
end $$;
drop trigger if exists on_message on public.messages;
create trigger on_message after insert on public.messages for each row execute function public.notify_message();

-- lets the login form accept either an email or a student number
create or replace function public.email_for_login(identifier text) returns text
language sql stable security definer set search_path = public as $$
  select email from public.profiles where lower(email) = lower(identifier) or student_number = identifier limit 1
$$;
grant execute on function public.email_for_login(text) to anon, authenticated;

-- public list of officers for the About page (no emails exposed)
create or replace function public.public_officers()
returns table (id uuid, full_name text, officer_position text, avatar_url text, role user_role)
language sql stable security definer set search_path = public as $$
  select id, full_name, officer_position, avatar_url, role from public.profiles
  where active and (role in ('officer','faculty')) order by role desc, officer_position
$$;
grant execute on function public.public_officers() to anon, authenticated;

-- ───────────────────────── Row Level Security ─────────────────────────
alter table public.profiles enable row level security;
alter table public.masterlist_uploads enable row level security;
alter table public.masterlist_records enable row level security;
alter table public.membership_applications enable row level security;
alter table public.content enable row level security;
alter table public.content_media enable row level security;
alter table public.content_likes enable row level security;
alter table public.content_comments enable row level security;
alter table public.event_registrations enable row level security;
alter table public.member_activities enable row level security;
alter table public.messages enable row level security;
alter table public.mails enable row level security;
alter table public.mail_flags enable row level security;
alter table public.notifications enable row level security;
alter table public.officer_assignments enable row level security;
alter table public.role_permissions enable row level security;
alter table public.site_settings enable row level security;
alter table public.audit_log enable row level security;

-- profiles: every signed-in user can view profiles (FR-13); users edit their own; admins edit all
create policy profiles_read on public.profiles for select to authenticated using (true);
create policy profiles_update_own on public.profiles for update to authenticated using (id = auth.uid()) with check (id = auth.uid());
create policy profiles_update_staff on public.profiles for update to authenticated using (public.is_staff());
create policy profiles_admin_all on public.profiles for all to authenticated using (public.is_admin()) with check (public.is_admin());

-- masterlists: staff only
create policy ml_up_staff on public.masterlist_uploads for all to authenticated using (public.is_staff()) with check (public.is_staff());
create policy ml_rec_staff on public.masterlist_records for all to authenticated using (public.is_staff()) with check (public.is_staff());

-- membership applications
create policy app_own_read on public.membership_applications for select to authenticated using (user_id = auth.uid() or public.is_staff());
create policy app_own_insert on public.membership_applications for insert to authenticated with check (user_id = auth.uid());
create policy app_own_update on public.membership_applications for update to authenticated using (user_id = auth.uid() or public.is_staff());

-- content: public posts are readable by anyone, restricted ones by role
create policy content_read on public.content for select using (
  public.is_staff()
  or author_id = auth.uid()
  or (status = 'published' and (
        visibility = 'public'
        or (visibility = 'registered' and auth.uid() is not null)
        or (visibility = 'members' and public.auth_role() in ('member','officer','faculty','admin'))
  ))
);
create policy content_write on public.content for all to authenticated using (public.is_staff()) with check (public.is_staff());
create policy media_read on public.content_media for select using (true);
create policy media_write on public.content_media for all to authenticated using (public.is_staff()) with check (public.is_staff());

create policy likes_read on public.content_likes for select to authenticated using (true);
create policy likes_insert on public.content_likes for insert to authenticated with check (user_id = auth.uid());
create policy likes_delete on public.content_likes for delete to authenticated using (user_id = auth.uid());

create policy comments_read on public.content_comments for select to authenticated using (not hidden or public.is_staff());
create policy comments_insert on public.content_comments for insert to authenticated with check (user_id = auth.uid());
create policy comments_delete on public.content_comments for delete to authenticated using (user_id = auth.uid() or public.is_admin());
create policy comments_moderate on public.content_comments for update to authenticated using (public.is_staff());

create policy reg_read on public.event_registrations for select to authenticated using (user_id = auth.uid() or public.is_staff());
create policy reg_insert on public.event_registrations for insert to authenticated with check (user_id = auth.uid());
create policy reg_update on public.event_registrations for update to authenticated using (user_id = auth.uid() or public.is_staff());
-- public seat counter without exposing who registered
create or replace function public.event_seats(p_content uuid) returns int
language sql stable security definer set search_path = public as $$
  select count(*)::int from public.event_registrations where content_id = p_content and status <> 'cancelled'
$$;
grant execute on function public.event_seats(uuid) to anon, authenticated;

create or replace function public.event_seat_counts() returns table (content_id uuid, seats int)
language sql stable security definer set search_path = public as $$
  select content_id, count(*)::int from public.event_registrations where status <> 'cancelled' group by content_id
$$;
grant execute on function public.event_seat_counts() to anon, authenticated;

create policy act_read on public.member_activities for select to authenticated using (member_id = auth.uid() or public.is_staff());
create policy act_write on public.member_activities for all to authenticated using (public.is_staff()) with check (public.is_staff());

-- messages: only the two participants
create policy msg_read on public.messages for select to authenticated using (sender_id = auth.uid() or recipient_id = auth.uid());
create policy msg_insert on public.messages for insert to authenticated with check (sender_id = auth.uid());
create policy msg_update on public.messages for update to authenticated using (recipient_id = auth.uid());
create policy msg_delete on public.messages for delete to authenticated using (recipient_id = auth.uid() or sender_id = auth.uid());

-- mail: Officer <-> Faculty / Adviser only
create policy mail_read on public.mails for select to authenticated using (public.is_staff() and (sender_id = auth.uid() or recipient_id = auth.uid()));
create policy mail_insert on public.mails for insert to authenticated with check (public.is_staff() and sender_id = auth.uid());
create policy mail_update on public.mails for update to authenticated using (public.is_staff() and sender_id = auth.uid());
create policy mflag_all on public.mail_flags for all to authenticated using (user_id = auth.uid()) with check (user_id = auth.uid());

create policy notif_own on public.notifications for select to authenticated using (user_id = auth.uid());
create policy notif_update on public.notifications for update to authenticated using (user_id = auth.uid());
create policy notif_insert on public.notifications for insert to authenticated with check (public.is_staff() or user_id = auth.uid());

create policy offassign_read on public.officer_assignments for select to authenticated using (true);
create policy offassign_write on public.officer_assignments for all to authenticated using (public.auth_role() in ('faculty','admin')) with check (public.auth_role() in ('faculty','admin'));

create policy perm_read on public.role_permissions for select to authenticated using (true);
create policy perm_write on public.role_permissions for all to authenticated using (public.is_admin()) with check (public.is_admin());
create policy settings_read on public.site_settings for select using (true);
create policy settings_write on public.site_settings for all to authenticated using (public.is_admin()) with check (public.is_admin());
create policy audit_read on public.audit_log for select to authenticated using (public.is_admin());
create policy audit_insert on public.audit_log for insert to authenticated with check (actor_id = auth.uid());

-- ───────────────────────── Storage ─────────────────────────
insert into storage.buckets (id, name, public) values ('media','media', true) on conflict (id) do nothing;
insert into storage.buckets (id, name, public) values ('avatars','avatars', true) on conflict (id) do nothing;
create policy "media public read" on storage.objects for select using (bucket_id in ('media','avatars'));
create policy "media staff upload" on storage.objects for insert to authenticated with check (bucket_id = 'media' and public.is_staff());
create policy "media staff update" on storage.objects for update to authenticated using (bucket_id = 'media' and public.is_staff());
create policy "avatar own upload" on storage.objects for insert to authenticated
  with check (bucket_id = 'avatars' and (storage.foldername(name))[1] = auth.uid()::text);
create policy "avatar own update" on storage.objects for update to authenticated
  using (bucket_id = 'avatars' and (storage.foldername(name))[1] = auth.uid()::text);
create policy "avatar admin write" on storage.objects for all to authenticated
  using (bucket_id = 'avatars' and public.is_admin()) with check (bucket_id = 'avatars' and public.is_admin());

-- ───────────────────────── Default data ─────────────────────────
insert into public.role_permissions(feature, role, allowed)
select f, r::user_role, true from (values
  ('View public pages','non_member'),('View public pages','member'),('View public pages','officer'),('View public pages','faculty'),('View public pages','admin'),
  ('Register for events','non_member'),('Register for events','member'),('Register for events','officer'),('Register for events','faculty'),
  ('View Home feed posts & comment','non_member'),('View Home feed posts & comment','member'),('View Home feed posts & comment','officer'),('View Home feed posts & comment','faculty'),
  ('View other users’ profiles','non_member'),('View other users’ profiles','member'),('View other users’ profiles','officer'),('View other users’ profiles','faculty'),
  ('Member-only content','member'),('Member-only content','officer'),('Member-only content','faculty'),
  ('Apply for membership','non_member'),
  ('Create / publish content','officer'),('Create / publish content','faculty'),
  ('Upload member masterlist · approve members','officer'),
  ('Manage member activities','officer'),
  ('Upload student masterlist · assign officers','faculty'),
  ('View organization activities','faculty'),
  ('Officer–Faculty mail','officer'),('Officer–Faculty mail','faculty'),
  ('View analytics','officer'),('View analytics','faculty'),('View analytics','admin'),
  ('Manage users, roles, profiles, settings','admin')
) as t(f,r)
on conflict do nothing;

insert into public.site_settings(key, value) values
  ('organization', '{"name":"ICpEP.SE CIT-U","email":"icpep.se@cit.edu","phone":"+63 9XX XXX XXXX","office":"CIT-U, N. Bacalso Ave., Cebu City","hours":"Mon – Fri, 9:00 AM – 5:00 PM","facebook":"https://www.facebook.com/cituicpep","tiktok":"https://www.tiktok.com/@icpep.se.citu","school_year":"2025–2026"}'),
  ('landing', '{"headline":"Official portal of the CIT-U Computer Engineering organization","subtitle":"Events, news, announcements and membership services in one place. Browse public updates without an account, or register to join.","show_stats":true,"announcement":"Announcement headline – system updates and important notices appear here"}'),
  ('access', '{"open_registration":true,"require_email_verification":true,"member_only_events":true,"allow_mail":true,"maintenance":false,"default_role":"non_member","session_timeout":"60"}'),
  ('notifications', '{"likes":true,"events":true,"messages":true,"membership":true}'),
  ('email', '{"sender_name":"ICpEP.SE CIT-U","reply_to":"icpep.se@cit.edu"}')
on conflict (key) do nothing;
