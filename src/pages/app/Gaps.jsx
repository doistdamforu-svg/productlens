import { Link } from 'react-router-dom'
import { useApp } from '../../context/AppContext'
import { HBars } from '../../components/charts'
import { PageHead, SeverityBadge, PriorityBadge, DemoNote } from '../../components/ui'
import { I } from '../../components/icons'

export default function Gaps() {
  const { product: p } = useApp()

  return (
    <div className="workspace">
      <PageHead
        title="Product Gaps"
        sub="Where the product leaks value — each gap is backed by review, spec and sales evidence, and scored by opportunity (how much closing it is worth)."
      />
      <DemoNote product={p} />

      <div className="card">
        <div className="card-title">Opportunity ranking</div>
        <div className="card-sub">Composite of impact severity, evidence volume and strategic leverage (0–100)</div>
        <HBars
          rows={p.gaps.map((g) => ({ label: g.title, value: g.opportunity }))}
          format={(n) => String(n)}
          labelWidth={200}
        />
      </div>

      <div className="insight-list">
        {p.gaps.map((g, idx) => (
          <div className="card" key={g.id}>
            <div style={{ display: 'flex', gap: 10, alignItems: 'flex-start', flexWrap: 'wrap' }}>
              <span style={{ fontSize: 13, fontWeight: 700, color: 'var(--text-muted)' }}>#{idx + 1}</span>
              <div style={{ flex: 1, minWidth: 220 }}>
                <h3 style={{ fontSize: 15, marginBottom: 6 }}>{g.title}</h3>
                <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 10 }}>
                  <SeverityBadge level={g.severity} />
                  <span className="badge badge-neutral">Effort: {g.effort}</span>
                  <span className="badge badge-neutral">Opportunity {g.opportunity}/100</span>
                </div>
                <p style={{ fontSize: 13.5, color: 'var(--text-secondary)', marginBottom: 6 }}>
                  <b style={{ color: 'var(--text-primary)' }}>Evidence — </b>
                  {g.evidence}
                </p>
                <p style={{ fontSize: 13.5, color: 'var(--text-secondary)' }}>
                  <b style={{ color: 'var(--text-primary)' }}>Impact — </b>
                  {g.impact}
                </p>
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className="card">
        <div className="card-title">Recommended actions</div>
        <div className="card-sub">
          How the top gaps translate into a roadmap — pressure-test them in the <Link to="/app/simulator">What-If Simulator</Link>
        </div>
        <div className="insight-list">
          {p.recommendations.map((r) => (
            <div className="insight" key={r.title}>
              <span className="i-icon" style={{ color: 'var(--accent)' }}>
                <I.spark size={16} />
              </span>
              <div style={{ flex: 1, minWidth: 0 }}>
                <div className="i-title" style={{ display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap' }}>
                  <PriorityBadge p={r.priority} /> {r.title}
                </div>
                <p className="i-body">{r.detail}</p>
                <span className="badge badge-good" style={{ marginTop: 6 }}>
                  {r.expected}
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
