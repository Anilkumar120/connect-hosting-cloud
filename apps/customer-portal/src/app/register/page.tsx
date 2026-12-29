import { connection } from 'next/server';
import { redirect } from 'next/navigation';
import AuthForm from '@/app/auth/AuthForm';
import { getCurrentSession } from '@/lib/auth/session';
import { roleHomePath } from '@/lib/auth/role-home';

export default async function RegisterPage() {
  await connection();
  const current = await getCurrentSession();
  if (current) redirect(roleHomePath(current.user.role));
  return <AuthForm mode="register" />;
}
