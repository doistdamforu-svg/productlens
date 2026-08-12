import { useApp } from '../../context/AppContext'
import { Scatter, ShareBar, fmt } from '../../components/charts'
import { PageHead, BoolCell, DemoNote } from '../../components/ui'

export default function Competition() {
  const { product: p } = useApp()
  const comps = p.competitors
  const shareUsed = comps.reduce((a, c) => a + c.share, 0)
  const shareSegments = [
    ...comps.map((c) => ({ name: c.name + (c.us ? ' (you)' : ''), pct: c.share })),
    ...(shareUsed < 100 ? [{ name: 'Other', pct: 100 - shareUsed, other: true }] : []),
  ]

  return (
    <div className="workspace">
      <PageHead
        title="Competition"
        sub="Where the product sits in the field — price-to-rating position, market share, and (for the demo product) a spec-level feature matrix."
      />
      <DemoNote product={p} />

      <div className="grid grid-2">
        <div className="card">
          <div className="card-title">Price vs. rating position</div>
          <div className="card-sub">Up and to the left is winning — your product highlighted</div>
          <Scatter
            points={comps.map((c) => ({ name: c.name, x: c.price, y: c.rating, us: c.us }))}
            xLabel="Street price"
            yLabel="Rating"
            formatX={(n) => '$' + Math.round(n)}
            formatY={(n) => n.toFixed(1) + '★'}
            height={280}
          />
        </div>
        <div className="card">
          <div className="card-title">Estimated market share</div>
          <div className="card-sub">Segment share of units, trailing 12 months</div>
          <ShareBar segments={shareSegments} />
          <div style={{ height: 18 }} />
          <div className="table-wrap">
            <table className="data">
              <thead>
                <tr>
                  <th>Product</th>
                  <th className="num">Price</th>
                  <th className="num">Rating</th>
                  <th className="num">Reviews</th>
                </tr>
              </thead>
              <tbody>
                {comps.map((c) => (
                  <tr key={c.name} style={c.us ? { background: 'var(--accent-wash)' } : undefined}>
                    <td style={{ fontWeight: c.us ? 700 : 400 }}>{c.name}{c.us ? ' (you)' : ''}</td>
                    <td className="num">${c.price.toFixed(2)}</td>
                    <td className="num">{c.rating.toFixed(1)}★</td>
                    <td className="num">{fmt.full(c.reviews)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {p.featureLabels && (
        <div className="card">
          <div className="card-title">Feature matrix</div>
          <div className="card-sub">Spec-level comparison — best value per row in bold</div>
          <div className="table-wrap">
            <table className="data">
              <thead>
                <tr>
                  <th>Feature</th>
                  {comps.map((c) => (
                    <th key={c.name} className="num" style={c.us ? { color: 'var(--accent)' } : undefined}>
                      {c.name}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {p.featureLabels.map((f) => {
                  const vals = comps.map((c) => c[f.key])
                  const best = f.bool
                    ? true
                    : f.betterLow
                      ? Math.min(...vals)
                      : Math.max(...vals)
                  return (
                    <tr key={f.key}>
                      <td style={{ fontWeight: 600 }}>{f.name}</td>
                      {comps.map((c) => {
                        const v = c[f.key]
                        const isBest = f.bool ? v === true : v === best
                        return (
                          <td
                            key={c.name}
                            className="num"
                            style={{
                              fontWeight: isBest ? 700 : 400,
                              background: c.us ? 'var(--accent-wash)' : undefined,
                            }}
                          >
                            {f.bool ? <BoolCell v={v} /> : `${fmt.full(v)}${f.unit ? ' ' + f.unit : ''}`}
                          </td>
                        )
                      })}
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  )
}
