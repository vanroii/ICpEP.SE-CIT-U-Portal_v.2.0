import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { hasSupabase } from './env';
import { DEMO_PROFILES } from './mock';
import { supabaseServer } from './supabase/server';
import type { Profile, Role } from './types';

export async function getProfile(): Promise<Profile | null> {
  if (!hasSupabase) {
    const r = cookies().get('demo_role')?.value as Role | undefined;
    return r && DEMO_PROFILES[r] ? DEMO_PROFILES[r] : null;
  }
  try {
    const sb = supabaseServer();
    const { data: u } = await sb.auth.getUser();
    if (!u.user) return null;
    const { data } = await sb.from('profiles').select('*').eq('id', u.user.id).single();
    return (data as Profile) || null;
  } catch {
    return null;
  }
}

export async function requireProfile(): Promise<Profile> {
  const p = await getProfile();
  if (!p) redirect('/login');
  if (!p.active) redirect('/access-denied');
  return p;
}

export async function requireRole(roles: Role[]): Promise<Profile> {
  const p = await requireProfile();
  if (!roles.includes(p.role)) redirect('/access-denied');
  return p;
}

export const isStaff = (r?: Role) => r === 'officer' || r === 'faculty' || r === 'admin';
export const isMemberPlus = (r?: Role) => r === 'member' || isStaff(r);
