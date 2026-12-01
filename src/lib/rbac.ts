import { UserRole } from './types';

export const ROLE_LABELS: Record<UserRole, string> = {
  super_admin: 'CEO & Principal (Super Admin)',
  clerk: 'Accountant / Clerk',
  teacher: 'Teacher (Sub-Admin)',
};

export const ROLE_HOME: Record<UserRole, string> = {
  super_admin: '/portal/admin',
  clerk: '/portal/clerk',
  teacher: '/portal/teacher',
};

export function canAccessPath(role: UserRole, pathname: string): boolean {
  if (role === 'super_admin') return true;
  if (role === 'clerk') return pathname.startsWith('/portal/clerk');
  if (role === 'teacher') return pathname.startsWith('/portal/teacher');
  return false;
}
