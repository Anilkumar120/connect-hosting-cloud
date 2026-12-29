import { connection } from 'next/server';
import { redirect } from 'next/navigation';
import AuthForm from '@/app/auth/AuthForm';
import { getCurrentSession } from '@/lib/auth/session';
import { roleHomePath } from '@/lib/auth/role-home';

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ verified?: string; registered?: string }>;
}) {
  await connection();
  const current = await getCurrentSession();
  if (current) redirect(roleHomePath(current.user.role));

  const params = await searchParams;
  return <AuthForm mode="login" verified={params.verified === '1'} registered={params.registered === '1'} />;
}
