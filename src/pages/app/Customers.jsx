import { useApp } from '../../context/AppContext'
import { DivergingBars, HBars, LineChart, fmt } from '../../components/charts'
import { PageHead, StatTile, Stars, DemoNote } from '../../components/ui'

export default function Customers() {
  const { product: p } = useApp()
  const r = p.reviews
  const totalDist = r.distribution.reduce((a, d) => a + d.count, 0)

  return (
    <div className="workspace">
      <PageHead
        title="Customer Voice"
        sub="What buyers actually say — review themes ranked by sentiment, the rating distribution, and the NPS trajectory."
      />
      <DemoNote product={p} />

      <div className="grid grid-kpi">
        <StatTile label="Total reviews" value={fmt.compact(r.count)} vs="all channels" />
        <StatTile label="Average rating" value={r.avg.toFixed(1) + '★'} vs="trailing 12 months" />
        <StatTile label="NPS" value={String(r.nps)} delta={Math.round((r.npsTrend[11] - r.npsTrend[0]) * 10) / 10 } vs="vs. 12 months ago" trend={r.npsTrend} />
        <StatTile
          label="5★ share"
          value={Math.round((r.distribution[0].count / totalDist) * 100) + '%'}
          vs={`${fmt.full(r.distribution[0].count)} five-star reviews`}
        />
      </div>

      {p.sources && (
        <div className="card">
          <div className="card-title">Feedback by source</div>
          <div className="card-sub">
            {p.isDemo ? 'Simulated gathering across the channels where the product is reviewed' : 'Gathered from the sources you selected (simulated in this prototype)'}
          </div>
          <div className="grid grid-2" style={{ alignItems: 'start' }}>
            <HBars
              rows={p.sources.map((s) => ({ label: s.name, value: s.reviews }))}
              format={fmt.compact}
              labelWidth={140}
            />
            <div className="table-wrap">
              <table className="data">
                <thead>
                  <tr>
                    <th>Source</th>
                    <th className="num">Rating</th>
                    <th>Praise</th>
                    <th>Top complaint</th>
                  </tr>
                </thead>
                <tbody>
                  {p.sources.map((s) => (
                    <tr key={s.name}>
                      <td style={{ fontWeight: 600 }}>{s.name}</td>
                      <td className="num">{s.rating.toFixed(1)}★</td>
                      <td style={{ color: 'var(--text-secondary)' }}>{s.highlight}</td>
                      <td style={{ color: 'var(--text-secondary)' }}>{s.complaint}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      <div className="grid grid-2">
        <div className="card">
          <div className="card-title">Theme sentiment</div>
          <div className="card-sub">Share of mentions per review theme — hover for the full split</div>
          <DivergingBars
            rows={r.themes.map((t) => ({ label: t.name, pos: t.pos, neu: t.neu, neg: t.neg }))}
            labelWidth={150}
          />
        </div>
        <div className="card">
          <div className="card-title">Rating distribution</div>
          <div className="card-sub">{fmt.full(totalDist)} reviews by star rating</div>
          <HBars
            rows={r.distribution.map((d) => ({ label: '★'.repeat(d.stars), value: d.count }))}
            format={fmt.compact}
            labelWidth={90}
          />
          <div style={{ height: 14 }} />
          <div className="card-title">NPS trend</div>
          <LineChart
            labels={p.months}
            series={[{ name: 'NPS', data: r.npsTrend, color: 'var(--series-1)' }]}
            format={(n) => String(Math.round(n))}
            yMin={Math.min(...r.npsTrend) - 5}
            height={140}
          />
        </div>
      </div>

      <div className="card">
        <div className="card-title">Voice of the customer</div>
        <div className="card-sub">Representative quotes from the loudest themes</div>
        <div className="grid grid-3">
          {r.quotes.map((q, i) => (
            <div className="insight quote-card" key={i}>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 8, minWidth: 0 }}>
                <p className="q-text">“{q.text}”</p>
                <div className="q-meta">
                  <Stars value={q.stars} />
                  <span className="badge badge-neutral">{q.theme}</span>
                  <span>{q.source}</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
