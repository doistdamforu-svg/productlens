import { useEffect, useState } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { useApp } from '../../context/AppContext'
import { PageHead } from '../../components/ui'
import { fmt } from '../../components/charts'
import { I } from '../../components/icons'
import AnalyzeModal from '../../components/AnalyzeModal'

export default function Products() {
  const { products, currentId, setCurrentId, removeProduct } = useApp()
  const nav = useNavigate()
  const [params, setParams] = useSearchParams()
  const [modal, setModal] = useState(false)

  // landing "Analyze a product" CTA deep-links here with ?analyze=1
  useEffect(() => {
    if (params.get('analyze')) {
      setModal(true)
      setParams({}, { replace: true })
    }
  }, [params, setParams])

  return (
    <div className="workspace">
      <PageHead title="Products" sub="Every product in this workspace. Select one to drive the whole analysis, or generate a new simulated analysis.">
        <button className="btn btn-primary btn-sm" onClick={() => setModal(true)}>
          <I.plus size={15} /> Analyze a product
        </button>
      </PageHead>

      <div className="grid grid-2">
        {products.map((p) => {
          const rev = p.revenueByMonth.reduce((a, b) => a + b, 0)
          const units = p.unitsByMonth.reduce((a, b) => a + b, 0)
          const active = p.id === currentId
          return (
            <div className="card product-card" key={p.id} style={active ? { outline: '2px solid var(--accent)', outlineOffset: -1 } : undefined}>
              <div className="pc-head">
                <div>
                  <div className="pc-name">{p.name}</div>
                  <div className="pc-cat">
                    {p.kind === 'service' ? 'Service' : 'Product'} · {p.category} · ${p.price}
                    {p.kind === 'service' && '/mo'}
                    {p.isDemo && ' · demo dataset'}
                    {p.generated && ' · simulated from your inputs'}
                  </div>
                </div>
                <span className="badge badge-neutral" style={{ flex: 'none' }}>
                  Health {p.health.overall}
                </span>
              </div>
              <div className="pc-stats">
                <span>Revenue <b>{fmt.money(rev)}</b></span>
                <span>Units <b>{fmt.compact(units)}</b></span>
                <span>Rating <b>{p.reviews.avg.toFixed(1)}★</b></span>
                <span>Reviews <b>{fmt.compact(p.reviews.count)}</b></span>
              </div>
              <div style={{ display: 'flex', gap: 8, marginTop: 4, flexWrap: 'wrap' }}>
                {active ? (
                  <Link to="/app" className="btn btn-primary btn-sm">Open dashboard <I.arrowR size={14} /></Link>
                ) : (
                  <button
                    className="btn btn-ghost btn-sm"
                    onClick={() => {
                      setCurrentId(p.id)
                      nav('/app')
                    }}
                  >
                    Analyze <I.arrowR size={14} />
                  </button>
                )}
                {!p.isDemo && (
                  <button className="btn btn-ghost btn-sm" onClick={() => removeProduct(p.id)} aria-label={`Remove ${p.name}`}>
                    <I.trash size={14} /> Remove
                  </button>
                )}
              </div>
            </div>
          )
        })}
      </div>

      {modal && <AnalyzeModal onClose={() => setModal(false)} />}
    </div>
  )
}
