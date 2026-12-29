import { connection } from 'next/server';
import { redirect } from 'next/navigation';
import { getCurrentSession } from './session';
import { roleHomePath } from './role-home';

/** Server-side authorization from the database-backed session. */
export async function requirePortalRole(allowedRoles: readonly string[]) {
  await connection();
  const current = await getCurrentSession();
  if (!current) redirect('/login');
  if (!allowedRoles.includes(current.user.role)) redirect(roleHomePath(current.user.role));
  return {
    id: current.user.id,
    displayName: current.user.displayName,
    email: current.user.email,
    role: current.user.role,
  };
}
