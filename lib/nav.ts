import type { Role } from './types';

export type NavIcon =
  | 'home'
  | 'membership'
  | 'events'
  | 'registrations'
  | 'profile'
  | 'member-content'
  | 'masterlist'
  | 'activities'
  | 'content'
  | 'analytics'
  | 'mail'
  | 'officers'
  | 'dashboard'
  | 'users'
  | 'roles'
  | 'profiles'
  | 'moderation'
  | 'settings'
  | 'audit';

export interface NavItem { label: string; href: string; icon: NavIcon; badge?: number }

export function navFor(role: Role, counts: { masterlist?: number; mail?: number } = {}): NavItem[] {
  switch (role) {
    case 'non_member':
      return [
        { label: 'Home', href: '/app/home', icon: 'home' },
        { label: 'Apply for Membership', href: '/app/membership', icon: 'membership' },
        { label: 'Events', href: '/app/events', icon: 'events' },
        { label: 'My Registrations', href: '/app/registrations', icon: 'registrations' },
        { label: 'Profile', href: '/app/profile', icon: 'profile' },
      ];
    case 'member':
      return [
        { label: 'Home', href: '/app/home', icon: 'home' },
        { label: 'Member Content', href: '/app/member-content', icon: 'member-content' },
        { label: 'Events', href: '/app/events', icon: 'events' },
        { label: 'My Registrations', href: '/app/registrations', icon: 'registrations' },
        { label: 'Profile', href: '/app/profile', icon: 'profile' },
      ];
    case 'officer':
      return [
        { label: 'Home', href: '/app/home', icon: 'home' },
        { label: 'Masterlist & Membership', href: '/app/officer/masterlist', icon: 'masterlist', badge: counts.masterlist },
        { label: 'Member Activities', href: '/app/officer/activities', icon: 'activities' },
        { label: 'Content Management', href: '/app/content', icon: 'content' },
        { label: 'Analytics', href: '/app/analytics', icon: 'analytics' },
        { label: 'Events', href: '/app/events', icon: 'events' },
        { label: 'Mail', href: '/app/mail', icon: 'mail', badge: counts.mail },
        { label: 'Profile', href: '/app/profile', icon: 'profile' },
      ];
    case 'faculty':
      return [
        { label: 'Home', href: '/app/home', icon: 'home' },
        { label: 'Student Masterlist', href: '/app/faculty/masterlist', icon: 'masterlist' },
        { label: 'Officer Assignment', href: '/app/faculty/officers', icon: 'officers' },
        { label: 'Organization Activities', href: '/app/faculty/activities', icon: 'activities' },
        { label: 'Content Management', href: '/app/content', icon: 'content' },
        { label: 'Analytics', href: '/app/analytics', icon: 'analytics' },
        { label: 'Events', href: '/app/events', icon: 'events' },
        { label: 'Mail', href: '/app/mail', icon: 'mail', badge: counts.mail },
        { label: 'Profile', href: '/app/profile', icon: 'profile' },
      ];
    case 'admin':
      return [
        { label: 'Dashboard', href: '/app/admin', icon: 'dashboard' },
        { label: 'User Management', href: '/app/admin/users', icon: 'users' },
        { label: 'Roles & Permissions', href: '/app/admin/roles', icon: 'roles' },
        { label: 'Profiles', href: '/app/admin/profiles', icon: 'profiles' },
        { label: 'Content Moderation', href: '/app/admin/moderation', icon: 'moderation' },
        { label: 'System Settings', href: '/app/admin/settings', icon: 'settings' },
        { label: 'Analytics', href: '/app/analytics', icon: 'analytics' },
        { label: 'Audit Log', href: '/app/admin/audit', icon: 'audit' },
        { label: 'Profile', href: '/app/profile', icon: 'profile' },
      ];
  }
}
