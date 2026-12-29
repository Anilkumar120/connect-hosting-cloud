'use client';

import { useState } from 'react';
import styles from './role-panel.module.css';

type Props = { title: string; roleLabel: string; displayName: string; description: string; features: string[] };

export default function RolePanelClient({ title, roleLabel, displayName, description, features }: Props) {
  const [busy, setBusy] = useState(false);
  async function signOut() {
    setBusy(true);
    try { await fetch('/api/auth/logout', { method: 'POST', cache: 'no-store' }); }
    finally { window.location.assign('/login'); }
  }
  return (
    <main className={styles.page}>
      <section className={styles.panel}>
        <div className={styles.header}>
          <div className={styles.logo}>C</div>
          <div><div className={styles.brand}>Connect <b>Hosting Cloud</b></div><div className={styles.subtitle}>Secure management workspace</div></div>
        </div>
        <div className={styles.role}>{roleLabel}</div>
        <h1>{title}</h1>
        <p className={styles.description}>{description}</p>
        <div className={styles.identity}><span>Signed in as</span><strong>{displayName}</strong></div>
        <div className={styles.notice}>Access verified by the server from your authenticated account role.</div>
        <h2>Workspace modules</h2>
        <div className={styles.features}>{features.map((feature) => <div className={styles.feature} key={feature}>{feature}<span>Planned / phased implementation</span></div>)}</div>
        <button type="button" className={styles.signOut} onClick={signOut} disabled={busy}>{busy ? 'Signing out…' : 'Sign out'}</button>
      </section>
    </main>
  );
}
