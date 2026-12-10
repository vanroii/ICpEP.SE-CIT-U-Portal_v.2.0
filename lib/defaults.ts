import type { Role } from './types';

/** Default role → feature matrix (used until an admin saves permissions). */
export const FEATURES = [
  'View public pages', 'Register for events', 'View Home feed posts & comment', 'View other users’ profiles', 'Member-only content', 'Apply for membership',
  'Create / publish content', 'Upload member masterlist · approve members', 'Manage member activities', 'Upload student masterlist · assign officers',
  'View organization activities', 'Officer–Faculty mail', 'View analytics', 'Manage users, roles, profiles, settings',
];
const ALLR: Role[] = ['non_member', 'member', 'officer', 'faculty', 'admin'];
export const DEFAULT_PERMS: Record<string, Role[]> = {
  'View public pages': ALLR,
  'Register for events': ['non_member', 'member', 'officer', 'faculty'],
  'View Home feed posts & comment': ['non_member', 'member', 'officer', 'faculty'],
  'View other users’ profiles': ['non_member', 'member', 'officer', 'faculty'],
  'Member-only content': ['member', 'officer', 'faculty'],
  'Apply for membership': ['non_member'],
  'Create / publish content': ['officer', 'faculty'],
  'Upload member masterlist · approve members': ['officer'],
  'Manage member activities': ['officer'],
  'Upload student masterlist · assign officers': ['faculty'],
  'View organization activities': ['faculty'],
  'Officer–Faculty mail': ['officer', 'faculty'],
  'View analytics': ['officer', 'faculty', 'admin'],
  'Manage users, roles, profiles, settings': ['admin'],
};

/** Default site settings (merged with whatever is stored in `site_settings`). */
export const DEFAULT_SETTINGS = {
  organization: { name: 'ICpEP.SE CIT-U', email: 'organization@email.placeholder', phone: '+63 9XX XXX XXXX', office: 'CIT-U, N. Bacalso Ave., Cebu City', hours: 'Mon – Fri, 9:00 AM – 5:00 PM', facebook: 'https://www.facebook.com/cituicpep', tiktok: 'https://www.tiktok.com/@icpep.se.citu', school_year: '2025–2026' },
  landing: { headline: 'Official portal of the CIT-U Computer Engineering organization', subtitle: 'Events, news, announcements and membership services in one place. Browse public updates without an account, or register to join.', show_stats: true, announcement: 'Announcement headline placeholder – system updates and important notices appear here' },
  access: { open_registration: true, require_email_verification: true, member_only_events: true, allow_mail: true, maintenance: false, default_role: 'non_member', session_timeout: '60' },
  notifications: { likes: true, events: true, messages: true, membership: true },
  email: { sender_name: 'ICpEP.SE CIT-U', reply_to: 'icpep.se@cit.edu' },
};
export type Settings = typeof DEFAULT_SETTINGS;
