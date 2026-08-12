# ProductLens

A browser-based **Product Intelligence** prototype that helps product managers turn product, sales, customer and competitor data into actionable product decisions.

ProductLens is a responsive **web application** (SaaS-style), not a marketing site and not a mobile app. The landing page is only the entry point — the main experience is the application workspace.

## Features

- **Product Health Score** — one 0–100 composite across pricing, sales, customer and product signals
- **Product Analysis** — pricing position, sales momentum, margin, quality signals, channel & regional splits
- **Product Gaps** — evidence-backed gaps ranked by opportunity, severity and effort
- **Customer Voice** — per-source feedback, theme sentiment, rating distribution, NPS trend, representative quotes
- **Competition** — price-vs-rating positioning, market share, spec-level feature matrix
- **What-If Simulator** — model price changes, marketing spend and roadmap moves with live projections
- **Reports** — a decision-ready executive summary, printable to PDF

### Analyze a product *or* a service

A five-step intake wizard asks for everything about the offering, with different question sets for a **physical product** (unit cost, units/month, where it's sold) versus a **service/subscription** (active customers, churn, acquisition channels). You then choose which feedback sources to gather from — Amazon, Flipkart, Trustpilot, Google Reviews for products; G2, Capterra, app stores for services — and a gathering step compiles the analysis per source.

> **Note on data:** this is a front-end prototype with no backend. Marketplace "gathering" is **simulated deterministically** from your inputs (the same inputs always produce the same analysis) — no live requests are made. A production build would connect official APIs such as the Amazon SP-API and review-platform APIs.

### Interface

- **Glassmorphic UI** — frosted translucent surfaces over a gradient field, with hover-lift micro-interactions
- **Interactive 3D lens** — a refractive magnifying glass (three.js) rides a spiral orbit while spinning; flick the cursor to throw momentum into it
- **Simulated wind** — ribbon streaks advected through a turbulent flow field that deflects around the lens
- **Light & dark themes** — toggle in the landing nav and the app topbar; persists across visits
- Fully responsive: sidebar workspace on desktop, drawer navigation on tablet, bottom nav and stacked cards on mobile

## Tech stack

React 18 · Vite 5 · React Router (HashRouter) · three.js · hand-rolled SVG charts (no chart library)

Chart colors follow a categorical palette validated for colorblind separation and contrast in both light and dark modes.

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

Outputs static files to `dist/`. The app uses `HashRouter` and a relative base path, so the build deploys to any static host — Vercel, Netlify or GitHub Pages — with no rewrite configuration.

## License

MIT
