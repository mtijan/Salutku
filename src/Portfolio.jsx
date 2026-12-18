import { useEffect, useId, useLayoutEffect, useRef, useState } from 'react'
import { BrowserRouter, Link, Route, Routes, useLocation } from 'react-router-dom'
import { ArrowRight, ArrowUp, ArrowUpRight, Check, Copy, Menu, Moon, Sun, X } from 'lucide-react'
import { copy } from './copy'
import { projectCopy } from './projectCopy'
import { ProjectReader, ProjectStory } from './Project'
import Simulator from './Simulator'
import mark from './assets/mark.svg'
import './portfolio.css'
import './simulator.css'
import './project.css'

const RBAC_MATRIX = {
  super_admin: ['full', 'full', 'yes', 'yes', 'yes'],
  admin: ['full', 'full', 'yes', 'no', 'no'],
  admin_keuangan: ['read', 'full', 'yes', 'no', 'no'],
  admin_akademik: ['full', 'read', 'no', 'no', 'no'],
  viewer: ['read', 'read', 'no', 'no', 'no'],
}

const RBAC_ROLES = Object.keys(RBAC_MATRIX)

function toneForPermission(value) {
  if (value === 'full' || value === 'yes') return 'paid'
  if (value === 'read') return 'partial'
  return 'neutral'
}

function usePreference(name, values) {
  const key = 'salutku-portfolio-' + name
  const [value, update] = useState(() => {
    try {
      const saved = localStorage.getItem(key)
      if (values.includes(saved)) return saved
    } catch {
      /* Storage is optional. */
    }
    return values[0]
  })
  function change(next) {
    update(next)
    try {
      localStorage.setItem(key, next)
    } catch {
      /* Keep in-memory preference. */
    }
  }
  return [value, change]
}

function GitHubLink({ className }) {
  return (
    <a
      className={className}
      href="https://github.com/mtijan/Salut-Cek-Pembayaran"
      target="_blank"
      rel="noopener noreferrer"
    >
      GitHub <ArrowUpRight size={15} aria-hidden="true" />
    </a>
  )
}

function RbacMatrix({ bento }) {
  const uid = useId()
  const [role, setRole] = useState('super_admin')
  const tabRefs = useRef({})
  const perms = RBAC_MATRIX[role]

  function handleKeyDown(event, index) {
    const keys = ['ArrowLeft', 'ArrowRight', 'Home', 'End']
    if (!keys.includes(event.key)) return
    event.preventDefault()
    const nextIndex =
      event.key === 'ArrowRight'
        ? (index + 1) % RBAC_ROLES.length
        : event.key === 'ArrowLeft'
          ? (index - 1 + RBAC_ROLES.length) % RBAC_ROLES.length
          : event.key === 'Home'
            ? 0
            : RBAC_ROLES.length - 1
    const nextRole = RBAC_ROLES[nextIndex]
    setRole(nextRole)
    tabRefs.current[nextRole]?.focus()
  }

  return (
    <>
      <div className="preset-row rbac-roles" role="tablist" aria-label={bento.rbacAria}>
        {RBAC_ROLES.map((item, index) => (
          <button
            key={item}
            ref={el => { tabRefs.current[item] = el }}
            id={`${uid}-rbac-${item}`}
            type="button"
            role="tab"
            className="chip"
            tabIndex={role === item ? 0 : -1}
            aria-selected={role === item}
            aria-controls={`${uid}-rbac-panel`}
            onClick={() => setRole(item)}
            onKeyDown={event => handleKeyDown(event, index)}
          >
            {item}
          </button>
        ))}
      </div>
      <div
        id={`${uid}-rbac-panel`}
        role="tabpanel"
        aria-labelledby={`${uid}-rbac-${role}`}
        aria-live="polite"
      >
        <div className="table-wrap">
          <table className="data-table data-table-compact">
            <thead>
              <tr>
                {bento.rbacCols.map(col => (
                  <th key={col} scope="col">{col}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              <tr>
                {perms.map((perm, idx) => (
                  <td key={bento.rbacCols[idx]}>
                    <span className={`badge badge-${toneForPermission(perm)}`}>
                      {bento.rbacValues[perm]}
                    </span>
                  </td>
                ))}
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </>
  )
}

function Home({ t, language, p }) {
  const b = t.bento
  return (
    <>
      <section className="hero">
        <h1 tabIndex={-1}>{t.title}</h1>
        <p className="intro">{t.intro}</p>
        <div className="hero-actions">
          <Link className="btn btn-primary btn-lg" to="/demo">
            {t.heroCta} <ArrowRight size={17} aria-hidden="true" />
          </Link>
          <Link className="btn btn-secondary btn-lg" to="/case-study">
            {t.read}
          </Link>
        </div>
      </section>

      <Simulator t={t} language={language} />

      <section className="bento-section" id="architecture" aria-labelledby="arch-heading" tabIndex={-1}>
        <div className="sec-head">
          <span className="sec-kicker">{t.archKicker}</span>
          <h2 id="arch-heading">{t.archTitle}</h2>
          <p>{t.archSub}</p>
          <div className="sec-links">
            <Link className="inline-link" to="/case-study#architecture">
              {t.explore} <ArrowRight size={16} aria-hidden="true" />
            </Link>
            <Link className="inline-link" to="/project/diagrams#D2">
              {t.viewDiagram} <ArrowRight size={16} aria-hidden="true" />
            </Link>
          </div>
        </div>

        <div className="bento">
          <article className="cell span-7">
            <div>
              <span className="cell-code">{b.importCode}</span>
              <h3>{b.importTitle}</h3>
              <p>{b.importDesc}</p>
            </div>
            <pre className="code-block">
              <span className="kw">BEGIN IMMEDIATE</span>;{'\n'}
              -- re-verify key (044000101, &apos;2026.2&apos;, &apos;UKT BRIVA&apos;){'\n'}
              result =&gt; <span className="ok">EXISTING_BILL_IN_PERIOD</span> (0 rows overwritten)
            </pre>
          </article>

          <article className="cell span-5">
            <div>
              <span className="cell-code">{b.idempCode}</span>
              <h3>{b.idempTitle}</h3>
              <p>
                {b.idempDescBefore}
                <code className="inline-code">Idempotency-Key</code>
                {b.idempDescMid}
                <code className="inline-code">payment_requests</code>
                {b.idempDescAfter}
              </p>
            </div>
            <pre className="code-block">
              POST /api/admin/bills/104/payments{'\n'}
              <span className="kw">Idempotency-Key:</span> ik_8f91c2{'\n'}
              200 OK · <span className="ok">replayed: true</span>
            </pre>
          </article>

          <article className="cell span-5">
            <div>
              <span className="cell-code">{b.rbacCode}</span>
              <h3>{b.rbacTitle}</h3>
              <RbacMatrix bento={b} />
            </div>
          </article>

          <article className="cell span-7">
            <div>
              <span className="cell-code">{b.stackCode}</span>
              <h3>{b.stackTitle}</h3>
              <dl className="spec-rows">
                {b.stackRows.map(([label, desc, count]) => (
                  <div className="spec-row" key={label}>
                    <dt>{label}</dt>
                    <dd>{desc}</dd>
                    <span>{count}</span>
                  </div>
                ))}
              </dl>
            </div>
          </article>
        </div>
      </section>

      <section aria-labelledby="docs-heading">
        <div className="sec-head">
          <span className="sec-kicker">{t.docsKicker}</span>
          <h2 id="docs-heading">{t.docsTitle}</h2>
          <p>{t.docsSub}</p>
          <div className="sec-links">
            <Link className="inline-link" to="/project">
              {p.storyLink} <ArrowRight size={16} aria-hidden="true" />
            </Link>
          </div>
        </div>

        <div className="docs-grid">
          {t.docsTiles.map(tile => (
            <Link key={tile.key} className="doc-tile" to={'/project/' + tile.key}>
              <div className="doc-tile-head">
                <code>{tile.code}</code>
                <ArrowRight size={15} aria-hidden="true" />
              </div>
              <strong>{tile.title}</strong>
              <span>{tile.meta}</span>
            </Link>
          ))}
        </div>
      </section>
    </>
  )
}

function LiveDemoCard({ live }) {
  const [copied, setCopied] = useState(false)
  const timerRef = useRef(null)

  useEffect(() => {
    return () => clearTimeout(timerRef.current)
  }, [])

  async function copyNim() {
    try {
      await navigator.clipboard.writeText(live.nim)
    } catch {
      /* Clipboard may be unavailable in insecure contexts. */
    }
    setCopied(true)
    clearTimeout(timerRef.current)
    timerRef.current = setTimeout(() => setCopied(false), 1800)
  }

  return (
    <aside className="live-demo-card" aria-labelledby="live-demo-heading">
      <div className="live-demo-copy">
        <span className="badge badge-paid">{live.badge}</span>
        <h2 id="live-demo-heading">{live.title}</h2>
        <p>{live.desc}</p>
      </div>
      <div className="live-demo-actions">
        <div className="live-demo-nim">
          <span>{live.nimLabel}</span>
          <code className="mono">{live.nim}</code>
          <button type="button" className="btn btn-ghost btn-sm" onClick={copyNim}>
            {copied ? <Check size={14} aria-hidden="true" /> : <Copy size={14} aria-hidden="true" />}
            {copied ? live.copied : live.copy}
          </button>
        </div>
        <a
          className="btn btn-primary"
          href={live.url}
          target="_blank"
          rel="noopener noreferrer"
        >
          {live.open} <ArrowUpRight size={16} aria-hidden="true" />
        </a>
      </div>
    </aside>
  )
}

function Study({ t, p }) {
  return (
    <article className="study">
      <div className="page-head">
        <span className="sec-kicker">{t.study} / SALUTKU</span>
        <h1 tabIndex={-1}>{t.heading}</h1>
        <p className="intro">{t.problem}</p>
      </div>
      <div className="reader-body">
        <aside className="reader-toc" aria-label={t.studyChapters}>
          <strong>{t.studyChapters}</strong>
          {t.sections.map(([id, title], index) => (
            <Link key={id} to={'#' + id}>
              <span>0{index + 1}</span>
              {title}
            </Link>
          ))}
        </aside>
        <div className="reader-content">
          {t.sections.map(([id, title, paragraph], index) => (
            <section key={id} id={id} tabIndex={-1}>
              <h2>
                <Link to={'#' + id}>0{index + 1}</Link>
                {title}
              </h2>
              <p>{paragraph}</p>
            </section>
          ))}
          <div className="page-footer-nav">
            <Link className="btn btn-primary" to="/demo">
              {t.heroCta} <ArrowRight size={16} aria-hidden="true" />
            </Link>
            <Link className="btn btn-secondary" to="/project#docs">
              {p.index} <ArrowRight size={16} aria-hidden="true" />
            </Link>
          </div>
        </div>
      </div>
    </article>
  )
}

function PublicSite() {
  const [language, setLanguage] = usePreference('language', ['id', 'en'])
  const [theme, setTheme] = usePreference('theme', ['dark', 'light'])
  const dark = theme === 'dark'
  const t = copy[language]
  const p = projectCopy[language]
  const { pathname, hash } = useLocation()
  const path = pathname.replace(/\/+$/, '') || '/'
  const previous = useRef(null)
  const drawerRef = useRef(null)

  const projectTitles = Object.fromEntries(
    Object.entries(p.docs).map(([key, [title]]) => ['/project/' + key, title]),
  )
  const pageTitle =
    {
      '/': t.pageTitleHome,
      '/demo': t.simulator,
      '/case-study': t.study,
      '/project': p.storyTitle,
      ...projectTitles,
    }[path] || t.notFound

  useLayoutEffect(() => {
    document.documentElement.lang = language
    document.documentElement.dataset.theme = theme
    document.title = 'SALUTKU · ' + pageTitle
  }, [language, theme, pageTitle])

  useEffect(() => {
    if (drawerRef.current?.open) drawerRef.current.close()
    const changed = previous.current !== null && previous.current !== path + hash
    previous.current = path + hash
    const target = hash && document.getElementById(hash.slice(1))
    if (changed) (target || document.querySelector('h1'))?.focus({ preventScroll: true })
    if (target) target.scrollIntoView()
    else if (changed) window.scrollTo(0, 0)
  }, [path, hash])

  const links = [
    ['/', t.overview],
    ['/demo', t.demo],
    ['/project#docs', t.docs],
    ['/case-study', t.study],
  ]

  const activeRoute =
    path === '/project' || projectTitles[path]
      ? '/project#docs'
      : path

  return (
    <div className="portfolio" data-theme={theme} id="top" tabIndex={-1}>
      <div className="grid-bg" aria-hidden="true" />
      <a className="skip" href="#main">{t.skip}</a>

      <header className="site-header">
        <div className="wrap header-inner">
          <Link className="brand" to="/" aria-label={'SALUTKU · ' + t.overview}>
            <img className="brand-mark" src={mark} width="28" height="28" alt="" />
            <span>SALUTKU</span>
          </Link>

          <nav className="site-nav" aria-label={t.nav}>
            {links.map(([url, label]) => (
              <Link
                key={url}
                to={url}
                className="nav-link"
                aria-current={activeRoute === url ? 'page' : undefined}
              >
                {label}
              </Link>
            ))}
          </nav>

          <div className="preferences">
            <button
              type="button"
              className="btn btn-ghost btn-sm language language-btn"
              aria-label={'ID / EN · ' + t.language}
              onClick={() => setLanguage(language === 'id' ? 'en' : 'id')}
            >
              <span aria-current={language === 'id' ? 'true' : undefined}>ID</span>
              {' / '}
              <span aria-current={language === 'en' ? 'true' : undefined}>EN</span>
            </button>
            <button
              type="button"
              className="btn btn-ghost btn-icon scheme"
              onClick={() => setTheme(dark ? 'light' : 'dark')}
              aria-label={dark ? t.toggleLight : t.toggleDark}
              title={dark ? t.toggleLight : t.toggleDark}
            >
              {dark ? <Sun size={18} aria-hidden="true" /> : <Moon size={18} aria-hidden="true" />}
            </button>
            <GitHubLink className="btn btn-ghost btn-sm hide-tablet" />
            <Link className="btn btn-primary btn-sm hide-mobile" to="/demo">
              {t.tryDemo}
            </Link>
            <button
              type="button"
              className="btn btn-secondary btn-icon mobile-menu-btn"
              aria-label={t.openMenu}
              aria-haspopup="dialog"
              onClick={() => drawerRef.current?.showModal()}
            >
              <Menu size={18} aria-hidden="true" />
            </button>
          </div>
        </div>
      </header>

      <main id="main" className="wrap site-main" tabIndex={-1}>
        <Routes>
          <Route path="/" element={<Home t={t} language={language} p={p} />} />
          <Route
            path="/demo"
            element={
              <div className="demo-page">
                <div className="page-head">
                  <span className="sec-kicker">{t.simulator}</span>
                  <h1 tabIndex={-1}>{t.simulatorHeading}</h1>
                  <p className="intro">{t.guide}</p>
                </div>
                <Simulator t={t} language={language} flat showEdgeBar />
                <LiveDemoCard live={t.liveDemo} />
                <div className="page-footer-nav">
                  <Link className="inline-link" to="/">
                    {t.back} <ArrowRight size={16} aria-hidden="true" />
                  </Link>
                </div>
              </div>
            }
          />
          <Route path="/project" element={<ProjectStory p={p} t={t} />} />
          {Object.keys(p.docs).map(kind => (
            <Route
              key={kind}
              path={'/project/' + kind}
              element={<ProjectReader p={p} kind={kind} language={language} />}
            />
          ))}
          <Route path="/case-study" element={<Study t={t} p={p} />} />
          <Route
            path="*"
            element={
              <section className="not-found">
                <span className="sec-kicker">404</span>
                <h1 tabIndex={-1}>{t.notFound}</h1>
                <p>{t.notFoundDesc}</p>
                <div className="hero-actions">
                  <Link className="btn btn-primary" to="/">
                    {t.back} <ArrowRight size={16} aria-hidden="true" />
                  </Link>
                  <Link className="btn btn-secondary" to="/demo">
                    {t.tryDemo}
                  </Link>
                </div>
              </section>
            }
          />
        </Routes>
      </main>

      <footer className="wrap site-footer">
        <div className="footer-inner">
          <div className="footer-brand">
            <img src={mark} width="24" height="24" alt="" />
            <span>{t.by}</span>
          </div>
          <div className="footer-links">
            <Link to="/project#docs">{t.docs}</Link>
            <GitHubLink />
            <a href="#top">
              {t.top} <ArrowUp size={15} aria-hidden="true" />
            </a>
          </div>
        </div>
      </footer>

      <dialog ref={drawerRef} className="mobile-drawer" aria-label={t.nav}>
        <div className="drawer-head">
          <strong>SALUTKU</strong>
          <form method="dialog">
            <button type="submit" className="btn btn-ghost btn-icon" aria-label={t.closeMenu}>
              <X size={18} aria-hidden="true" />
            </button>
          </form>
        </div>
        <div className="drawer-body">
          {links.map(([url, label]) => (
            <Link
              key={url}
              to={url}
              className="nav-link"
              aria-current={activeRoute === url ? 'page' : undefined}
              onClick={() => drawerRef.current?.close()}
            >
              {label}
            </Link>
          ))}
          <div className="drawer-divider" />
          <Link
            className="btn btn-primary"
            to="/demo"
            onClick={() => drawerRef.current?.close()}
          >
            {t.heroCta} <ArrowRight size={16} aria-hidden="true" />
          </Link>
          <GitHubLink className="btn btn-secondary" />
        </div>
      </dialog>
    </div>
  )
}

export default function Portfolio() {
  return (
    <BrowserRouter>
      <PublicSite />
    </BrowserRouter>
  )
}
