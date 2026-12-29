'use client';

import Link from 'next/link';
import { useState } from 'react';
import type { FormEvent } from 'react';
import styles from './auth.module.css';
import { roleHomePath } from '@/lib/auth/role-home';

type AuthFormProps = { mode: 'login' | 'register'; verified?: boolean; registered?: boolean };

export default function AuthForm({ mode, verified = false, registered = false }: AuthFormProps) {
  const isRegister = mode === 'register';
  const [displayName, setDisplayName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [message, setMessage] = useState(
    registered
      ? 'Account created. Sign in to continue.'
      : verified
        ? 'Email verified successfully. Please sign in.'
        : '',
  );
  const [error, setError] = useState(false);
  const [busy, setBusy] = useState(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setMessage('');
    setError(false);
    try {
      const response = await fetch(`/api/auth/${isRegister ? 'register' : 'login'}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(isRegister ? { displayName, email, password } : { email, password }),
        cache: 'no-store',
      });
      const result = await response.json() as { ok?: boolean; message?: string; user?: { role?: string } };
      
      if (!response.ok || !result.ok) {
        setError(true);
        // Keep infrastructure/configuration details out of the public login form.
        setMessage(response.status >= 500
          ? 'Authentication is temporarily unavailable. Please try again.'
          : result.message || 'Request could not be completed.');
        return;
      }
      if (isRegister) {
        window.location.assign('/login?registered=1');
      } else {
        window.location.assign(roleHomePath(result.user?.role ?? ''));
      }
    } catch {
      setError(true);
      setMessage('Could not connect to the application. Please try again.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className={styles.authPage}>
      <section className={styles.authCard}>
        <Link href="/" className={styles.brand}><span className={styles.brandMark}>C</span><span>Connect <b>Hosting Cloud</b></span></Link>
        <p className={styles.eyebrow}>SECURE ACCOUNT ACCESS</p>
        <h1>{isRegister ? 'Create your account' : 'Welcome back'}</h1>
        <p className={styles.intro}>{isRegister ? 'Create your customer account to manage hosting, domains and services. You can sign in as soon as the account is created.' : 'Sign in to access your Connect Hosting Cloud account.'}</p>
        <form className={styles.form} onSubmit={submit}>
          {isRegister && <label className={styles.field}>Full name<input value={displayName} onChange={(event) => setDisplayName(event.target.value)} autoComplete="name" minLength={2} maxLength={120} required /></label>}
          <label className={styles.field}>Email address<input type="email" value={email} onChange={(event) => setEmail(event.target.value)} autoComplete="email" maxLength={254} required /></label>
          <label className={styles.field}>Password
            <span style={{ position: 'relative', display: 'block' }}>
              <input
                type={showPassword ? 'text' : 'password'}
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                autoComplete={isRegister ? 'new-password' : 'current-password'}
                minLength={isRegister ? 8 : 1}
                maxLength={isRegister ? 12 : 128}
                required
                style={{ paddingRight: '48px' }}
                aria-describedby={isRegister ? 'password-help' : undefined}
              />
              <button
                type="button"
                onClick={() => setShowPassword((current) => !current)}
                aria-label={showPassword ? 'Hide password' : 'Show password'}
                aria-pressed={showPassword}
                title={showPassword ? 'Hide password' : 'Show password'}
                style={{
                  position: 'absolute', right: '8px', top: '50%', transform: 'translateY(-50%)',
                  display: 'grid', placeItems: 'center', width: '32px', height: '32px',
                  border: 0, borderRadius: '6px', background: 'transparent', color: '#52677f',
                  cursor: 'pointer', padding: 0,
                }}
              >
                {showPassword ? (
                  <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <path d="M3 3l18 18" /><path d="M10.6 10.6a2 2 0 002.8 2.8" />
                    <path d="M9.9 5.2A10.8 10.8 0 0112 5c5.2 0 8.7 4.6 9.5 6.1a1.7 1.7 0 010 1.8 15.4 15.4 0 01-3.1 3.7" />
                    <path d="M6.2 6.2a15.5 15.5 0 00-3.7 4.9 1.7 1.7 0 000 1.8C3.3 14.4 6.8 19 12 19c1.1 0 2.1-.2 3-.6" />
                  </svg>
                ) : (
                  <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <path d="M2.5 12s3.4-6 9.5-6 9.5 6 9.5 6-3.4 6-9.5 6-9.5-6-9.5-6z" />
                    <circle cx="12" cy="12" r="2.5" />
                  </svg>
                )}
              </button>
            </span>
            {isRegister && <small id="password-help">Use 8–12 characters. A mix of letters, numbers and symbols is recommended. Do not reuse passwords from other websites.</small>}
          </label>
          {message && <p className={error ? styles.error : styles.notice} role="status" aria-live="polite">{message}</p>}
          <button className={styles.submit} type="submit" disabled={busy}>{busy ? 'Please wait…' : isRegister ? 'Create account' : 'Sign in'}</button>
        </form>
        <p className={styles.switch}>{isRegister ? 'Already have an account?' : 'New to Connect Hosting Cloud?'} <Link href={isRegister ? '/login' : '/register'}>{isRegister ? 'Sign in' : 'Create an account'}</Link></p>
      </section>
    </main>
  );
}
