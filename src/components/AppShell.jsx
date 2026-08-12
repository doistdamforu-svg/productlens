import { useState } from 'react'
import { NavLink, Outlet, useLocation } from 'react-router-dom'
import { useApp } from '../context/AppContext'
import { I } from './icons'
import { ThemeToggle } from './ui'
import AnalyzeModal from './AnalyzeModal'

const NAV = [
  { to: '/app', label: 'Overview', icon: I.overview, end: true },
  { to: '/app/products', label: 'Products', icon: I.products },
  { to: '/app/analysis', label: 'Analysis', icon: I.analysis },
  { to: '/app/gaps', label: 'Gaps', icon: I.gaps },
  { to: '/app/customers', label: 'Customers', icon: I.customers },
  { to: '/app/competition', label: 'Competition', icon: I.competition },
  { to: '/app/simulator', label: 'Simulator', icon: I.simulator },
  { to: '/app/reports', label: 'Reports', icon: I.reports },
]

const MOBILE_NAV = [NAV[0], NAV[2], NAV[3], NAV[6], NAV[7]]

const TITLES = {
  '/app': 'Overview',
  '/app/products': 'Products',
  '/app/analysis': 'Product Analysis',
  '/app/gaps': 'Product Gaps',
  '/app/customers': 'Customer Voice',
  '/app/competition': 'Competition',
  '/app/simulator': 'What-If Simulator',
  '/app/reports': 'Reports',
}

export default function AppShell() {
  const { product, products, setCurrentId } = useApp()
  const [drawer, setDrawer] = useState(false)
  const [switcher, setSwitcher] = useState(false)
  const [analyzeOpen, setAnalyzeOpen] = useState(false)
  const loc = useLocation()

  return (
    <div className="app-shell">
      <aside className={`sidebar ${drawer ? 'open' : ''}`}>
        <div className="sidebar-head">
          <NavLink to="/" className="brand">
            <I.logo /> ProductLens
          </NavLink>
          <button className="icon-btn" style={{ display: drawer ? undefined : 'none' }} onClick={() => setDrawer(false)} aria-label="Close menu">
            <I.close />
          </button>
        </div>
        <nav>
          {NAV.map((n) => (
            <NavLink
              key={n.to}
              to={n.to}
              end={n.end}
              className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
              onClick={() => setDrawer(false)}
            >
              <n.icon /> {n.label}
            </NavLink>
          ))}
        </nav>
        <div className="sidebar-foot">Prototype · simulated data</div>
      </aside>

      {drawer && <div className="scrim show" onClick={() => setDrawer(false)} />}

      <div className="app-main">
        <header className="topbar">
          <button className="icon-btn sidebar-toggle" onClick={() => setDrawer(true)} aria-label="Open menu" style={{ display: 'none' }}>
            <I.menu />
          </button>
          <span className="page-title">{TITLES[loc.pathname] || 'ProductLens'}</span>

          <div style={{ position: 'relative' }}>
            <button className="product-switch" onClick={() => setSwitcher((s) => !s)}>
              <I.products size={15} />
              <span className="p-name">{product.shortName || product.name}</span>
              <I.chevD size={14} />
            </button>
            {switcher && (
              <>
                <div style={{ position: 'fixed', inset: 0, zIndex: 25 }} onClick={() => setSwitcher(false)} />
                <div
                  className="card"
                  style={{ position: 'absolute', right: 0, top: 'calc(100% + 6px)', zIndex: 30, minWidth: 240, padding: 8, display: 'flex', flexDirection: 'column', gap: 2 }}
                >
                  {products.map((p) => (
                    <button
                      key={p.id}
                      className="nav-link"
                      style={{ border: 'none', background: p.id === product.id ? 'var(--accent-wash)' : 'transparent', cursor: 'pointer', textAlign: 'left', width: '100%' }}
                      onClick={() => {
                        setCurrentId(p.id)
                        setSwitcher(false)
                      }}
                    >
                      <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{p.name}</span>
                    </button>
                  ))}
                  <button
                    className="nav-link"
                    style={{ border: 'none', background: 'transparent', cursor: 'pointer', width: '100%', color: 'var(--accent)' }}
                    onClick={() => {
                      setSwitcher(false)
                      setAnalyzeOpen(true)
                    }}
                  >
                    <I.plus size={15} /> Analyze a product
                  </button>
                </div>
              </>
            )}
          </div>

          <ThemeToggle />
        </header>

        <Outlet context={{ openAnalyze: () => setAnalyzeOpen(true) }} />
      </div>

      <nav className="mobile-nav">
        {MOBILE_NAV.map((n) => (
          <NavLink key={n.to} to={n.to} end={n.end} className={({ isActive }) => (isActive ? 'active' : '')}>
            <n.icon size={19} />
            {n.label}
          </NavLink>
        ))}
      </nav>

      {analyzeOpen && <AnalyzeModal onClose={() => setAnalyzeOpen(false)} />}

      <style>{`@media (max-width: 1024px) { .sidebar-toggle { display: inline-flex !important; } }`}</style>
    </div>
  )
}
