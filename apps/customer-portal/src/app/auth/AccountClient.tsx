'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import styles from './auth.module.css';

type AccountUser = { id: string; email: string; displayName: string; role: string; emailVerifiedAt: string | null };

export default function AccountClient() {
  const [user, setUser] = useState<AccountUser | null>(null);
  const [message, setMessage] = useState('Checking your session…');
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    const controller = new AbortController();
    fetch('/api/auth/me', { cache: 'no-store', signal: controller.signal })
      .then(async (response) => {
        const result = await response.json() as { authenticated?: boolean; user?: AccountUser; message?: string };
        if (!response.ok) throw new Error(result.message || 'Account service is unavailable.');
        if (!result.authenticated || !result.user) setMessage('You are not signed in.');
        else { setUser(result.user); setMessage('You are signed in.'); }
      })
      .catch((error: unknown) => {
        if (error instanceof Error && error.name === 'AbortError') return;
        setMessage('Account service is unavailable. Check the database connection.');
      });
    return () => controller.abort();
  }, []);

  async function logout() {
    setBusy(true);
    try {
      await fetch('/api/auth/logout', { method: 'POST', cache: 'no-store' });
    } finally {
      window.location.assign('/login');
    }
  }

  return (
    <main className={styles.authPage}>
      <section className={styles.authCard}>
        <Link href="/" className={styles.brand}><span className={styles.brandMark}>C</span><span>Connect <b>Hosting Cloud</b></span></Link>
        <p className={styles.eyebrow}>ACCOUNT SECURITY</p>
        <h1>My account</h1>
        <p className={styles.intro} role="status">{message}</p>
        {user ? (
          <div className={styles.accountDetails}>
            <div><small>Name</small><strong>{user.displayName}</strong></div>
            <div><small>Email</small><strong>{user.email}</strong></div>
            <div><small>Role</small><strong>{user.role}</strong></div>
            <div><small>Email verification</small><strong>{user.emailVerifiedAt ? 'Verified' : 'Not verified'}</strong></div>
            <button className={styles.submit} type="button" disabled={busy} onClick={logout}>{busy ? 'Signing out…' : 'Sign out'}</button>
          </div>
        ) : <Link className={styles.submitLink} href="/login">Go to sign in</Link>}
        <p className={styles.switch}><Link href="/">Return to dashboard</Link></p>
      </section>
    </main>
  );
}
