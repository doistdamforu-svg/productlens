// AeroPulse X1 Wireless Gaming Mouse — realistic simulated demo dataset.
// All competitor brands are fictional; every number is generated for the demo.

export const demoProduct = {
  id: 'aeropulse-x1',
  isDemo: true,
  kind: 'product',
  name: 'AeroPulse X1 Wireless Gaming Mouse',
  shortName: 'AeroPulse X1',
  category: 'Gaming Peripherals',
  price: 79.99,
  cost: 31.5,
  launched: 'Sep 2025',
  channels: ['Direct (D2C)', 'Amazon', 'Retail'],

  health: {
    overall: 72,
    dims: [
      { key: 'pricing', name: 'Pricing', score: 68, note: 'Priced well below premium rivals but battery gap limits upsell headroom.' },
      { key: 'sales', name: 'Sales', score: 74, note: 'Steady unit growth; holiday spike retained ~70% of its lift.' },
      { key: 'customer', name: 'Customer', score: 71, note: '4.2★ average, but battery complaints are rising quarter over quarter.' },
      { key: 'product', name: 'Product', score: 75, note: 'Strong sensor & weight; trails segment on battery and polling rate.' },
    ],
  },

  months: ['Sep', 'Oct', 'Nov', 'Dec', 'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug'],
  unitsByMonth: [1850, 2210, 2980, 4620, 3380, 3120, 3410, 3660, 3520, 3890, 4120, 4310],
  revenueByMonth: [147900, 176700, 238300, 369400, 270300, 249500, 272700, 292700, 281500, 311100, 329500, 344700],
  ratingByMonth: [4.5, 4.4, 4.4, 4.3, 4.2, 4.2, 4.2, 4.1, 4.2, 4.2, 4.1, 4.2],
  returnsPctByMonth: [2.1, 2.3, 2.2, 3.1, 3.4, 3.2, 3.0, 3.3, 3.1, 3.2, 3.4, 3.3],

  channelMix: [
    { name: 'Direct (D2C)', pct: 38 },
    { name: 'Amazon', pct: 44 },
    { name: 'Retail', pct: 18 },
  ],

  regions: [
    { name: 'North America', pct: 46 },
    { name: 'Europe', pct: 31 },
    { name: 'Asia-Pacific', pct: 17 },
    { name: 'Rest of world', pct: 6 },
  ],

  reviews: {
    count: 1284,
    avg: 4.2,
    distribution: [
      // stars 5 → 1
      { stars: 5, count: 634 },
      { stars: 4, count: 342 },
      { stars: 3, count: 128 },
      { stars: 2, count: 89 },
      { stars: 1, count: 91 },
    ],
    // theme sentiment: mentions split into positive / neutral / negative
    themes: [
      { name: 'Comfort & ergonomics', pos: 412, neu: 64, neg: 38 },
      { name: 'Value for money', pos: 388, neu: 71, neg: 44 },
      { name: 'Click latency & sensor', pos: 296, neu: 58, neg: 31 },
      { name: 'Build quality', pos: 204, neu: 96, neg: 88 },
      { name: 'Software experience', pos: 92, neu: 74, neg: 176 },
      { name: 'Battery life', pos: 64, neu: 52, neg: 238 },
    ],
    quotes: [
      { text: 'Shape is perfect for claw grip and it feels way lighter than 62g. Best mouse I’ve used under $100.', stars: 5, theme: 'Comfort & ergonomics', source: 'Amazon · Mar 2026' },
      { text: 'Sensor is flawless and the clicks are crisp, but I’m charging this thing twice a week. My old mouse lasted a month.', stars: 3, theme: 'Battery life', source: 'Direct store · May 2026' },
      { text: 'The companion app crashed twice while remapping buttons, and there’s still no macOS version.', stars: 2, theme: 'Software experience', source: 'Amazon · Jun 2026' },
      { text: 'For $80 this competes with mice double the price. Insane value.', stars: 5, theme: 'Value for money', source: 'Retail partner · Feb 2026' },
      { text: 'Great performance but the side buttons started rattling after two months.', stars: 3, theme: 'Build quality', source: 'Amazon · Jul 2026' },
      { text: 'Battery died mid-tournament. 45 hours is just not enough in 2026.', stars: 2, theme: 'Battery life', source: 'Direct store · Jul 2026' },
    ],
    nps: 34,
    npsTrend: [41, 40, 39, 38, 37, 36, 36, 35, 35, 34, 34, 34],
  },

  // simulated feedback gathered per source
  sources: [
    { name: 'Amazon', reviews: 612, rating: 4.1, highlight: 'Value for money', complaint: 'Battery life' },
    { name: 'Own website', reviews: 388, rating: 4.4, highlight: 'Comfort & ergonomics', complaint: 'Software experience' },
    { name: 'Flipkart', reviews: 178, rating: 4.0, highlight: 'Click latency & sensor', complaint: 'Battery life' },
    { name: 'Retail partners', reviews: 106, rating: 4.2, highlight: 'Build quality', complaint: 'Battery life' },
  ],

  competitors: [
    {
      name: 'AeroPulse X1', us: true, price: 79.99, rating: 4.2, reviews: 1284, share: 9,
      weightG: 62, dpi: 26000, pollingHz: 1000, batteryH: 45, wirelessCharging: false, macSoftware: false, warrantyY: 2,
    },
    {
      name: 'GlideTech Falcon Pro', us: false, price: 149.99, rating: 4.6, reviews: 8412, share: 27,
      weightG: 58, dpi: 32000, pollingHz: 4000, batteryH: 95, wirelessCharging: true, macSoftware: true, warrantyY: 2,
    },
    {
      name: 'Vortex V2 Elite', us: false, price: 159.99, rating: 4.5, reviews: 6120, share: 22,
      weightG: 54, dpi: 30000, pollingHz: 8000, batteryH: 90, wirelessCharging: false, macSoftware: true, warrantyY: 2,
    },
    {
      name: 'NovaGrip Striker', us: false, price: 99.99, rating: 4.3, reviews: 3355, share: 14,
      weightG: 68, dpi: 26000, pollingHz: 2000, batteryH: 80, wirelessCharging: false, macSoftware: true, warrantyY: 1,
    },
    {
      name: 'PulseCore M7', us: false, price: 49.99, rating: 4.0, reviews: 5230, share: 12,
      weightG: 74, dpi: 18000, pollingHz: 1000, batteryH: 70, wirelessCharging: false, macSoftware: false, warrantyY: 1,
    },
  ],
  // remaining share = "Other"
  featureLabels: [
    { key: 'weightG', name: 'Weight', unit: 'g', betterLow: true },
    { key: 'dpi', name: 'Max DPI', unit: '', betterLow: false },
    { key: 'pollingHz', name: 'Polling rate', unit: 'Hz', betterLow: false },
    { key: 'batteryH', name: 'Battery life', unit: 'h', betterLow: false },
    { key: 'wirelessCharging', name: 'Wireless charging', bool: true },
    { key: 'macSoftware', name: 'macOS software', bool: true },
    { key: 'warrantyY', name: 'Warranty', unit: 'yr', betterLow: false },
  ],

  gaps: [
    {
      id: 'battery',
      title: 'Battery life trails the segment by ~45%',
      severity: 'high',
      evidence: '45h vs. an 83h competitor average. 238 negative review mentions (18.5% of all reviews) — the #1 complaint theme and rising 3 quarters straight.',
      impact: 'Primary driver of lost premium-tier conversions; correlates with the NPS slide from 41 → 34.',
      effort: 'High',
      opportunity: 86,
    },
    {
      id: 'polling',
      title: 'No 4K/8K polling rate option',
      severity: 'high',
      evidence: 'Top three rivals ship 2000–8000 Hz. Esports reviewers cite 1000 Hz as the X1’s main spec-sheet weakness.',
      impact: 'Blocks credibility with the competitive-play segment that anchors the category’s word of mouth.',
      effort: 'Medium',
      opportunity: 74,
    },
    {
      id: 'software',
      title: 'Companion software instability & no macOS support',
      severity: 'medium',
      evidence: '176 negative mentions; crash reports concentrated on the button-remap flow. macOS requests appear in 6% of support tickets.',
      impact: 'Software is the #2 complaint theme and drags an otherwise strong hardware rating.',
      effort: 'Medium',
      opportunity: 68,
    },
    {
      id: 'buildqa',
      title: 'Side-button rattle emerging after ~2 months of use',
      severity: 'medium',
      evidence: 'Build-quality negative mentions doubled since Q1; return-rate crept from 2.1% to 3.3%.',
      impact: 'Early-life defect pattern threatens the 4★+ rating and inflates warranty cost.',
      effort: 'Low',
      opportunity: 55,
    },
    {
      id: 'wireless-charging',
      title: 'No wireless charging / dock ecosystem',
      severity: 'low',
      evidence: 'Only the segment leader offers it; 41 review mentions ask for a dock.',
      impact: 'Differentiation opportunity rather than an active leak — pairs naturally with a battery fix.',
      effort: 'High',
      opportunity: 38,
    },
  ],

  recommendations: [
    {
      title: 'Ship a battery-first hardware revision (X1 Pro)',
      priority: 'P0',
      detail: 'Target 90h+ with a higher-density cell and firmware power gating. Addresses the #1 complaint theme, the NPS slide, and the premium-tier conversion gap in one move.',
      expected: 'Health +8–11 pts · supports a $99 premium SKU',
      gapRef: 'battery',
    },
    {
      title: 'Release a 4K polling dongle as an accessory',
      priority: 'P1',
      detail: 'A $24.99 add-on dongle unlocks the esports segment without a full board respin, and up-sells the installed base.',
      expected: 'Health +4–6 pts · ~7% attach-rate revenue',
      gapRef: 'polling',
    },
    {
      title: 'Stabilize the remap flow, then ship macOS beta',
      priority: 'P1',
      detail: 'Fix the two crash clusters in button remapping (63% of software complaints), then a macOS beta converts the #2 complaint theme into a differentiator vs. PulseCore.',
      expected: 'Health +3–5 pts · cuts support tickets ~15%',
      gapRef: 'software',
    },
    {
      title: 'Add side-button assembly fix to the running change',
      priority: 'P2',
      detail: 'Low-effort tooling fix for the rattle defect; reverses the return-rate creep before it compounds into the rating.',
      expected: 'Returns back under 2.5% · protects 4.2★',
      gapRef: 'buildqa',
    },
  ],
}

export const demoBaselines = {
  // simulator baselines derived from the trailing 3 months
  monthlyUnits: 4107,
  price: 79.99,
  cost: 31.5,
  rating: 4.2,
  health: 72,
}
