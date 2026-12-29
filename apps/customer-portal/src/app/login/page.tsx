import AuthForm from '@/app/auth/AuthForm';

// Keep the shared login screen available even before the local database is configured.
export default async function LoginPage({ searchParams }: { searchParams: Promise<{ verified?: string }> }) {
  const params = await searchParams;
  return <AuthForm mode="login" verified={params.verified === '1'} />;
}
