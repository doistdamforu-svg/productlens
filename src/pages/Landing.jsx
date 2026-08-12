import { Link, useNavigate } from 'react-router-dom'
import { I } from '../components/icons'
import { ThemeToggle } from '../components/ui'
import { HealthRing, LineChart, Meter } from '../components/charts'
import { demoProduct } from '../data/demoData'

const FEATURES = [
  { icon: I.target, title: 'Product Health Score', body: 'One 0–100 score across pricing, sales, customer and product signals — see where a product stands at a glance.' },
  { icon: I.gaps, title: 'Gap Analysis', body: 'Evidence-backed product gaps ranked by opportunity, severity and effort — know exactly what to fix first.' },
  { icon: I.voice, title: 'Customer Voice', body: 'Review themes, sentiment and NPS distilled into the complaints that actually move the rating.' },
  { icon: I.scale, title: 'Competitive Position', body: 'Price-to-rating positioning, feature matrices and market share against the field.' },
  { icon: I.simulator, title: 'What-If Simulator', body: 'Model price moves, feature launches and marketing spend before committing a roadmap.' },
  { icon: I.reports, title: 'Decision-Ready Reports', body: 'An executive summary that compiles the whole analysis — printable and shareable.' },
]

const STEPS = [
  { n: '01', title: 'Point it at a product', body: 'Load the demo product or describe your own — the prototype synthesizes a full dataset instantly.' },
  { n: '02', title: 'Read the signals', body: 'Health score, sales trends, review sentiment and competitive gaps land on one dashboard.' },
  { n: '03', title: 'Decide with evidence', body: 'Ranked recommendations and a what-if simulator turn signals into a defensible roadmap.' },
]

function HeroPreview() {
  const p = demoProduct
  return (
    <div className="frame" style={{ padding: 'clamp(14px, 2.5vw, 24px)', textAlign: 'left' }}>
      <div style={{ display: 'flex', gap: 8, alignItems: 'center', marginBottom: 16, fontSize: 12.5, color: 'var(--text-muted)' }}>
        <I.logo size={18} />
        <b style={{ color: 'var(--text-primary)' }}>{p.shortName}</b>
        <span>·</span>
        <span>Overview</span>
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: 'auto 1fr', gap: 'clamp(14px, 3vw, 28px)', alignItems: 'center' }}>
        <div style={{ textAlign: 'center' }}>
          <HealthRing score={p.health.overall} size={110} />
          <div style={{ fontSize: 11.5, color: 'var(--text-muted)', marginTop: 4 }}>Product health</div>
        </div>
        <div style={{ minWidth: 0 }}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8, marginBottom: 14 }}>
            {p.health.dims.map((d) => (
              <div className="dim-row" key={d.key}>
                <span className="dim-name">{d.name}</span>
                <Meter value={d.score} />
                <span className="dim-val">{d.score}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
      <div style={{ marginTop: 6 }}>
        <div style={{ fontSize: 12, fontWeight: 600, color: 'var(--text-secondary)', marginBottom: 4 }}>Monthly revenue</div>
        <LineChart labels={p.months} series={[{ name: 'Revenue', data: p.revenueByMonth, color: 'var(--series-1)' }]} height={150} format={(n) => '$' + (n >= 1000 ? Math.round(n / 1000) + 'K' : n)} />
      </div>
    </div>
  )
}

export default function Landing() {
  const nav = useNavigate()
  return (
    <div className="landing">
      <nav className="landing-nav">
        <span className="brand">
          <I.logo /> ProductLens
        </span>
        <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
          <ThemeToggle />
          <Link to="/app" className="btn btn-ghost btn-sm">Explore demo</Link>
          <button className="btn btn-primary btn-sm" onClick={() => nav('/app/products?analyze=1')}>
            Analyze a product
          </button>
        </div>
      </nav>

      <header className="hero">
        <h1>
          Turn product data into <span className="hl">product decisions</span>
        </h1>
        <p className="lede">
          ProductLens distills sales, pricing, customer voice and competitive signals into a single health score,
          ranked gaps and simulated what-if scenarios — so product teams ship the right fix first.
        </p>
        <div className="hero-ctas">
          <Link to="/app" className="btn btn-primary">
            Explore demo <I.arrowR size={16} />
          </Link>
          <button className="btn btn-ghost" onClick={() => nav('/app/products?analyze=1')}>
            Analyze a product
          </button>
        </div>
        <p style={{ marginTop: 14, fontSize: 12.5, color: 'var(--text-muted)' }}>
          No sign-up. The demo loads the AeroPulse X1 gaming mouse with realistic simulated data.
        </p>
      </header>

      <div className="hero-shot">
        <HeroPreview />
      </div>

      <section className="section">
        <h2>Everything a product decision needs, on one screen</h2>
        <p className="section-sub">Built for product managers, analysts and founders who work from evidence, not gut feel.</p>
        <div className="feature-grid">
          {FEATURES.map((f) => (
            <div className="card feature-card" key={f.title}>
              <div className="f-icon">
                <f.icon size={19} />
              </div>
              <h3>{f.title}</h3>
              <p>{f.body}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="section" style={{ paddingTop: 0 }}>
        <h2>From raw signals to a roadmap in three steps</h2>
        <p className="section-sub">A demo-first workflow — explore everything before entering a single data point.</p>
        <div className="steps">
          {STEPS.map((s) => (
            <div className="card step" key={s.n}>
              <span className="step-n">{s.n}</span>
              <h3 style={{ fontSize: 15.5, marginBottom: 6 }}>{s.title}</h3>
              <p style={{ fontSize: 13.5, color: 'var(--text-secondary)' }}>{s.body}</p>
            </div>
          ))}
        </div>
      </section>

      <div className="cta-band">
        <h2>See what your product is telling you</h2>
        <p>Open the demo workspace — full dashboard, gaps, customer voice, competition and simulator.</p>
        <Link to="/app" className="btn btn-primary" style={{ padding: '12px 26px', fontSize: 15 }}>
          Explore the demo <I.arrowR size={16} />
        </Link>
      </div>

      <footer className="landing-footer">
        ProductLens — Product Intelligence prototype · All data is simulated · Built as a responsive web application
      </footer>
    </div>
  )
}
