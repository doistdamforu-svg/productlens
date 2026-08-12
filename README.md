# ProductLens

**A product analytics workspace.** ProductLens turns sales, pricing, customer-review and competitor data into ranked, evidence-backed product decisions — a health score you can defend, gaps ordered by opportunity, and a simulator for testing a roadmap before you commit to it.

**[▶ Open the live demo](https://doistdamforu-svg.github.io/productlens/)** — no sign-up; it loads a full worked example.

It's a responsive **web application**, not a marketing site and not a mobile app. The landing page is just the door; the workspace is the product.

---

## The workspace

Eight sections, each answering one question a product manager actually has to answer:

| Section | The question it answers |
|---|---|
| **Overview** | How healthy is this product right now, and what should I look at first? |
| **Products** | Which product am I analysing, and how do my products compare? |
| **Analysis** | Where does it sit on price, margin, momentum and quality? |
| **Gaps** | What is leaking value, ranked by how much closing it is worth? |
| **Customers** | What are buyers actually saying, and which complaint moves the rating? |
| **Competition** | Where do I sit against the field on price, rating, share and specs? |
| **Simulator** | What happens to revenue, margin and health if I change price or ship X? |
| **Reports** | Can I hand this to a stakeholder without rewriting it? |

## How the analysis works

**Health score (0–100).** A composite of four scored dimensions — pricing power, sales momentum, customer sentiment and product competitiveness. The Overview breaks out each dimension so the number is auditable rather than a black box.

**Gap ranking.** Every gap carries explicit *evidence* (review volume, spec deltas, return-rate movement), an *impact* statement, a severity, an effort estimate, and a 0–100 opportunity score that drives the ordering. Recommendations are derived from the top gaps and tagged P0/P1/P2 with an expected health delta.

**What-if simulation.** Price changes run through a constant-elasticity demand model (−1.6), marketing spend has diminishing returns, and each roadmap move carries a unit-cost, rating and health impact. Output is a before/after on units, revenue, gross profit, rating and health, plus a 12-month projection against doing nothing. It's directional, and the UI says so — it is not a forecast.

**Charts.** Hand-built SVG, no chart library, so every mark follows one spec: thin bars with rounded data-ends, hairline gridlines, 2px surface gaps instead of borders, and selective direct labels rather than a number on every point. The categorical palette is validated for colourblind separation and contrast in both themes. Dual-axis charts are banned — two y-scales invent correlations that aren't in the data.

## Analysing your own product or service

A five-step intake wizard collects everything needed, with **different question sets by type**:

- **Physical product** — unit cost, units/month, features, where it's sold (Amazon, Flipkart, retail)
- **Service / subscription** — active customers, monthly churn, offerings, acquisition channels

The whole app re-vocabularises for services: *active customers* replaces *units*, *churn rate* replaces *return rate*, *acquisition mix* replaces *channel mix*, and growth curves replace seasonal unit sales.

You then choose which feedback sources to gather from — Amazon, Flipkart, Trustpilot and Google Reviews for products; G2, Capterra, Trustpilot and app stores for services — and a gathering step compiles per-source results into the analysis.

> ### A note on the data
> This is a front-end prototype with no backend. Marketplace gathering is **simulated deterministically** from your inputs — the same inputs always produce the same analysis — and **no live requests are made**. Every generated view says so in the UI. A production build would connect official APIs such as the Amazon SP-API and review-platform APIs.

## Interface

The workspace is built for density and legibility: a persistent sidebar, near-opaque surfaces, and high-contrast charts, so the analysis holds your attention rather than the chrome. It's fully responsive — sidebar on desktop, drawer navigation on tablet, bottom navigation with stacked cards and horizontally scrollable tables on mobile — with light and dark themes that persist across visits, and a print stylesheet so Reports exports cleanly to PDF.

The landing page carries one piece of brand: an interactive 3D magnifying lens rendered with three.js. It is deliberately confined there — the workspace runs without it, so nothing moves behind your data.

## Tech stack

React 18 · Vite 5 · React Router (HashRouter) · three.js (landing page only) · hand-rolled SVG charts

## Getting started

```bash
npm install
npm run dev
```

Then open http://localhost:5173

## Build

```bash
npm run build
```

Outputs static files to `dist/`. The app uses `HashRouter` and a relative base path, so it deploys to any static host — GitHub Pages, Vercel or Netlify — with no rewrite configuration.

## License

MIT
