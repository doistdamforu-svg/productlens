import { Sparkline } from './charts'
import { I } from './icons'
import { useApp } from '../context/AppContext'

export function ThemeToggle() {
  const { theme, setTheme } = useApp()
  const resolvedDark =
    theme === 'dark' || (theme === 'system' && window.matchMedia('(prefers-color-scheme: dark)').matches)
  return (
    <button
      className="icon-btn"
      onClick={() => setTheme(resolvedDark ? 'light' : 'dark')}
      aria-label={resolvedDark ? 'Switch to light mode' : 'Switch to dark mode'}
      title={resolvedDark ? 'Light mode' : 'Dark mode'}
    >
      {resolvedDark ? <I.sun /> : <I.moon />}
    </button>
  )
}

export function StatTile({ label, value, delta, deltaGoodWhenUp = true, vs = 'vs. prior period', trend }) {
  const up = delta !== undefined && delta >= 0
  const good = delta !== undefined && (up ? deltaGoodWhenUp : !deltaGoodWhenUp)
  return (
    <div className="card stat-tile">
      <span className="st-label">{label}</span>
      <span className="st-value">{value}</span>
      <div className="st-foot">
        <span>
          {delta !== undefined && (
            <span className={`delta ${good ? 'up' : 'down'}`}>
              {up ? '▲' : '▼'} {Math.abs(delta)}%
            </span>
          )}{' '}
          <span className="st-vs">{vs}</span>
        </span>
        {trend && <Sparkline data={trend} />}
      </div>
    </div>
  )
}

export function SeverityBadge({ level }) {
  const map = {
    high: ['badge-high', 'High'],
    medium: ['badge-medium', 'Medium'],
    low: ['badge-low', 'Low'],
  }
  const [cls, label] = map[level] || map.low
  return (
    <span className={`badge ${cls}`}>
      <I.alert size={12} /> {label}
    </span>
  )
}

export function PriorityBadge({ p }) {
  const cls = p === 'P0' ? 'badge-high' : p === 'P1' ? 'badge-medium' : 'badge-neutral'
  return <span className={`badge ${cls}`}>{p}</span>
}

export function BoolCell({ v }) {
  return v ? (
    <span style={{ color: 'var(--delta-good)', display: 'inline-flex', alignItems: 'center', gap: 4 }}>
      <I.check size={14} /> Yes
    </span>
  ) : (
    <span style={{ color: 'var(--text-muted)', display: 'inline-flex', alignItems: 'center', gap: 4 }}>
      <I.x size={14} /> No
    </span>
  )
}

export function Stars({ value }) {
  const full = Math.round(value)
  return (
    <span className="stars" aria-label={`${value} out of 5 stars`}>
      {'★'.repeat(full)}
      <span style={{ opacity: 0.3 }}>{'★'.repeat(5 - full)}</span>
    </span>
  )
}

export function PageHead({ title, sub, children }) {
  return (
    <div className="page-head" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 12, flexWrap: 'wrap' }}>
      <div>
        <h2>{title}</h2>
        {sub && <p>{sub}</p>}
      </div>
      {children}
    </div>
  )
}

export function DemoNote({ product }) {
  if (!product.generated) return null
  return (
    <div
      className="card"
      style={{ padding: '10px 14px', fontSize: 12.5, color: 'var(--text-secondary)', background: 'var(--accent-wash)', border: '1px solid transparent' }}
    >
      Simulated analysis — figures for “{product.name}” are synthesized from your inputs for prototyping, not real market data.
    </div>
  )
}
