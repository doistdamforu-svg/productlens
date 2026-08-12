import { useLayoutEffect, useRef, useState } from 'react'

/* ---------- shared helpers ---------- */

export function useMeasure() {
  const ref = useRef(null)
  const [w, setW] = useState(0)
  useLayoutEffect(() => {
    if (!ref.current) return
    const ro = new ResizeObserver(([e]) => setW(e.contentRect.width))
    ro.observe(ref.current)
    return () => ro.disconnect()
  }, [])
  return [ref, w]
}

export const fmt = {
  compact(n) {
    if (Math.abs(n) >= 1e6) return (n / 1e6).toFixed(1).replace(/\.0$/, '') + 'M'
    if (Math.abs(n) >= 1e3) return (n / 1e3).toFixed(1).replace(/\.0$/, '') + 'K'
    return String(Math.round(n * 10) / 10)
  },
  money(n) {
    return '$' + fmt.compact(n)
  },
  full(n) {
    return n.toLocaleString('en-US')
  },
}

function niceTicks(max, count = 4) {
  if (max <= 0) return [0, 1]
  const raw = max / count
  const mag = Math.pow(10, Math.floor(Math.log10(raw)))
  const norm = raw / mag
  const step = (norm >= 5 ? 10 : norm >= 2.5 ? 5 : norm >= 1.5 ? 2 : 1) * mag
  const ticks = []
  for (let v = 0; v <= max + step * 0.001; v += step) ticks.push(v)
  return ticks
}

// bar with rounded data-end (r=4), square at baseline
function barPath(x, y, w, h, r = 4, dir = 'up') {
  if (h <= 0 || w <= 0) return ''
  r = Math.min(r, w / 2, h)
  if (dir === 'up')
    return `M${x},${y + h} L${x},${y + r} Q${x},${y} ${x + r},${y} L${x + w - r},${y} Q${x + w},${y} ${x + w},${y + r} L${x + w},${y + h} Z`
  if (dir === 'right')
    return `M${x},${y} L${x + w - r},${y} Q${x + w},${y} ${x + w},${y + r} L${x + w},${y + h - r} Q${x + w},${y + h} ${x + w - r},${y + h} L${x},${y + h} Z`
  if (dir === 'left')
    return `M${x + w},${y} L${x + r},${y} Q${x},${y} ${x},${y + r} L${x},${y + h - r} Q${x},${y + h} ${x + r},${y + h} L${x + w},${y + h} Z`
  return ''
}

function Tooltip({ tip }) {
  if (!tip) return null
  return (
    <div
      className="tooltip"
      style={{
        left: tip.x,
        top: tip.y,
        transform: `translate(${tip.flip ? '-100%' : '12px'}, -50%)`,
        marginLeft: tip.flip ? -12 : 0,
      }}
    >
      <div className="tt-title">{tip.title}</div>
      {tip.rows.map((r, i) => (
        <div className="tt-row" key={i}>
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
            {r.color && <span className="tt-key" style={{ background: r.color }} />}
            {r.label}
          </span>
          <span className="tt-val">{r.value}</span>
        </div>
      ))}
    </div>
  )
}

export function Legend({ items }) {
  if (!items || items.length < 2) return null
  return (
    <div className="legend">
      {items.map((it) => (
        <span className="legend-item" key={it.label}>
          <span className="tt-key" style={{ background: it.color }} />
          {it.label}
        </span>
      ))}
    </div>
  )
}

const AXIS_FONT = { fontSize: 11, fill: 'var(--text-muted)', fontVariantNumeric: 'tabular-nums' }

/* ---------- Sparkline ---------- */

export function Sparkline({ data, color = 'var(--de-emphasis)', accent = 'var(--accent)', width = 96, height = 28 }) {
  const min = Math.min(...data)
  const max = Math.max(...data)
  const range = max - min || 1
  const pts = data.map((v, i) => [
    2 + (i / (data.length - 1)) * (width - 4),
    height - 3 - ((v - min) / range) * (height - 6),
  ])
  const d = pts.map((p, i) => `${i ? 'L' : 'M'}${p[0].toFixed(1)},${p[1].toFixed(1)}`).join(' ')
  const last = pts[pts.length - 1]
  return (
    <svg width={width} height={height} aria-hidden="true">
      <path d={d} fill="none" stroke={color} strokeWidth="1.5" strokeLinejoin="round" strokeLinecap="round" />
      <circle cx={last[0]} cy={last[1]} r="3" fill={accent} stroke="var(--surface-1)" strokeWidth="1.5" />
    </svg>
  )
}

/* ---------- LineChart (multi-series, crosshair + tooltip) ---------- */

export function LineChart({
  labels,
  series, // [{name, data, color}]
  height = 220,
  format = fmt.compact,
  yMax: yMaxProp,
  yMin: yMinProp,
}) {
  const [ref, w] = useMeasure()
  const [tip, setTip] = useState(null)
  const [hoverI, setHoverI] = useState(null)
  const pad = { l: 42, r: 14, t: 10, b: 24 }
  const iw = Math.max(0, w - pad.l - pad.r)
  const ih = height - pad.t - pad.b

  const allVals = series.flatMap((s) => s.data)
  const dataMax = Math.max(...allVals)
  const dataMin = Math.min(...allVals)
  const yMin = yMinProp !== undefined ? yMinProp : dataMin < 0 ? dataMin : 0
  const ticks = niceTicks((yMaxProp !== undefined ? yMaxProp : dataMax) - yMin)
  const yMax = yMin + ticks[ticks.length - 1]

  const x = (i) => pad.l + (labels.length === 1 ? iw / 2 : (i / (labels.length - 1)) * iw)
  const y = (v) => pad.t + ih - ((v - yMin) / (yMax - yMin || 1)) * ih

  const onMove = (e) => {
    const rect = ref.current.getBoundingClientRect()
    const mx = e.clientX - rect.left
    const i = Math.max(0, Math.min(labels.length - 1, Math.round(((mx - pad.l) / (iw || 1)) * (labels.length - 1))))
    setHoverI(i)
    setTip({
      x: x(i),
      y: e.clientY - rect.top,
      flip: x(i) > w * 0.62,
      title: labels[i],
      rows: series.map((s) => ({ label: s.name, value: format(s.data[i]), color: s.color })),
    })
  }
  const onLeave = () => {
    setTip(null)
    setHoverI(null)
  }

  const labelStep = Math.ceil(labels.length / Math.max(1, Math.floor(iw / 46)))

  return (
    <div ref={ref} style={{ position: 'relative' }}>
      {w > 0 && (
        <svg width={w} height={height} onMouseMove={onMove} onMouseLeave={onLeave} style={{ display: 'block' }}>
          {ticks.map((t) => (
            <g key={t}>
              <line x1={pad.l} x2={w - pad.r} y1={y(t + yMin)} y2={y(t + yMin)} stroke="var(--grid-line)" strokeWidth="1" />
              <text x={pad.l - 8} y={y(t + yMin) + 3.5} textAnchor="end" style={AXIS_FONT}>
                {format(t + yMin)}
              </text>
            </g>
          ))}
          {labels.map((lb, i) =>
            i % labelStep === 0 ? (
              <text key={lb + i} x={x(i)} y={height - 6} textAnchor="middle" style={AXIS_FONT}>
                {lb}
              </text>
            ) : null
          )}
          {hoverI !== null && (
            <line x1={x(hoverI)} x2={x(hoverI)} y1={pad.t} y2={pad.t + ih} stroke="var(--axis-line)" strokeWidth="1" />
          )}
          {series.map((s) => (
            <path
              key={s.name}
              d={s.data.map((v, i) => `${i ? 'L' : 'M'}${x(i).toFixed(1)},${y(v).toFixed(1)}`).join(' ')}
              fill="none"
              stroke={s.color}
              strokeWidth="2"
              strokeLinejoin="round"
              strokeLinecap="round"
            />
          ))}
          {series.map((s) => {
            const i = hoverI !== null ? hoverI : s.data.length - 1
            return (
              <circle
                key={s.name + '-dot'}
                cx={x(i)}
                cy={y(s.data[i])}
                r="4"
                fill={s.color}
                stroke="var(--surface-1)"
                strokeWidth="2"
              />
            )
          })}
        </svg>
      )}
      <Tooltip tip={tip} />
      <Legend items={series.map((s) => ({ label: s.name, color: s.color }))} />
    </div>
  )
}

/* ---------- ColumnChart (vertical bars) ---------- */

export function ColumnChart({ labels, data, color = 'var(--series-1)', height = 220, format = fmt.compact, highlight }) {
  const [ref, w] = useMeasure()
  const [tip, setTip] = useState(null)
  const pad = { l: 42, r: 8, t: 10, b: 24 }
  const iw = Math.max(0, w - pad.l - pad.r)
  const ih = height - pad.t - pad.b
  const ticks = niceTicks(Math.max(...data))
  const yMax = ticks[ticks.length - 1]
  const band = iw / labels.length
  const barW = Math.min(24, band * 0.6)
  const y = (v) => pad.t + ih - (v / (yMax || 1)) * ih
  const labelStep = Math.ceil(labels.length / Math.max(1, Math.floor(iw / 46)))

  return (
    <div ref={ref} style={{ position: 'relative' }}>
      {w > 0 && (
        <svg width={w} height={height} style={{ display: 'block' }} onMouseLeave={() => setTip(null)}>
          {ticks.map((t) => (
            <g key={t}>
              <line x1={pad.l} x2={w - pad.r} y1={y(t)} y2={y(t)} stroke="var(--grid-line)" strokeWidth="1" />
              <text x={pad.l - 8} y={y(t) + 3.5} textAnchor="end" style={AXIS_FONT}>
                {format(t)}
              </text>
            </g>
          ))}
          {data.map((v, i) => {
            const bx = pad.l + band * i + (band - barW) / 2
            const isHl = highlight === undefined || highlight === i
            return (
              <g key={i}>
                <path d={barPath(bx, y(v), barW, y(0) - y(v))} fill={isHl ? color : 'var(--de-emphasis)'} />
                <rect
                  x={pad.l + band * i}
                  y={pad.t}
                  width={band}
                  height={ih}
                  fill="transparent"
                  onMouseMove={(e) => {
                    const rect = ref.current.getBoundingClientRect()
                    setTip({
                      x: bx + barW / 2,
                      y: e.clientY - rect.top,
                      flip: bx > w * 0.62,
                      title: labels[i],
                      rows: [{ label: 'Value', value: format(v), color: isHl ? color : 'var(--de-emphasis)' }],
                    })
                  }}
                />
              </g>
            )
          })}
          {labels.map((lb, i) =>
            i % labelStep === 0 ? (
              <text key={lb + i} x={pad.l + band * i + band / 2} y={height - 6} textAnchor="middle" style={AXIS_FONT}>
                {lb}
              </text>
            ) : null
          )}
        </svg>
      )}
      <Tooltip tip={tip} />
    </div>
  )
}

/* ---------- HBars (horizontal bars with per-row labels) ---------- */

export function HBars({ rows, format = fmt.compact, color = 'var(--series-1)', labelWidth = 150, height: rowH = 30 }) {
  // rows: [{label, value, color?}]
  const [ref, w] = useMeasure()
  const [tip, setTip] = useState(null)
  const max = Math.max(...rows.map((r) => r.value))
  const chartH = rows.length * rowH + 4
  const barArea = Math.max(0, w - labelWidth - 58)

  return (
    <div ref={ref} style={{ position: 'relative' }}>
      {w > 0 && (
        <svg width={w} height={chartH} style={{ display: 'block' }} onMouseLeave={() => setTip(null)}>
          {rows.map((r, i) => {
            const bw = (r.value / (max || 1)) * barArea
            const by = i * rowH + (rowH - 16) / 2
            return (
              <g
                key={r.label}
                onMouseMove={(e) => {
                  const rect = ref.current.getBoundingClientRect()
                  setTip({
                    x: labelWidth + bw,
                    y: e.clientY - rect.top,
                    flip: labelWidth + bw > w * 0.6,
                    title: r.label,
                    rows: [{ label: 'Value', value: format(r.value), color: r.color || color }],
                  })
                }}
              >
                <text x={labelWidth - 10} y={i * rowH + rowH / 2 + 4} textAnchor="end" style={{ ...AXIS_FONT, fontSize: 12, fill: 'var(--text-secondary)' }}>
                  {r.label.length > 22 ? r.label.slice(0, 21) + '…' : r.label}
                </text>
                <path d={barPath(labelWidth, by, bw, 16, 4, 'right')} fill={r.color || color} />
                <text x={labelWidth + bw + 8} y={i * rowH + rowH / 2 + 4} style={{ ...AXIS_FONT, fontSize: 12, fill: 'var(--text-primary)', fontWeight: 600 }}>
                  {format(r.value)}
                </text>
              </g>
            )
          })}
        </svg>
      )}
      <Tooltip tip={tip} />
    </div>
  )
}

/* ---------- DivergingBars (sentiment: neg ← | → pos) ---------- */

export function DivergingBars({ rows, labelWidth = 150, rowH = 34 }) {
  // rows: [{label, pos, neu, neg}] — % share of mentions
  const [ref, w] = useMeasure()
  const [tip, setTip] = useState(null)
  const chartH = rows.length * rowH + 20
  const half = Math.max(0, (w - labelWidth - 16) / 2)
  const cx = labelWidth + half
  const maxPct = Math.max(...rows.map((r) => {
    const t = r.pos + r.neu + r.neg
    return Math.max(r.pos / t, r.neg / t)
  }))

  const POS = 'var(--series-1)'
  const NEG = 'var(--series-2)'

  return (
    <div ref={ref} style={{ position: 'relative' }}>
      {w > 0 && (
        <svg width={w} height={chartH} style={{ display: 'block' }} onMouseLeave={() => setTip(null)}>
          <line x1={cx} x2={cx} y1={2} y2={chartH - 18} stroke="var(--axis-line)" strokeWidth="1" />
          {rows.map((r, i) => {
            const total = r.pos + r.neu + r.neg
            const posW = (r.pos / total / maxPct) * half
            const negW = (r.neg / total / maxPct) * half
            const by = i * rowH + (rowH - 16) / 2
            const onMove = (e) => {
              const rect = ref.current.getBoundingClientRect()
              setTip({
                x: cx,
                y: e.clientY - rect.top,
                flip: cx > w * 0.55,
                title: `${r.label} · ${fmt.full(total)} mentions`,
                rows: [
                  { label: 'Positive', value: Math.round((r.pos / total) * 100) + '%', color: POS },
                  { label: 'Neutral', value: Math.round((r.neu / total) * 100) + '%', color: 'var(--de-emphasis)' },
                  { label: 'Negative', value: Math.round((r.neg / total) * 100) + '%', color: NEG },
                ],
              })
            }
            return (
              <g key={r.label} onMouseMove={onMove}>
                <text x={labelWidth - 10} y={i * rowH + rowH / 2 + 4} textAnchor="end" style={{ ...AXIS_FONT, fontSize: 12, fill: 'var(--text-secondary)' }}>
                  {r.label.length > 20 ? r.label.slice(0, 19) + '…' : r.label}
                </text>
                <path d={barPath(cx - negW, by, Math.max(0, negW - 1), 16, 4, 'left')} fill={NEG} />
                <path d={barPath(cx + 1, by, Math.max(0, posW - 1), 16, 4, 'right')} fill={POS} />
                <rect x={labelWidth} y={i * rowH} width={w - labelWidth} height={rowH} fill="transparent" />
              </g>
            )
          })}
          <text x={cx - 8} y={chartH - 4} textAnchor="end" style={AXIS_FONT}>← negative</text>
          <text x={cx + 8} y={chartH - 4} style={AXIS_FONT}>positive →</text>
        </svg>
      )}
      <Tooltip tip={tip} />
      <Legend
        items={[
          { label: 'Positive', color: POS },
          { label: 'Negative', color: NEG },
        ]}
      />
    </div>
  )
}

/* ---------- Scatter (emphasis: us vs. the field) ---------- */

export function Scatter({
  points, // [{name, x, y, us}]
  xLabel,
  yLabel,
  height = 260,
  formatX = fmt.compact,
  formatY = fmt.compact,
}) {
  const [ref, w] = useMeasure()
  const [tip, setTip] = useState(null)
  const pad = { l: 42, r: 16, t: 12, b: 34 }
  const iw = Math.max(0, w - pad.l - pad.r)
  const ih = height - pad.t - pad.b
  const xMax = Math.max(...points.map((p) => p.x)) * 1.12
  const xMin = Math.min(...points.map((p) => p.x)) * 0.85
  const yMax = Math.max(...points.map((p) => p.y)) + 0.15
  const yMin = Math.min(...points.map((p) => p.y)) - 0.15
  const x = (v) => pad.l + ((v - xMin) / (xMax - xMin || 1)) * iw
  const y = (v) => pad.t + ih - ((v - yMin) / (yMax - yMin || 1)) * ih
  const xTicks = niceTicks(xMax - xMin, 4).map((t) => t + xMin)

  return (
    <div ref={ref} style={{ position: 'relative' }}>
      {w > 0 && (
        <svg width={w} height={height} style={{ display: 'block' }} onMouseLeave={() => setTip(null)}>
          {xTicks.map((t) => (
            <g key={t}>
              <line x1={x(t)} x2={x(t)} y1={pad.t} y2={pad.t + ih} stroke="var(--grid-line)" strokeWidth="1" />
              <text x={x(t)} y={height - 20} textAnchor="middle" style={AXIS_FONT}>
                {formatX(t)}
              </text>
            </g>
          ))}
          {[yMin + 0.2, (yMin + yMax) / 2, yMax - 0.2].map((t, i) => (
            <g key={i}>
              <line x1={pad.l} x2={w - pad.r} y1={y(t)} y2={y(t)} stroke="var(--grid-line)" strokeWidth="1" />
              <text x={pad.l - 8} y={y(t) + 3.5} textAnchor="end" style={AXIS_FONT}>
                {formatY(t)}
              </text>
            </g>
          ))}
          {points.map((p) => (
            <g key={p.name}>
              <circle
                cx={x(p.x)}
                cy={y(p.y)}
                r={p.us ? 7 : 5.5}
                fill={p.us ? 'var(--accent)' : 'var(--de-emphasis)'}
                stroke="var(--surface-1)"
                strokeWidth="2"
              />
              <circle
                cx={x(p.x)}
                cy={y(p.y)}
                r="14"
                fill="transparent"
                onMouseMove={(e) => {
                  const rect = ref.current.getBoundingClientRect()
                  setTip({
                    x: x(p.x),
                    y: e.clientY - rect.top,
                    flip: x(p.x) > w * 0.6,
                    title: p.name,
                    rows: [
                      { label: xLabel, value: formatX(p.x) },
                      { label: yLabel, value: formatY(p.y) },
                    ],
                  })
                }}
              />
              <text
                x={x(p.x)}
                y={y(p.y) - (p.us ? 12 : 10)}
                textAnchor="middle"
                style={{ ...AXIS_FONT, fontSize: 11, fill: p.us ? 'var(--text-primary)' : 'var(--text-muted)', fontWeight: p.us ? 700 : 500 }}
              >
                {p.name.length > 18 ? p.name.slice(0, 17) + '…' : p.name}
              </text>
            </g>
          ))}
          <text x={pad.l + iw / 2} y={height - 4} textAnchor="middle" style={{ ...AXIS_FONT, fontWeight: 600 }}>
            {xLabel}
          </text>
        </svg>
      )}
      <Tooltip tip={tip} />
    </div>
  )
}

/* ---------- Stacked share bar (100%) ---------- */

const SHARE_COLORS = ['var(--series-1)', 'var(--series-2)', 'var(--series-3)', 'var(--series-4)', 'var(--series-5)']

export function ShareBar({ segments, height = 22 }) {
  // segments: [{name, pct, us?}] — colors follow entity order, gray "Other" tail
  const [ref, w] = useMeasure()
  const [tip, setTip] = useState(null)
  const total = segments.reduce((a, s) => a + s.pct, 0)
  let acc = 0

  return (
    <div ref={ref} style={{ position: 'relative' }}>
      {w > 0 && (
        <svg width={w} height={height} style={{ display: 'block' }} onMouseLeave={() => setTip(null)}>
          {segments.map((s, i) => {
            const sx = (acc / total) * w
            const sw = (s.pct / total) * w
            acc += s.pct
            const color = s.other ? 'var(--de-emphasis)' : SHARE_COLORS[i % SHARE_COLORS.length]
            return (
              <rect
                key={s.name}
                x={sx + 1}
                y={0}
                width={Math.max(0, sw - 2)}
                height={height}
                rx={5}
                fill={color}
                onMouseMove={(e) => {
                  const rect = ref.current.getBoundingClientRect()
                  setTip({
                    x: sx + sw / 2,
                    y: e.clientY - rect.top,
                    flip: sx + sw / 2 > w * 0.6,
                    title: s.name,
                    rows: [{ label: 'Share', value: s.pct + '%', color }],
                  })
                }}
              />
            )
          })}
        </svg>
      )}
      <Tooltip tip={tip} />
      <Legend
        items={segments.map((s, i) => ({
          label: `${s.name} (${s.pct}%)`,
          color: s.other ? 'var(--de-emphasis)' : SHARE_COLORS[i % SHARE_COLORS.length],
        }))}
      />
    </div>
  )
}

/* ---------- Meter ---------- */

export function Meter({ value, max = 100, color }) {
  const pct = Math.max(0, Math.min(100, (value / max) * 100))
  const fill =
    color ||
    (pct >= 70 ? 'var(--seq-550)' : pct >= 45 ? 'var(--seq-400)' : 'var(--seq-250)')
  return (
    <div className="meter-track">
      <div className="meter-fill" style={{ width: pct + '%', background: fill }} />
    </div>
  )
}

/* ---------- HealthRing ---------- */

export function HealthRing({ score, size = 120 }) {
  const r = size / 2 - 9
  const c = 2 * Math.PI * r
  const off = c * (1 - score / 100)
  return (
    <svg width={size} height={size} role="img" aria-label={`Health score ${score} out of 100`}>
      <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="var(--surface-2)" strokeWidth="10" />
      <circle
        cx={size / 2}
        cy={size / 2}
        r={r}
        fill="none"
        stroke="var(--accent)"
        strokeWidth="10"
        strokeLinecap="round"
        strokeDasharray={c}
        strokeDashoffset={off}
        transform={`rotate(-90 ${size / 2} ${size / 2})`}
      />
      <text
        x="50%"
        y="50%"
        textAnchor="middle"
        dy="0.1em"
        style={{ fontSize: size * 0.26, fontWeight: 700, fill: 'var(--text-primary)', letterSpacing: '-0.02em' }}
      >
        {score}
      </text>
      <text x="50%" y="50%" textAnchor="middle" dy="1.7em" style={{ fontSize: size * 0.1, fill: 'var(--text-muted)' }}>
        / 100
      </text>
    </svg>
  )
}
