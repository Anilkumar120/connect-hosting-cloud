'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import styles from './auth.module.css';

export default function VerifyEmailClient() {
  const [token, setToken] = useState('');
  const [message, setMessage] = useState('Open the verification link from your local development server terminal.');
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(false);

  useEffect(() => {
    const value = new URLSearchParams(window.location.search).get('token') || '';
    setToken(value);
    if (!value) setMessage('No verification token was found in this link.');
  }, []);

  async function verify() {
    if (!token || busy || done) return;
    setBusy(true);
    setMessage('Verifying your email…');
    try {
      const response = await fetch('/api/auth/verify-email', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ token }),
        cache: 'no-store',
      });
      const result = await response.json() as { ok?: boolean; message?: string };
      setDone(response.ok && !!result.ok);
      setMessage(result.message || 'Verification could not be completed.');
      if (response.ok) {
        window.history.replaceState({}, '', '/verify-email');
        setToken('');
      }
    } catch {
      setMessage('Could not connect to the application. Please try again.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className={styles.authPage}>
      <section className={styles.authCard}>
        <Link href="/" className={styles.brand}><span className={styles.brandMark}>C</span><span>Connect <b>Hosting Cloud</b></span></Link>
        <p className={styles.eyebrow}>ACCOUNT VERIFICATION</p>
        <h1>Verify your email</h1>
        <p className={styles.intro}>{message}</p>
        {token && <button className={styles.submit} type="button" onClick={verify} disabled={busy || done}>{busy ? 'Verifying…' : done ? 'Verified' : 'Verify email address'}</button>}
        {done && <p className={styles.notice}>Your account is active. You can now sign in.</p>}
        <p className={styles.switch}><Link href="/login">Go to sign in</Link></p>
      </section>
    </main>
  );
}
