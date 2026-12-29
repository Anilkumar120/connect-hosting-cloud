const services = [
  { icon: '⌂', title: 'Websites & Hosting', detail: 'Your websites and hosting services will appear here.', status: 'Coming in a later phase' },
  { icon: '◎', title: 'Domains & DNS', detail: 'Manage domains, nameservers and DNS records.', status: 'Coming in a later phase' },
  { icon: '▤', title: 'Databases', detail: 'View and manage databases for your hosting accounts.', status: 'Coming in a later phase' },
  { icon: '⌘', title: 'File Manager & Terminal', detail: 'Secure file management and restricted web terminal.', status: 'Coming in a later phase' },
];

const quickLinks = ['File Manager', 'Terminal', 'WordPress', 'Email Accounts', 'SSL Certificates', 'Backups'];

export default function HomePage() {
  return (
    <main className="shell">
      <aside className="sidebar">
        <a className="brand" href="#home" aria-label="Connect Hosting Cloud home">
          <span className="brand-mark">C</span>
          <span>Connect <b>Hosting Cloud</b></span>
        </a>
        <div className="nav-label">WORKSPACE</div>
        <nav aria-label="Main navigation">
          <a className="nav-item active" href="#dashboard"><span>▦</span> Overview</a>
          <a className="nav-item" href="#services"><span>▣</span> My Services</a>
          <a className="nav-item" href="#domains"><span>◎</span> Domains</a>
          <a className="nav-item" href="#billing"><span>▤</span> Billing</a>
          <a className="nav-item" href="#support"><span>◌</span> Support</a>
        </nav>
        <div className="sidebar-bottom">
          <div className="secure-note"><span className="secure-dot" /> Security-first platform</div>
          <div className="sidebar-version">Foundation preview · Phase 2</div>
        </div>
      </aside>

      <section className="main-area" id="home">
        <header className="topbar">
          <div className="breadcrumb">Customer Portal <span>/</span> Overview</div>
          <div className="topbar-right"><span className="preview-pill">LOCAL PREVIEW</span><div className="avatar">CH</div></div>
        </header>

        <div className="content" id="dashboard">
          <div className="welcome-row">
            <div>
              <p className="eyebrow">YOUR HOSTING WORKSPACE</p>
              <h1>Welcome to Connect Hosting Cloud</h1>
              <p className="muted">A single place for hosting, domains, applications and support.</p>
            </div>
            <button className="primary-button" type="button" disabled title="Ordering will be enabled in a later phase">Explore hosting plans <span>↗</span></button>
          </div>

          <div className="notice" role="status">
            <span className="notice-icon">i</span>
            <div><b>Development preview</b><p>This is the first connected application foundation. No real hosting account, payment or server action is enabled yet.</p></div>
          </div>

          <div className="section-heading"><div><h2>Service overview</h2><p className="muted">Your hosting services will be listed here.</p></div><span className="section-tag">0 ACTIVE SERVICES</span></div>
          <div className="service-grid" id="services">
            {services.map((service) => (
              <article className="service-card" key={service.title}>
                <div className="service-icon">{service.icon}</div>
                <h3>{service.title}</h3>
                <p>{service.detail}</p>
                <span className="coming-label">{service.status}</span>
              </article>
            ))}
          </div>

          <div className="lower-grid">
            <section className="panel" id="quick-links">
              <div className="panel-heading"><div><h2>Quick access</h2><p className="muted">Tools planned for your hosting account.</p></div></div>
              <div className="quick-grid">{quickLinks.map((item) => <div className="quick-item" key={item}><span>↗</span>{item}<em>Planned</em></div>)}</div>
            </section>
            <section className="panel help-panel" id="support">
              <div className="help-icon">?</div>
              <h2>Need a hand?</h2>
              <p className="muted">Support tickets and knowledge-base resources will be available here.</p>
              <button className="secondary-button" disabled title="Support portal will be enabled in a later phase">Open support centre</button>
            </section>
          </div>
          <footer className="footer"><span>© {new Date().getFullYear()} Connect Hosting Cloud</span><span>Built with security and reliability in mind</span></footer>
        </div>
      </section>
    </main>
  );
}
