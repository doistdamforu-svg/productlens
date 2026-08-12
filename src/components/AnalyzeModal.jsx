import { useEffect, useMemo, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useApp } from '../context/AppContext'
import { generateProduct } from '../data/generator'
import { I } from './icons'

// Multi-step intake wizard:
//   1. Type (physical product vs. service — different question sets)
//   2. Basics  3. Details  4. Feedback sources  5. Simulated gathering
// The prototype has no backend, so marketplace feedback is *simulated*
// deterministically from these inputs; a production build would connect
// official APIs (Amazon SP-API, review platforms, app stores).

const CATEGORIES = {
  product: ['Consumer Electronics', 'Gaming Peripherals', 'Home & Kitchen', 'Health & Fitness', 'Fashion & Apparel', 'Beauty & Personal Care', 'Toys & Hobbies', 'Other'],
  service: ['SaaS / Software', 'Mobile App', 'Subscription Service', 'Professional Services', 'Education / Courses', 'Food & Delivery', 'Health & Wellness', 'Other'],
}

const CHANNELS = {
  product: ['Own website', 'Amazon', 'Flipkart', 'Retail stores', 'Other marketplaces'],
  service: ['Organic & SEO', 'Paid ads', 'Referrals', 'Partnerships', 'App stores'],
}

const SOURCES = {
  product: [
    { name: 'Amazon', hint: 'product listing reviews & ratings' },
    { name: 'Flipkart', hint: 'product listing reviews & ratings' },
    { name: 'Google Reviews', hint: 'seller & shopping reviews' },
    { name: 'Trustpilot', hint: 'brand-level reviews' },
    { name: 'Reddit & social', hint: 'organic mentions & threads' },
  ],
  service: [
    { name: 'Google Reviews', hint: 'business profile reviews' },
    { name: 'Trustpilot', hint: 'brand-level reviews' },
    { name: 'G2', hint: 'B2B software reviews' },
    { name: 'Capterra', hint: 'software directory reviews' },
    { name: 'App Store / Play Store', hint: 'app ratings & reviews' },
    { name: 'Reddit & social', hint: 'organic mentions & threads' },
  ],
}

const STEP_NAMES = ['Type', 'Basics', 'Details', 'Sources', 'Gather']

export default function AnalyzeModal({ onClose }) {
  const { addProduct } = useApp()
  const nav = useNavigate()
  const [step, setStep] = useState(0)
  const [err, setErr] = useState('')
  const [form, setForm] = useState({
    kind: '',
    name: '',
    category: '',
    price: '',
    audience: '',
    // details
    cost: '',
    unitsPerMonth: '',
    churnPct: '',
    features: '',
    competitors: '',
    channels: [],
    // sources
    sources: [],
    listingUrl: '',
  })
  const set = (patch) => {
    setErr('')
    setForm((f) => ({ ...f, ...patch }))
  }
  const isService = form.kind === 'service'

  const next = () => {
    if (step === 1) {
      if (!form.name.trim()) return setErr(isService ? 'Give the service a name.' : 'Give the product a name.')
      if (!form.category) return setErr('Pick a category.')
    }
    if (step === 3 && form.sources.length === 0) return setErr('Pick at least one feedback source to gather from.')
    setErr('')
    setStep((s) => s + 1)
  }
  const back = () => {
    setErr('')
    setStep((s) => s - 1)
  }

  const toggle = (key, value) =>
    set({ [key]: form[key].includes(value) ? form[key].filter((v) => v !== value) : [...form[key], value] })

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal modal-wide" onClick={(e) => e.stopPropagation()}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 12 }}>
          <div>
            <h3>Analyze a product or service</h3>
            <p className="m-sub" style={{ marginBottom: 10 }}>
              Answer a few questions — ProductLens gathers feedback per source and compiles the full analysis.
            </p>
          </div>
          <button className="icon-btn" onClick={onClose} aria-label="Close">
            <I.close size={15} />
          </button>
        </div>

        <div className="wiz-steps">
          {STEP_NAMES.map((s, i) => (
            <span key={s} className={`wiz-step ${i === step ? 'current' : i < step ? 'done' : ''}`}>
              <span className="wiz-dot">{i < step ? <I.check size={11} /> : i + 1}</span>
              {s}
            </span>
          ))}
        </div>

        {step === 0 && <StepType form={form} set={set} onPick={(k) => { set({ kind: k, category: '', channels: [], sources: [] }); setStep(1) }} />}
        {step === 1 && <StepBasics form={form} set={set} isService={isService} />}
        {step === 2 && <StepDetails form={form} set={set} isService={isService} toggle={toggle} />}
        {step === 3 && <StepSources form={form} isService={isService} toggle={toggle} set={set} />}
        {step === 4 && (
          <StepGather
            form={form}
            onDone={(product) => {
              addProduct(product)
              onClose()
              nav('/app')
            }}
          />
        )}

        {err && <p style={{ color: 'var(--status-critical)', fontSize: 13, marginTop: 10 }}>{err}</p>}

        {step > 0 && step < 4 && (
          <div className="m-actions" style={{ marginTop: 18 }}>
            <button type="button" className="btn btn-ghost" onClick={back}>
              Back
            </button>
            <button type="button" className="btn btn-primary" onClick={next}>
              {step === 3 ? 'Gather feedback' : 'Continue'} <I.arrowR size={15} />
            </button>
          </div>
        )}
      </div>
    </div>
  )
}

function StepType({ onPick }) {
  return (
    <div className="type-grid">
      <button className="type-card" onClick={() => onPick('product')}>
        <span className="f-icon"><I.products size={20} /></span>
        <b>Physical product</b>
        <p>Something you sell per unit — electronics, apparel, home goods. Feedback comes from marketplaces like Amazon and Flipkart.</p>
      </button>
      <button className="type-card" onClick={() => onPick('service')}>
        <span className="f-icon"><I.customers size={20} /></span>
        <b>Service / subscription</b>
        <p>Software, apps, or a service you deliver — measured in customers and churn. Feedback comes from G2, Trustpilot, app stores.</p>
      </button>
    </div>
  )
}

function StepBasics({ form, set, isService }) {
  return (
    <div className="m-form">
      <div className="field">
        <label htmlFor="w-name">{isService ? 'Service name' : 'Product name'}</label>
        <input
          id="w-name"
          autoFocus
          placeholder={isService ? 'e.g. TaskFlow Project Manager' : 'e.g. CloudBrew Smart Coffee Maker'}
          value={form.name}
          onChange={(e) => set({ name: e.target.value })}
        />
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
        <div className="field">
          <label htmlFor="w-cat">Category</label>
          <select id="w-cat" value={form.category} onChange={(e) => set({ category: e.target.value })}>
            <option value="" disabled>Select…</option>
            {CATEGORIES[form.kind].map((c) => (
              <option key={c}>{c}</option>
            ))}
          </select>
        </div>
        <div className="field">
          <label htmlFor="w-price">{isService ? 'Price / month (USD)' : 'Price (USD)'}</label>
          <input
            id="w-price"
            type="number"
            min="0"
            step="0.01"
            placeholder={isService ? '19.99' : '49.99'}
            value={form.price}
            onChange={(e) => set({ price: e.target.value })}
          />
        </div>
      </div>
      <div className="field">
        <label htmlFor="w-aud">Target audience (optional)</label>
        <input
          id="w-aud"
          placeholder={isService ? 'e.g. small remote teams, freelancers' : 'e.g. PC gamers, home baristas'}
          value={form.audience}
          onChange={(e) => set({ audience: e.target.value })}
        />
      </div>
    </div>
  )
}

function StepDetails({ form, set, isService, toggle }) {
  return (
    <div className="m-form">
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
        <div className="field">
          <label htmlFor="w-units">{isService ? 'Active customers (optional)' : 'Units sold / month (optional)'}</label>
          <input
            id="w-units"
            type="number"
            min="1"
            placeholder="auto-estimate"
            value={form.unitsPerMonth}
            onChange={(e) => set({ unitsPerMonth: e.target.value })}
          />
        </div>
        {isService ? (
          <div className="field">
            <label htmlFor="w-churn">Monthly churn % (optional)</label>
            <input
              id="w-churn"
              type="number"
              min="0"
              step="0.1"
              placeholder="auto-estimate"
              value={form.churnPct}
              onChange={(e) => set({ churnPct: e.target.value })}
            />
          </div>
        ) : (
          <div className="field">
            <label htmlFor="w-cost">Unit cost (optional)</label>
            <input
              id="w-cost"
              type="number"
              min="0"
              step="0.01"
              placeholder="auto-estimate"
              value={form.cost}
              onChange={(e) => set({ cost: e.target.value })}
            />
          </div>
        )}
      </div>
      <div className="field">
        <label htmlFor="w-feat">{isService ? 'Key features / offerings' : 'Key features'} (optional)</label>
        <input
          id="w-feat"
          placeholder={isService ? 'e.g. kanban boards, time tracking, integrations' : 'e.g. 62g weight, 26K DPI sensor, RGB'}
          value={form.features}
          onChange={(e) => set({ features: e.target.value })}
        />
      </div>
      <div className="field">
        <label htmlFor="w-comp">Known competitors (comma-separated, optional)</label>
        <input
          id="w-comp"
          placeholder={isService ? 'e.g. Trello, Asana, Monday' : 'e.g. brand names you compete with'}
          value={form.competitors}
          onChange={(e) => set({ competitors: e.target.value })}
        />
      </div>
      <div className="field">
        <label>{isService ? 'Where do customers find you?' : 'Where is it sold?'}</label>
        <div className="chip-row">
          {CHANNELS[form.kind].map((c) => (
            <button
              key={c}
              type="button"
              className={`chip ${form.channels.includes(c) ? 'on' : ''}`}
              onClick={() => toggle('channels', c)}
            >
              {form.channels.includes(c) && <I.check size={12} />} {c}
            </button>
          ))}
        </div>
      </div>
    </div>
  )
}

function StepSources({ form, isService, toggle, set }) {
  return (
    <div className="m-form">
      <div className="field">
        <label>Gather feedback from</label>
        <div className="src-list">
          {SOURCES[form.kind].map((s) => (
            <label key={s.name} className={`src-row ${form.sources.includes(s.name) ? 'on' : ''}`}>
              <input
                type="checkbox"
                checked={form.sources.includes(s.name)}
                onChange={() => toggle('sources', s.name)}
              />
              <span style={{ flex: 1 }}>
                <b>{s.name}</b>
                <span className="src-hint">{s.hint}</span>
              </span>
            </label>
          ))}
        </div>
      </div>
      <div className="field">
        <label htmlFor="w-url">{isService ? 'Website / listing URL (optional)' : 'Marketplace listing URL (optional)'}</label>
        <input
          id="w-url"
          type="url"
          placeholder="https://…"
          value={form.listingUrl}
          onChange={(e) => set({ listingUrl: e.target.value })}
        />
      </div>
      <p style={{ fontSize: 12, color: 'var(--text-muted)' }}>
        This prototype simulates gathering deterministically from your inputs — no live requests are made. A production
        build would connect official marketplace and review-platform APIs.
      </p>
    </div>
  )
}

function StepGather({ form, onDone }) {
  const product = useMemo(() => generateProduct(form), [form])
  const [phase, setPhase] = useState(0) // index of source being "searched"; sources.length = compiling; +1 = done
  const timer = useRef()

  useEffect(() => {
    if (phase < product.sources.length) {
      timer.current = setTimeout(() => setPhase((p) => p + 1), 700 + Math.random() * 500)
    } else if (phase === product.sources.length) {
      timer.current = setTimeout(() => setPhase((p) => p + 1), 900)
    } else {
      timer.current = setTimeout(() => onDone(product), 500)
    }
    return () => clearTimeout(timer.current)
  }, [phase, product, onDone])

  return (
    <div className="gather">
      {product.sources.map((s, i) => (
        <div key={s.name} className={`src-row gather-row ${i < phase ? 'done' : i === phase ? 'busy' : ''}`}>
          <span className="gather-state">
            {i < phase ? <I.check size={14} /> : i === phase ? <span className="spinner" /> : <span className="dot-idle" />}
          </span>
          <span style={{ flex: 1 }}>
            <b>{s.name}</b>
            <span className="src-hint">
              {i < phase
                ? `${s.reviews.toLocaleString()} reviews found · ${s.rating.toFixed(1)}★ · top complaint: ${s.complaint.toLowerCase()}`
                : i === phase
                  ? `Searching for “${form.name}”…`
                  : 'Queued'}
            </span>
          </span>
        </div>
      ))}
      <div className={`src-row gather-row ${phase > product.sources.length ? 'done' : phase === product.sources.length ? 'busy' : ''}`}>
        <span className="gather-state">
          {phase > product.sources.length ? <I.check size={14} /> : phase === product.sources.length ? <span className="spinner" /> : <span className="dot-idle" />}
        </span>
        <span style={{ flex: 1 }}>
          <b>Compiling analysis</b>
          <span className="src-hint">
            {phase > product.sources.length
              ? 'Health score, gaps and recommendations ready'
              : 'Scoring health, ranking gaps, building recommendations…'}
          </span>
        </span>
      </div>
    </div>
  )
}
