import type { Role } from './types';

export interface NavItem { label: string; href: string; badge?: number }

export function navFor(role: Role, counts: { masterlist?: number; mail?: number } = {}): NavItem[] {
  switch (role) {
    case 'non_member':
      return [
        { label: 'Home', href: '/app/home' },
        { label: 'Apply for Membership', href: '/app/membership' },
        { label: 'Events', href: '/app/events' },
        { label: 'My Registrations', href: '/app/registrations' },
        { label: 'Profile', href: '/app/profile' },
      ];
    case 'member':
      return [
        { label: 'Home', href: '/app/home' },
        { label: 'Member Content', href: '/app/member-content' },
        { label: 'Events', href: '/app/events' },
        { label: 'My Registrations', href: '/app/registrations' },
        { label: 'Profile', href: '/app/profile' },
      ];
    case 'officer':
      return [
        { label: 'Home', href: '/app/home' },
        { label: 'Masterlist & Membership', href: '/app/officer/masterlist', badge: counts.masterlist },
        { label: 'Member Activities', href: '/app/officer/activities' },
        { label: 'Content Management', href: '/app/content' },
        { label: 'Analytics', href: '/app/analytics' },
        { label: 'Events', href: '/app/events' },
        { label: 'Mail', href: '/app/mail', badge: counts.mail },
        { label: 'Profile', href: '/app/profile' },
      ];
    case 'faculty':
      return [
        { label: 'Home', href: '/app/home' },
        { label: 'Student Masterlist', href: '/app/faculty/masterlist' },
        { label: 'Officer Assignment', href: '/app/faculty/officers' },
        { label: 'Organization Activities', href: '/app/faculty/activities' },
        { label: 'Content Management', href: '/app/content' },
        { label: 'Analytics', href: '/app/analytics' },
        { label: 'Events', href: '/app/events' },
        { label: 'Mail', href: '/app/mail', badge: counts.mail },
        { label: 'Profile', href: '/app/profile' },
      ];
    case 'admin':
      return [
        { label: 'Dashboard', href: '/app/admin' },
        { label: 'User Management', href: '/app/admin/users' },
        { label: 'Roles & Permissions', href: '/app/admin/roles' },
        { label: 'Profiles', href: '/app/admin/profiles' },
        { label: 'Content Moderation', href: '/app/admin/moderation' },
        { label: 'System Settings', href: '/app/admin/settings' },
        { label: 'Analytics', href: '/app/analytics' },
        { label: 'Audit Log', href: '/app/admin/audit' },
        { label: 'Profile', href: '/app/profile' },
      ];
  }
}
