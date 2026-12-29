'use client';

import { useState } from 'react';

type ViewId =
  | 'dashboard'
  | 'services'
  | 'domains'
  | 'billing'
  | 'support'
  | 'plans'
  | 'file-manager'
  | 'terminal'
  | 'wordpress'
  | 'email'
  | 'ssl'
  | 'backups'
  | 'databases';

type Service = {
  icon: string;
  title: string;
  detail: string;
  status: string;
  view: ViewId;
};

const services: Service[] = [
  {
    icon: '⌂',
    title: 'Websites & Hosting',
    detail: 'Your websites and hosting services will appear here.',
    status: 'Setup not connected yet',
    view: 'services',
  },
  {
    icon: '◎',
    title: 'Domains & DNS',
    detail: 'Manage domains, nameservers and DNS records.',
    status: 'Setup not connected yet',
    view: 'domains',
  },
  {
    icon: '▤',
    title: 'Databases',
    detail: 'View and manage databases for your hosting accounts.',
    status: 'Setup not connected yet',
    view: 'databases',
  },
  {
    icon: '⌘',
    title: 'File Manager & Terminal',
    detail: 'Secure file management and restricted web terminal.',
    status: 'Server connection required',
    view: 'file-manager',
  },
];

const quickLinks: { label: string; view: ViewId }[] = [
  { label: 'File Manager', view: 'file-manager' },
  { label: 'Terminal', view: 'terminal' },
  { label: 'WordPress', view: 'wordpress' },
  { label: 'Email Accounts', view: 'email' },
  { label: 'SSL Certificates', view: 'ssl' },
  { label: 'Backups', view: 'backups' },
];

const viewTitles: Record<ViewId, string> = {
  dashboard: 'Overview',
  services: 'My Services',
  domains: 'Domains & DNS',
  billing: 'Billing',
  support: 'Support Centre',
  plans: 'Hosting Plans',
  'file-manager': 'File Manager',
  terminal: 'Web Terminal',
  wordpress: 'WordPress Toolkit',
  email: 'Email Accounts',
  ssl: 'SSL Certificates',
  backups: 'Backups',
  databases: 'Databases',
};

const viewDescriptions: Record<ViewId, string> = {
  dashboard: 'A single place for hosting, domains, applications and support.',
  services: 'Your hosting services and website subscriptions will be listed here.',
  domains: 'Review domain and DNS tools planned for your account.',
  billing: 'Invoices, payment methods and subscription history will be managed here.',
  support: 'Support requests and help resources will be managed here.',
  plans: 'Review the hosting categories planned for Connect Hosting Cloud.',
  'file-manager': 'Manage website files in an isolated hosting account after a server is connected.',
  terminal: 'A restricted browser terminal will be available after secure server integration.',
  wordpress: 'Install, secure, update, stage and back up WordPress websites.',
  email: 'Manage mailboxes, aliases and email authentication records.',
  ssl: 'Review SSL certificate status and certificate management tools.',
  backups: 'Review backup schedules, restore points and recovery status.',
  databases: 'Manage databases and database users belonging to your hosting account.',
};

function PlaceholderPanel({ view }: { view: ViewId }) {
  const messages: Record<ViewId, { heading: string; detail: string; requirement: string }> = {
    dashboard: {
      heading: 'Dashboard overview',
      detail: 'Your account summary will appear here.',
      requirement: 'Complete account services will be connected in upcoming development phases.',
    },
    services: {
      heading: 'No hosting services yet',
      detail: 'When a hosting order is activated, its websites, plan, usage and status will appear here.',
      requirement: 'Hosting catalogue, checkout and provisioning APIs are not connected yet.',
    },
    domains: {
      heading: 'Domain management is not connected yet',
      detail: 'This area is reserved for domain registration, transfer, renewal, nameservers and DNS records.',
      requirement: 'A domain registrar integration and DNS service are required before live changes can be made.',
    },
    billing: {
      heading: 'Billing is not connected yet',
      detail: 'Invoices, transaction history, subscriptions, renewals and refunds will appear in this area.',
      requirement: 'No payment is being collected and no live invoice is being created in this preview.',
    },
    support: {
      heading: 'Support centre preview',
      detail: 'Support tickets, replies, knowledge-base articles and service announcements will be available here.',
      requirement: 'The ticketing backend and staff permissions still need to be implemented.',
    },
    plans: {
      heading: 'Hosting plan catalogue',
      detail: 'Shared hosting, WordPress hosting and cloud/VPS plan categories will be listed here.',
      requirement: 'Prices, resource limits, taxes and checkout will be shown only after the plan catalogue is configured. No plan can be purchased in this preview.',
    },
    'file-manager': {
      heading: 'File Manager is not connected yet',
      detail: 'The future file manager will support upload, download, rename, edit, archive and permission controls.',
      requirement: 'A hosting server, isolated customer storage and server-agent API are required. No local computer files are exposed here.',
    },
    terminal: {
      heading: 'Secure terminal is not connected yet',
      detail: 'A browser-based terminal will run commands inside a restricted customer hosting environment.',
      requirement: 'Terminal access will remain disabled until server isolation, command restrictions, quotas, authentication and audit logging are implemented and tested.',
    },
    wordpress: {
      heading: 'WordPress Toolkit preview',
      detail: 'One-click installation, staging, cloning, migration, updates, backups and WP-CLI controls are planned.',
      requirement: 'A connected hosting account and restricted WordPress management service are required.',
    },
    email: {
      heading: 'Email management is not connected yet',
      detail: 'Mailbox creation, aliases, storage limits, SMTP/IMAP and SPF/DKIM/DMARC records will be managed here.',
      requirement: 'A mail service and domain verification are required before creating mailboxes.',
    },
    ssl: {
      heading: 'SSL management preview',
      detail: 'Certificate issuance, renewal, expiry alerts and installation status will appear here.',
      requirement: 'A connected domain and hosting server are required to install or renew certificates.',
    },
    backups: {
      heading: 'Backup management preview',
      detail: 'Backup schedules, restore points, retention settings and restore history will appear here.',
      requirement: 'Backup storage and a tested restore workflow must be configured before this feature is enabled.',
    },
    databases: {
      heading: 'Database management is not connected yet',
      detail: 'Database creation, users, permissions, usage and connection details will appear here.',
      requirement: 'A database node and account-level access controls are required before database operations are enabled.',
    },
  };

  const message = messages[view];

  return (
    <section className="panel" aria-live="polite">
      <div className="panel-heading">
        <div>
          <h2>{message.heading}</h2>
          <p className="muted">{message.detail}</p>
        </div>
        <span className="section-tag">PREVIEW</span>
      </div>
      <div className="notice" role="note" style={{ marginBottom: 0 }}>
        <span className="notice-icon">i</span>
        <div>
          <b>Not live yet</b>
          <p>{message.requirement}</p>
        </div>
      </div>
    </section>
  );
}

export default function HomePage() {
  const [activeView, setActiveView] = useState<ViewId>('dashboard');

  function openView(view: ViewId) {
    setActiveView(view);
    if (typeof window !== 'undefined') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }

  const navigation: { label: string; icon: string; view: ViewId }[] = [
    { label: 'Overview', icon: '▦', view: 'dashboard' },
    { label: 'My Services', icon: '▣', view: 'services' },
    { label: 'Domains', icon: '◎', view: 'domains' },
    { label: 'Billing', icon: '▤', view: 'billing' },
    { label: 'Support', icon: '◌', view: 'support' },
  ];

  return (
    <main className="shell">
      <aside className="sidebar">
        <button
          className="brand"
          type="button"
          onClick={() => openView('dashboard')}
          aria-label="Connect Hosting Cloud home"
          style={{ border: 0, background: 'transparent', color: 'inherit', cursor: 'pointer', textAlign: 'left', font: 'inherit' }}
        >
          <span className="brand-mark">C</span>
          <span>Connect <b>Hosting Cloud</b></span>
        </button>
        <div className="nav-label">WORKSPACE</div>
        <nav aria-label="Main navigation">
          {navigation.map((item) => (
            <button
              className={`nav-item${activeView === item.view ? ' active' : ''}`}
              key={item.view}
              type="button"
              onClick={() => openView(item.view)}
              aria-current={activeView === item.view ? 'page' : undefined}
              style={{ width: '100%', border: 0, background: activeView === item.view ? undefined : 'transparent', cursor: 'pointer', textAlign: 'left', font: 'inherit' }}
            >
              <span>{item.icon}</span> {item.label}
            </button>
          ))}
        </nav>
        <div className="sidebar-bottom">
          <div className="secure-note"><span className="secure-dot" /> Security-first platform</div>
          <div className="sidebar-version">Foundation preview · Phase 2.2</div>
        </div>
      </aside>

      <section className="main-area" id="home">
        <header className="topbar">
          <div className="breadcrumb">Customer Portal <span>/</span> {viewTitles[activeView]}</div>
          <div className="topbar-right"><span className="preview-pill">LOCAL PREVIEW</span><a className="avatar" href="/account" aria-label="Account and sign in" title="Account and sign in">CH</a></div>
        </header>

        <div className="content" id="dashboard">
          {activeView === 'dashboard' ? (
            <>
              <div className="welcome-row">
                <div>
                  <p className="eyebrow">YOUR HOSTING WORKSPACE</p>
                  <h1>Welcome to Connect Hosting Cloud</h1>
                  <p className="muted">A single place for hosting, domains, applications and support.</p>
                </div>
                <button className="primary-button" type="button" onClick={() => openView('plans')}>
                  Explore hosting plans <span>↗</span>
                </button>
              </div>

              <div className="notice" role="status">
                <span className="notice-icon">i</span>
                <div><b>Development preview</b><p>This is the customer portal foundation. No real hosting account, payment or server action is enabled yet.</p></div>
              </div>

              <div className="section-heading"><div><h2>Service overview</h2><p className="muted">Your hosting services will be listed here.</p></div><span className="section-tag">0 ACTIVE SERVICES</span></div>
              <div className="service-grid" id="services">
                {services.map((service) => (
                  <button
                    className="service-card"
                    key={service.title}
                    type="button"
                    onClick={() => openView(service.view)}
                    aria-label={`Open ${service.title}`}
                    style={{ width: '100%', textAlign: 'left', cursor: 'pointer', font: 'inherit' }}
                  >
                    <div className="service-icon">{service.icon}</div>
                    <h3>{service.title}</h3>
                    <p>{service.detail}</p>
                    <span className="coming-label">{service.status}</span>
                  </button>
                ))}
              </div>

              <div className="lower-grid">
                <section className="panel" id="quick-links">
                  <div className="panel-heading"><div><h2>Quick access</h2><p className="muted">Open a tool area in your hosting workspace.</p></div></div>
                  <div className="quick-grid">
                    {quickLinks.map((item) => (
                      <button
                        className="quick-item"
                        type="button"
                        key={item.label}
                        onClick={() => openView(item.view)}
                        style={{ width: '100%', background: '#fff', textAlign: 'left', cursor: 'pointer', font: 'inherit' }}
                      >
                        <span>↗</span>{item.label}<em>Preview</em>
                      </button>
                    ))}
                  </div>
                </section>
                <section className="panel help-panel" id="support">
                  <div className="help-icon">?</div>
                  <h2>Need a hand?</h2>
                  <p className="muted">Support tickets and knowledge-base resources will be available here.</p>
                  <button className="secondary-button" type="button" onClick={() => openView('support')}>
                    Open support centre
                  </button>
                </section>
              </div>
              <footer className="footer"><span>© {new Date().getFullYear()} Connect Hosting Cloud</span><span>Built with security and reliability in mind</span></footer>
            </>
          ) : (
            <>
              <div className="welcome-row">
                <div>
                  <p className="eyebrow">CUSTOMER WORKSPACE</p>
                  <h1>{viewTitles[activeView]}</h1>
                  <p className="muted">{viewDescriptions[activeView]}</p>
                </div>
                <button className="secondary-button" type="button" onClick={() => openView('dashboard')}>
                  ← Back to overview
                </button>
              </div>
              <PlaceholderPanel view={activeView} />
              <footer className="footer"><span>© {new Date().getFullYear()} Connect Hosting Cloud</span><span>Local development preview · No live server operations</span></footer>
            </>
          )}
        </div>
      </section>
    </main>
  );
}
