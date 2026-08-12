import { useMemo, useState } from 'react'
import { useApp } from '../../context/AppContext'
import { LineChart, fmt } from '../../components/charts'
import { PageHead, DemoNote } from '../../components/ui'
import { I } from '../../components/icons'
import { terms } from '../../data/terms'

// Feature levers: demo product gets its real roadmap; generated products get their top gaps
function leversFor(p) {
  if (p.isDemo) {
    return [
      { id: 'battery', name: 'Battery-first hardware revision (90h+)', cost: 6.4, unitsBoost: 0.14, ratingBoost: 0.25, healthBoost: 9 },
      { id: 'polling', name: '4K polling dongle accessory', cost: 1.2, unitsBoost: 0.06, ratingBoost: 0.05, healthBoost: 5 },
      { id: 'software', name: 'Software stability + macOS beta', cost: 0.8, unitsBoost: 0.04, ratingBoost: 0.15, healthBoost: 4 },
      { id: 'buildqa', name: 'Side-button assembly fix', cost: 0.4, unitsBoost: 0.02, ratingBoost: 0.08, healthBoost: 2 },
    ]
  }
  return p.gaps.slice(0, 4).map((g, i) => ({
    id: g.id,
    name: `Close: ${g.title}`,
    cost: Math.round(p.cost * (0.05 + i * 0.04) * 10) / 10,
    unitsBoost: 0.1 - i * 0.02,
    ratingBoost: 0.18 - i * 0.04,
    healthBoost: Math.max(2, Math.round(g.opportunity / 11)),
  }))
}

export default function Simulator() {
  const { product: p } = useApp()
  const [priceDelta, setPriceDelta] = useState(0) // %
  const [mkt, setMkt] = useState(100) // % of current spend
  const [features, setFeatures] = useState({})

  const levers = useMemo(() => leversFor(p), [p])
  const baseline = useMemo(() => {
    const recent = p.unitsByMonth.slice(-3)
    return {
      units: Math.round(recent.reduce((a, b) => a + b, 0) / 3),
      price: p.price,
      cost: p.cost,
      rating: p.reviews.avg,
      health: p.health.overall,
    }
  }, [p])

  const scenario = useMemo(() => {
    const priceMult = 1 + priceDelta / 100
    const elasticity = -1.6
    let units = baseline.units * Math.pow(priceMult, elasticity)
    units *= 1 + 0.22 * (mkt / 100 - 1) // diminishing marketing lift
    let cost = baseline.cost
    let rating = baseline.rating
    let health = baseline.health

    for (const lv of levers) {
      if (features[lv.id]) {
        units *= 1 + lv.unitsBoost
        cost += lv.cost
        rating = Math.min(4.9, rating + lv.ratingBoost)
        health = Math.min(98, health + lv.healthBoost)
      }
    }
    // price extremes stress the health score a little
    health = Math.round(Math.max(20, health - Math.abs(priceDelta) * 0.08))
    rating = Math.round(rating * 10) / 10
    units = Math.round(units)
    const price = Math.round(baseline.price * priceMult * 100) / 100
    return {
      units,
      price,
      revenue: Math.round(units * price),
      profit: Math.round(units * (price - cost)),
      rating,
      health,
    }
  }, [baseline, priceDelta, mkt, features, levers])

  const baseRevenue = baseline.units * baseline.price
  const baseProfit = baseline.units * (baseline.price - baseline.cost)

  // 12-month projection: baseline drift vs scenario ramp (adoption over 4 months)
  const projLabels = ['M1', 'M2', 'M3', 'M4', 'M5', 'M6', 'M7', 'M8', 'M9', 'M10', 'M11', 'M12']
  const projection = useMemo(() => {
    const drift = 1.006
    const base = projLabels.map((_, i) => Math.round(baseRevenue * Math.pow(drift, i)))
    const scen = projLabels.map((_, i) => {
      const ramp = Math.min(1, (i + 1) / 4)
      const rev = baseRevenue + (scenario.revenue - baseRevenue) * ramp
      return Math.round(rev * Math.pow(drift, i))
    })
    return { base, scen }
  }, [baseRevenue, scenario.revenue])

  const reset = () => {
    setPriceDelta(0)
    setMkt(100)
    setFeatures({})
  }

  const Ba = ({ label, before, after, format = (v) => v, goodWhenUp = true }) => {
    const up = after >= before
    const good = up === goodWhenUp
    const changed = Math.abs(after - before) > 0.001
    return (
      <div className="ba-cell after" style={{ background: changed ? undefined : 'var(--surface-2)' }}>
        <div className="ba-label">{label}</div>
        <div className="ba-val">{format(after)}</div>
        <div style={{ fontSize: 12, marginTop: 2 }}>
          <span className="st-vs">from {format(before)} </span>
          {changed && (
            <span className={`delta ${good ? 'up' : 'down'}`}>
              {up ? '▲' : '▼'} {Math.abs(Math.round(((after - before) / before) * 1000) / 10)}%
            </span>
          )}
        </div>
      </div>
    )
  }

  return (
    <div className="workspace">
      <PageHead
        title="What-If Simulator"
        sub="Model a scenario before committing the roadmap. Simplified elasticity model with illustrative parameters — directionally useful, not a forecast."
      >
        <button className="btn btn-ghost btn-sm" onClick={reset}>Reset scenario</button>
      </PageHead>
      <DemoNote product={p} />

      <div className="sim-layout">
        <div className="card">
          <div className="card-title">Scenario levers</div>
          <div className="card-sub">Adjust and watch the projections update live</div>

          <div className="sim-control">
            <div className="sc-head">
              <span className="sc-name">Price change</span>
              <span className="sc-val">
                {priceDelta > 0 ? '+' : ''}{priceDelta}% → ${scenario.price}
              </span>
            </div>
            <input
              type="range"
              min="-30"
              max="30"
              step="1"
              value={priceDelta}
              onChange={(e) => setPriceDelta(Number(e.target.value))}
              aria-label="Price change percent"
            />
            <span className="sc-hint">Demand modeled with price elasticity −1.6</span>
          </div>

          <div className="sim-control">
            <div className="sc-head">
              <span className="sc-name">Marketing spend</span>
              <span className="sc-val">{mkt}% of current</span>
            </div>
            <input
              type="range"
              min="50"
              max="200"
              step="5"
              value={mkt}
              onChange={(e) => setMkt(Number(e.target.value))}
              aria-label="Marketing spend percent"
            />
            <span className="sc-hint">Diminishing returns: +22% units per doubling</span>
          </div>

          <div className="sim-control">
            <div className="sc-head">
              <span className="sc-name">Roadmap moves</span>
            </div>
            {levers.map((lv) => (
              <label className="check-row" key={lv.id}>
                <input
                  type="checkbox"
                  checked={!!features[lv.id]}
                  onChange={(e) => setFeatures({ ...features, [lv.id]: e.target.checked })}
                />
                <span style={{ flex: 1 }}>{lv.name}</span>
                <span className="cr-cost">+${lv.cost.toFixed(2)}/unit</span>
              </label>
            ))}
          </div>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 16, minWidth: 0 }}>
          <div className="card">
            <div className="card-title">Projected impact</div>
            <div className="card-sub">Monthly steady-state after the scenario fully ramps</div>
            <div className="before-after" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))' }}>
              <Ba label={terms(p).monthlyUnits} before={baseline.units} after={scenario.units} format={fmt.compact} />
              <Ba label="Revenue / month" before={Math.round(baseRevenue)} after={scenario.revenue} format={fmt.money} />
              <Ba label="Gross profit / month" before={Math.round(baseProfit)} after={scenario.profit} format={fmt.money} />
              <Ba label="Projected rating" before={baseline.rating} after={scenario.rating} format={(v) => v.toFixed(1) + '★'} />
              <Ba label="Health score" before={baseline.health} after={scenario.health} format={(v) => v + '/100'} />
            </div>
          </div>

          <div className="card">
            <div className="card-title">12-month revenue projection</div>
            <div className="card-sub">Scenario ramps over 4 months, then holds — vs. doing nothing</div>
            <LineChart
              labels={projLabels}
              series={[
                { name: 'Scenario', data: projection.scen, color: 'var(--accent)' },
                { name: 'Baseline', data: projection.base, color: 'var(--de-emphasis)' },
              ]}
              format={fmt.money}
              height={220}
            />
          </div>

          <div className="card" style={{ display: 'flex', gap: 10, alignItems: 'flex-start' }}>
            <span style={{ color: 'var(--accent)', flex: 'none', marginTop: 2 }}>
              <I.spark size={16} />
            </span>
            <p style={{ fontSize: 13, color: 'var(--text-secondary)' }}>
              {scenario.profit > baseProfit * 1.05
                ? 'This scenario meaningfully improves profitability. Sequence the roadmap moves first — they compound with any price change by justifying it.'
                : scenario.profit < baseProfit * 0.95
                  ? 'This scenario destroys gross profit. Price cuts without a differentiation story rarely pay back in this segment.'
                  : 'Roughly profit-neutral. Consider whether the health-score gain is worth the margin trade — a stronger product usually wins the long game.'}
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}
