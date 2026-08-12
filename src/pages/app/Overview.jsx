import { Link } from 'react-router-dom'
import { useApp } from '../../context/AppContext'
import { HealthRing, LineChart, Meter, ShareBar, fmt } from '../../components/charts'
import { StatTile, SeverityBadge, PriorityBadge, PageHead, DemoNote } from '../../components/ui'
import { I } from '../../components/icons'
import { terms } from '../../data/terms'

const pctDelta = (arr) => {
  const a = arr[arr.length - 2]
  const b = arr[arr.length - 1]
  return Math.round(((b - a) / a) * 1000) / 10
}

export default function Overview() {
  const { product: p } = useApp()
  const t = terms(p)
  const rev12 = p.revenueByMonth.reduce((a, b) => a + b, 0)
  const units12 = p.unitsByMonth.reduce((a, b) => a + b, 0)

  return (
    <div className="workspace">
      <PageHead
        title={p.name}
        sub={`${p.category} · $${p.price}${t.isService ? '/mo' : ''} · launched ${p.launched}${p.audience ? ` · for ${p.audience}` : ''} · trailing 12 months (Sep 2025 – Aug 2026)`}
      >
        <Link to="/app/reports" className="btn btn-ghost btn-sm no-print">
          <I.reports size={15} /> View report
        </Link>
      </PageHead>
      <DemoNote product={p} />

      <div className="card">
        <div className="health-hero">
          <div style={{ textAlign: 'center' }}>
            <HealthRing score={p.health.overall} size={132} />
            <div style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 4 }}>Product Health Score</div>
          </div>
          <div className="health-dims">
            {p.health.dims.map((d) => (
              <div className="dim-row" key={d.key}>
                <span className="dim-name">{d.name}</span>
                <Meter value={d.score} />
                <span className="dim-val">{d.score}</span>
              </div>
            ))}
            <p style={{ fontSize: 12.5, color: 'var(--text-muted)' }}>
              Composite of pricing power, sales momentum, customer sentiment and product competitiveness.
            </p>
          </div>
        </div>
      </div>

      <div className="grid grid-kpi">
        <StatTile label="Revenue (12 mo)" value={fmt.money(rev12)} delta={pctDelta(p.revenueByMonth)} vs="vs. last month" trend={p.revenueByMonth} />
        <StatTile
          label={t.isService ? 'Active customers' : 'Units sold (12 mo)'}
          value={fmt.compact(t.isService ? p.unitsByMonth[p.unitsByMonth.length - 1] : units12)}
          delta={pctDelta(p.unitsByMonth)}
          vs="vs. last month"
          trend={p.unitsByMonth}
        />
        <StatTile label="Average rating" value={p.reviews.avg.toFixed(1) + '★'} delta={pctDelta(p.ratingByMonth)} vs="vs. last month" trend={p.ratingByMonth} />
        <StatTile
          label={t.returnsLabel}
          value={p.returnsPctByMonth[p.returnsPctByMonth.length - 1].toFixed(1) + '%'}
          delta={pctDelta(p.returnsPctByMonth)}
          deltaGoodWhenUp={false}
          vs="vs. last month"
          trend={p.returnsPctByMonth}
        />
      </div>

      <div className="grid grid-2">
        <div className="card">
          <div className="card-title">Revenue & {t.unitNoun} trend</div>
          <div className="card-sub">Monthly, trailing 12 months</div>
          <LineChart
            labels={p.months}
            series={[{ name: 'Revenue', data: p.revenueByMonth, color: 'var(--series-1)' }]}
            format={fmt.money}
            height={190}
          />
          <div style={{ height: 10 }} />
          <LineChart
            labels={p.months}
            series={[{ name: t.unitsShort, data: p.unitsByMonth, color: 'var(--series-2)' }]}
            format={fmt.compact}
            height={150}
          />
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          <div className="card">
            <div className="card-title">{t.channelLabel}</div>
            <div className="card-sub">{t.channelSub}</div>
            <ShareBar segments={p.channelMix.map((c) => ({ name: c.name, pct: c.pct }))} />
          </div>
          <div className="card" style={{ flex: 1 }}>
            <div className="card-title">Top gaps</div>
            <div className="card-sub">Ranked by opportunity — <Link to="/app/gaps">see all gaps</Link></div>
            <div className="insight-list">
              {p.gaps.slice(0, 3).map((g) => (
                <div className="insight" key={g.id}>
                  <span className="i-icon" style={{ color: g.severity === 'high' ? 'var(--status-critical)' : 'var(--status-serious)' }}>
                    <I.alert size={16} />
                  </span>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div className="i-title" style={{ display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap' }}>
                      {g.title} <SeverityBadge level={g.severity} />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      <div className="card">
        <div className="card-title">Top recommendations</div>
        <div className="card-sub">
          What to do next, ranked — full rationale in <Link to="/app/reports">Reports</Link>, test them in the{' '}
          <Link to="/app/simulator">Simulator</Link>
        </div>
        <div className="grid grid-3">
          {p.recommendations.slice(0, 3).map((r) => (
            <div className="insight" key={r.title} style={{ flexDirection: 'column', gap: 8 }}>
              <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                <PriorityBadge p={r.priority} />
                <span className="i-title">{r.title}</span>
              </div>
              <p className="i-body">{r.detail}</p>
              <span className="badge badge-good" style={{ alignSelf: 'flex-start' }}>
                <I.spark size={12} /> {r.expected}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
