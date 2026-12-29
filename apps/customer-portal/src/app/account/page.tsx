import { connection } from 'next/server';
import { redirect } from 'next/navigation';
import AccountClient from '@/app/auth/AccountClient';
import { getCurrentSession } from '@/lib/auth/session';

export default async function AccountPage() {
  await connection();
  const current = await getCurrentSession();
  if (!current) redirect('/login');
  return <AccountClient />;
}
