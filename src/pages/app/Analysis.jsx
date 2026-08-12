import { useApp } from '../../context/AppContext'
import { LineChart, HBars, ShareBar, ColumnChart, fmt } from '../../components/charts'
import { PageHead, StatTile, DemoNote } from '../../components/ui'
import { terms } from '../../data/terms'

export default function Analysis() {
  const { product: p } = useApp()
  const t = terms(p)
  const margin = Math.round(((p.price - p.cost) / p.price) * 100)
  const rev12 = p.revenueByMonth.reduce((a, b) => a + b, 0)
  const aov = rev12 / p.unitsByMonth.reduce((a, b) => a + b, 0)
  const compAvg = p.competitors.filter((c) => !c.us).reduce((a, c) => a + c.price, 0) / (p.competitors.length - 1)

  const priceRows = [...p.competitors]
    .sort((a, b) => b.price - a.price)
    .map((c) => ({
      label: c.name + (c.us ? ' (you)' : ''),
      value: c.price,
      color: c.us ? 'var(--accent)' : 'var(--de-emphasis)',
    }))

  return (
    <div className="workspace">
      <PageHead
        title="Product Analysis"
        sub="Pricing position, sales momentum and quality signals for the selected product — the raw material behind the health score."
      />
      <DemoNote product={p} />

      <div className="grid grid-kpi">
        <StatTile label={t.priceLabel} value={'$' + p.price} vs={`segment avg $${compAvg.toFixed(0)}`} />
        <StatTile label="Gross margin" value={margin + '%'} vs={`${t.isService ? 'cost to serve' : 'unit cost'} $${p.cost}`} />
        <StatTile label={t.aovLabel} value={'$' + aov.toFixed(2)} vs="trailing 12 months" />
        <StatTile
          label="Price vs. rating"
          value={(p.price / p.reviews.avg).toFixed(0) + ' $/★'}
          vs="value-for-money index (lower is better)"
        />
      </div>

      <div className="grid grid-2">
        <div className="card">
          <div className="card-title">Pricing position</div>
          <div className="card-sub">Street price vs. the competitive field — your product highlighted</div>
          <HBars rows={priceRows} format={(n) => '$' + n.toFixed(2)} labelWidth={165} />
          <p style={{ fontSize: 12.5, color: 'var(--text-muted)', marginTop: 10 }}>
            Priced {Math.round((1 - p.price / compAvg) * 100)}% below the segment average — a value position that depends on closing the
            feature gaps to convert premium shoppers.
          </p>
        </div>
        <div className="card">
          <div className="card-title">{t.salesTitle}</div>
          <div className="card-sub">{t.isService ? 'Active customers by month' : 'Sales momentum, trailing 12 months'}</div>
          <ColumnChart labels={p.months} data={p.unitsByMonth} color="var(--series-1)" height={240} />
        </div>
      </div>

      <div className="grid grid-2">
        <div className="card">
          <div className="card-title">Revenue trend</div>
          <div className="card-sub">Monthly revenue, trailing 12 months</div>
          <LineChart labels={p.months} series={[{ name: 'Revenue', data: p.revenueByMonth, color: 'var(--series-1)' }]} format={fmt.money} height={210} />
        </div>
        <div className="card">
          <div className="card-title">Quality signals</div>
          <div className="card-sub">Average rating and {t.returnsLabel.toLowerCase()} by month</div>
          <LineChart
            labels={p.months}
            series={[{ name: 'Rating (★)', data: p.ratingByMonth, color: 'var(--series-3)' }]}
            format={(n) => n.toFixed(1)}
            yMin={3.5}
            yMax={5}
            height={140}
          />
          <div style={{ height: 8 }} />
          <LineChart
            labels={p.months}
            series={[{ name: t.isService ? 'Churn (%)' : 'Returns (%)', data: p.returnsPctByMonth, color: 'var(--series-2)' }]}
            format={(n) => n.toFixed(1) + '%'}
            height={140}
          />
        </div>
      </div>

      <div className="grid grid-2">
        <div className="card">
          <div className="card-title">{t.channelLabel}</div>
          <div className="card-sub">{t.channelSub}</div>
          <ShareBar segments={p.channelMix.map((c) => ({ name: c.name, pct: c.pct }))} />
        </div>
        <div className="card">
          <div className="card-title">Regional split</div>
          <div className="card-sub">Share of {t.unitNoun} by region</div>
          <ShareBar segments={p.regions.map((r) => ({ name: r.name, pct: r.pct }))} />
        </div>
      </div>
    </div>
  )
}
