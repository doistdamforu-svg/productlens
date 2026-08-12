// Deterministic synthetic-analysis generator for "Analyze a Product".
// Seeds a PRNG from the product name so the same inputs always produce
// the same (plausible) dataset — the prototype has no backend, so
// marketplace "gathering" is simulated from the wizard's inputs.

function hashSeed(str) {
  let h = 2166136261
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i)
    h = Math.imul(h, 16777619)
  }
  return h >>> 0
}

function mulberry32(seed) {
  let a = seed
  return function () {
    a |= 0
    a = (a + 0x6d2b79f5) | 0
    let t = Math.imul(a ^ (a >>> 15), 1 | a)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

const MONTHS = ['Sep', 'Oct', 'Nov', 'Dec', 'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug']

const THEME_POOLS = {
  product: {
    positive: ['Value for money', 'Ease of use', 'Design & finish', 'Performance', 'Packaging & delivery'],
    negative: ['Durability concerns', 'Setup friction', 'Documentation gaps', 'Inconsistent quality', 'Shipping damage'],
  },
  service: {
    positive: ['Ease of use', 'Customer support', 'Reliability', 'Value for money', 'Onboarding experience'],
    negative: ['Billing confusion', 'Feature gaps', 'Downtime & bugs', 'Slow support responses', 'Missing integrations'],
  },
}

const GAP_TEMPLATES = {
  product: [
    { title: 'Pricing sits above the perceived-value line', severity: 'high', effort: 'Low', impact: 'Conversion drag at the consideration stage; discount dependence is growing.' },
    { title: 'Marketplace listings under-optimized vs. rivals', severity: 'high', effort: 'Low', impact: 'Lower search placement and conversion on Amazon/Flipkart-style channels.' },
    { title: 'Feature parity gap vs. category leader', severity: 'medium', effort: 'High', impact: 'Loses head-to-head evaluations on spec-sheet comparisons.' },
    { title: 'Post-purchase support response above segment norm', severity: 'medium', effort: 'Low', impact: 'Negative reviews cluster around unresolved tickets.' },
    { title: 'Thin presence in secondary sales channel', severity: 'low', effort: 'Medium', impact: 'Category demand is shifting toward a channel where the product under-indexes.' },
  ],
  service: [
    { title: 'Onboarding drop-off before first value moment', severity: 'high', effort: 'Medium', impact: 'First-week churn concentrates before users reach the core workflow.' },
    { title: 'Support response time above segment norm', severity: 'high', effort: 'Low', impact: 'Churn interviews and review complaints cluster around unresolved tickets.' },
    { title: 'Pricing tiers misaligned with actual usage', severity: 'medium', effort: 'Medium', impact: 'Upgrade friction caps expansion revenue; downgrades cite price-to-usage mismatch.' },
    { title: 'Reliability incidents eroding trust', severity: 'medium', effort: 'High', impact: 'Every visible incident produces a measurable churn bump the following month.' },
    { title: 'Missing integrations with common tools', severity: 'low', effort: 'Medium', impact: 'Evaluations lost to rivals whose ecosystem plugs into existing stacks.' },
  ],
}

// Per-source review-count weight and rating skew (marketplaces skew harsher)
const SOURCE_PROFILES = {
  Amazon: { weight: 1.0, skew: -0.15 },
  Flipkart: { weight: 0.8, skew: -0.2 },
  'Google Reviews': { weight: 0.6, skew: 0 },
  Trustpilot: { weight: 0.4, skew: -0.35 },
  'Reddit & social': { weight: 0.3, skew: -0.1 },
  G2: { weight: 0.5, skew: 0.1 },
  Capterra: { weight: 0.4, skew: 0.05 },
  'App Store / Play Store': { weight: 0.9, skew: -0.25 },
  'Own website': { weight: 0.5, skew: 0.3 },
}

export function generateProduct(form) {
  const {
    name,
    kind = 'product',
    category = 'General',
    price,
    unitsPerMonth,
    cost,
    churnPct,
    competitors: competitorsInput = '',
    features = '',
    audience = '',
    channels = [],
    sources = [],
  } = form

  const isService = kind === 'service'
  const seed = hashSeed(name.toLowerCase().trim() + kind)
  const rnd = mulberry32(seed)
  const p = Number(price) || (isService ? 19.99 : 49.99)
  const baseUnits = Math.max(30, Number(unitsPerMonth) || Math.round(isService ? 300 + rnd() * 5000 : 400 + rnd() * 4000))

  const rating = Math.round((3.6 + rnd() * 1.1) * 10) / 10
  const growth = 0.006 + rnd() * 0.03
  const seasonalPeak = 3 + Math.floor(rnd() * 2)

  // Service: months trace an active-customer base compounding monthly.
  // Product: months trace unit sales with a seasonal spike.
  const unitsByMonth = MONTHS.map((_, i) => {
    if (isService) {
      const g = 1 + growth * 1.8
      return Math.round(baseUnits * 0.7 * Math.pow(g, i) * (0.97 + rnd() * 0.06))
    }
    const trend = baseUnits * (0.72 + growth * i * 12)
    const season = i === seasonalPeak ? 1.45 : i === seasonalPeak + 1 ? 1.1 : 1
    return Math.round(trend * season * (0.92 + rnd() * 0.16))
  })
  const revenueByMonth = unitsByMonth.map((u) => Math.round(u * p))
  const ratingByMonth = MONTHS.map(() => Math.round((rating + (rnd() - 0.5) * 0.2) * 10) / 10)
  const churnBase = Number(churnPct) || 2.2 + rnd() * 2.5
  const returnsPctByMonth = MONTHS.map(() =>
    Math.round((isService ? churnBase + (rnd() - 0.5) * 0.8 : 1.5 + rnd() * 2.5) * 10) / 10
  )

  const reviewCount = Math.max(40, Math.round(unitsByMonth.reduce((a, b) => a + b, 0) * (0.02 + rnd() * 0.03)))
  const fiveShare = 0.35 + (rating - 3.6) * 0.25
  const distribution = [5, 4, 3, 2, 1].map((stars, i) => {
    const shares = [fiveShare, 0.28, 0.12, 0.08, 1]
    const used = shares.slice(0, i).reduce((a, b) => a + b, 0)
    const share = i === 4 ? Math.max(0.03, 1 - used) : shares[i]
    return { stars, count: Math.max(1, Math.round(reviewCount * share)) }
  })

  // ---- per-source feedback (the simulated "gathering") ----
  const srcNames = sources.length ? sources : isService ? ['Google Reviews', 'Trustpilot'] : ['Amazon', 'Own website']
  const weights = srcNames.map((s) => (SOURCE_PROFILES[s]?.weight ?? 0.5) * (0.8 + rnd() * 0.4))
  const wSum = weights.reduce((a, b) => a + b, 0)
  const pools = THEME_POOLS[isService ? 'service' : 'product']
  const sourceData = srcNames.map((s, i) => {
    const prof = SOURCE_PROFILES[s] || { weight: 0.5, skew: 0 }
    const reviews = Math.max(8, Math.round((weights[i] / wSum) * reviewCount))
    const srcRating = Math.max(2.8, Math.min(4.9, Math.round((rating + prof.skew + (rnd() - 0.5) * 0.2) * 10) / 10))
    return {
      name: s,
      reviews,
      rating: srcRating,
      highlight: pools.positive[Math.floor(rnd() * pools.positive.length)],
      complaint: pools.negative[Math.floor(rnd() * pools.negative.length)],
    }
  })

  const pickN = (arr, n, r) => {
    const copy = [...arr]
    const out = []
    while (out.length < n && copy.length) out.push(copy.splice(Math.floor(r() * copy.length), 1)[0])
    return out
  }
  const posThemes = pickN(pools.positive, 3, rnd)
  const negThemes = pickN(pools.negative, 3, rnd)
  const themes = [
    ...posThemes.map((t) => {
      const total = Math.round(reviewCount * (0.12 + rnd() * 0.2))
      return { name: t, pos: Math.round(total * 0.72), neu: Math.round(total * 0.16), neg: Math.round(total * 0.12) }
    }),
    ...negThemes.map((t) => {
      const total = Math.round(reviewCount * (0.08 + rnd() * 0.16))
      return { name: t, pos: Math.round(total * 0.14), neu: Math.round(total * 0.2), neg: Math.round(total * 0.66) }
    }),
  ].sort((a, b) => b.pos + b.neu + b.neg - (a.pos + a.neu + a.neg))

  const nps = Math.round((rating - 3.4) * 40 + (rnd() - 0.5) * 10)
  const npsTrend = MONTHS.map((_, i) => Math.round(nps + (rnd() - 0.5) * 6 - (11 - i) * 0.3))

  // ---- competitors: use the user's names when provided ----
  const userComps = competitorsInput.split(',').map((s) => s.trim()).filter(Boolean).slice(0, 4)
  const compBase = ['Apex', 'Nimbus', 'Stellar', 'Keystone'][Math.floor(rnd() * 4)]
  const synthNames = [`${compBase} Prime`, `${compBase} Go`, `BudgetLine ${category.split(' ')[0] || 'One'}`]
  const rivalNames = userComps.length ? userComps : synthNames
  const competitors = [
    { name: name.length > 24 ? name.slice(0, 24) + '…' : name, us: true, price: p, rating, reviews: reviewCount, share: Math.round(6 + rnd() * 10) },
    ...rivalNames.map((rn, i) => {
      const mult = [1.5 + rnd() * 0.6, 1.1 + rnd() * 0.3, 0.55 + rnd() * 0.2, 0.9 + rnd() * 0.4][i] || 1 + rnd()
      return {
        name: rn,
        us: false,
        price: Math.round(p * mult * 100) / 100,
        rating: Math.round((rating + (i === 0 ? 0.25 : rnd() * 0.4 - 0.15)) * 10) / 10,
        reviews: Math.round(reviewCount * (1.5 + rnd() * 4)),
        share: Math.round(22 - i * 5 + rnd() * 8),
      }
    }),
  ]

  const gaps = pickN(GAP_TEMPLATES[isService ? 'service' : 'product'], 4, rnd)
    .map((g, i) => ({
      ...g,
      id: `gen-${i}`,
      evidence: `Signal synthesized from the simulated ${srcNames.join(', ')} feedback, pricing position and ${isService ? 'acquisition' : 'channel'} mix for ${name}.`,
      opportunity: Math.round(80 - i * 14 - rnd() * 8),
    }))
    .sort((a, b) => b.opportunity - a.opportunity)

  const dims = [
    { key: 'pricing', name: 'Pricing', score: Math.round(55 + rnd() * 30) },
    { key: 'sales', name: isService ? 'Growth' : 'Sales', score: Math.round(55 + growth * 900 + rnd() * 12) },
    { key: 'customer', name: 'Customer', score: Math.round(40 + rating * 8 + rnd() * 6) },
    { key: 'product', name: isService ? 'Service' : 'Product', score: Math.round(55 + rnd() * 28) },
  ].map((d) => ({ ...d, score: Math.min(95, d.score), note: 'Synthesized from the simulated dataset for this analysis.' }))
  const overall = Math.round(dims.reduce((a, d) => a + d.score, 0) / dims.length)

  const recommendations = gaps.slice(0, 3).map((g, i) => ({
    title: `Close: ${g.title.toLowerCase()}`,
    priority: `P${i}`,
    detail: `Prioritized from simulated evidence — severity ${g.severity}, effort ${g.effort}. ${g.impact}`,
    expected: `Health +${Math.max(2, Math.round(g.opportunity / 12))}–${Math.max(3, Math.round(g.opportunity / 9))} pts`,
    gapRef: g.id,
  }))

  const channelDefaults = isService ? ['Organic & SEO', 'Paid ads', 'Referrals'] : ['Own website', 'Amazon', 'Retail']
  const mixNames = channels.length ? channels.slice(0, 5) : channelDefaults
  const mixWeights = mixNames.map(() => 0.5 + rnd())
  const mixSum = mixWeights.reduce((a, b) => a + b, 0)
  let acc = 0
  const channelMix = mixNames.map((n, i) => {
    const pct = i === mixNames.length - 1 ? 100 - acc : Math.round((mixWeights[i] / mixSum) * 100)
    acc += pct
    return { name: n, pct }
  })

  return {
    id: `custom-${seed.toString(36)}`,
    isDemo: false,
    generated: true,
    kind,
    name,
    shortName: name.length > 20 ? name.slice(0, 20) + '…' : name,
    category,
    audience,
    featuresNote: features,
    price: p,
    cost: Number(cost) || Math.round(p * (isService ? 0.25 : 0.42) * 100) / 100,
    launched: 'Sep 2025',
    channels: mixNames,
    health: { overall, dims },
    months: MONTHS,
    unitsByMonth,
    revenueByMonth,
    ratingByMonth,
    returnsPctByMonth,
    channelMix,
    regions: [
      { name: 'North America', pct: 40 + Math.round(rnd() * 10) },
      { name: 'Europe', pct: 25 + Math.round(rnd() * 10) },
      { name: 'Asia-Pacific', pct: 15 + Math.round(rnd() * 5) },
      { name: 'Rest of world', pct: 8 },
    ],
    reviews: {
      count: reviewCount,
      avg: rating,
      distribution,
      themes,
      quotes: [
        { text: `Synthesized highlight: customers consistently praise ${posThemes[0].toLowerCase()}.`, stars: 5, theme: posThemes[0], source: `${sourceData[0].name} · simulated` },
        { text: `Synthesized concern: the most common complaint cluster is ${negThemes[0].toLowerCase()}.`, stars: 2, theme: negThemes[0], source: `${sourceData[sourceData.length - 1].name} · simulated` },
        { text: `Synthesized signal: buyers comparing against ${rivalNames[0]} cite price as the deciding factor.`, stars: 4, theme: posThemes[1], source: 'Simulated · 2026' },
      ],
      nps,
      npsTrend,
    },
    sources: sourceData,
    competitors,
    featureLabels: null,
    gaps,
    recommendations,
  }
}
