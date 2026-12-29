import { connection } from 'next/server';
import { redirect } from 'next/navigation';
import { getCurrentSession } from '@/lib/auth/session';
import { roleHomePath } from '@/lib/auth/role-home';

export default async function HomePage() {
  await connection();
  const current = await getCurrentSession();
  redirect(current ? roleHomePath(current.user.role) : '/login');
}
