// Minimal inline icon set (16/18px stroke icons)
const base = {
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: 1.8,
  strokeLinecap: 'round',
  strokeLinejoin: 'round',
}

const Icon = ({ children, size = 17 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" {...base} aria-hidden="true">
    {children}
  </svg>
)

export const I = {
  logo: ({ size = 22 }) => (
    <svg width={size} height={size} viewBox="0 0 32 32" aria-hidden="true">
      <rect width="32" height="32" rx="8" fill="var(--accent)" />
      <circle cx="14" cy="14" r="6.5" fill="none" stroke="#fff" strokeWidth="2.5" />
      <line x1="19" y1="19" x2="25" y2="25" stroke="#fff" strokeWidth="2.5" strokeLinecap="round" />
    </svg>
  ),
  overview: (p) => <Icon {...p}><rect x="3" y="3" width="7" height="9" rx="1.5"/><rect x="14" y="3" width="7" height="5" rx="1.5"/><rect x="14" y="12" width="7" height="9" rx="1.5"/><rect x="3" y="16" width="7" height="5" rx="1.5"/></Icon>,
  products: (p) => <Icon {...p}><path d="M21 8l-9-5-9 5v8l9 5 9-5V8z"/><path d="M3.3 8.3L12 13l8.7-4.7"/><path d="M12 13v8"/></Icon>,
  analysis: (p) => <Icon {...p}><path d="M3 20h18"/><path d="M6 16v-5"/><path d="M11 16V7"/><path d="M16 16v-8"/><path d="M21 16V4"/></Icon>,
  gaps: (p) => <Icon {...p}><path d="M12 3v18"/><path d="M5 8l7-5 7 5"/><path d="M5 16l7 5 7-5" opacity="0.45"/></Icon>,
  customers: (p) => <Icon {...p}><circle cx="9" cy="8" r="3.4"/><path d="M2.8 20c.7-3.5 3.2-5.4 6.2-5.4s5.5 1.9 6.2 5.4"/><path d="M16 5.2a3.4 3.4 0 010 5.8"/><path d="M17.8 14.9c1.9.8 3.1 2.5 3.4 5.1"/></Icon>,
  competition: (p) => <Icon {...p}><path d="M8 21h8"/><path d="M12 17v4"/><path d="M7 4h10v6a5 5 0 01-10 0V4z"/><path d="M7 6H4a3 3 0 003 4"/><path d="M17 6h3a3 3 0 01-3 4"/></Icon>,
  simulator: (p) => <Icon {...p}><path d="M4 21v-7"/><path d="M4 10V3"/><path d="M12 21v-9"/><path d="M12 8V3"/><path d="M20 21v-5"/><path d="M20 12V3"/><circle cx="4" cy="12" r="2"/><circle cx="12" cy="10" r="2"/><circle cx="20" cy="14" r="2"/></Icon>,
  reports: (p) => <Icon {...p}><path d="M14 3H6a2 2 0 00-2 2v14a2 2 0 002 2h12a2 2 0 002-2V9l-6-6z"/><path d="M14 3v6h6"/><path d="M9 13h6"/><path d="M9 17h6"/></Icon>,
  menu: (p) => <Icon {...p}><path d="M4 7h16"/><path d="M4 12h16"/><path d="M4 17h16"/></Icon>,
  close: (p) => <Icon {...p}><path d="M6 6l12 12"/><path d="M18 6L6 18"/></Icon>,
  sun: (p) => <Icon {...p}><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></Icon>,
  moon: (p) => <Icon {...p}><path d="M21 12.8A9 9 0 1111.2 3 7 7 0 0021 12.8z"/></Icon>,
  chevD: (p) => <Icon {...p}><path d="M6 9l6 6 6-6"/></Icon>,
  arrowR: (p) => <Icon {...p}><path d="M5 12h14"/><path d="M13 6l6 6-6 6"/></Icon>,
  plus: (p) => <Icon {...p}><path d="M12 5v14"/><path d="M5 12h14"/></Icon>,
  check: (p) => <Icon {...p}><path d="M4 12.5l5 5L20 6.5"/></Icon>,
  x: (p) => <Icon {...p}><path d="M6 6l12 12"/><path d="M18 6L6 18"/></Icon>,
  alert: (p) => <Icon {...p}><path d="M12 3l10 17H2L12 3z"/><path d="M12 10v4"/><path d="M12 17.5v.5"/></Icon>,
  spark: (p) => <Icon {...p}><path d="M12 2l2.1 6.4L21 10l-6.9 1.6L12 18l-2.1-6.4L3 10l6.9-1.6L12 2z"/></Icon>,
  print: (p) => <Icon {...p}><path d="M6 9V3h12v6"/><rect x="3" y="9" width="18" height="8" rx="2"/><path d="M6 14h12v7H6z"/></Icon>,
  trash: (p) => <Icon {...p}><path d="M4 7h16"/><path d="M9 7V4h6v3"/><path d="M6 7l1 14h10l1-14"/></Icon>,
  target: (p) => <Icon {...p}><circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1.2" fill="currentColor"/></Icon>,
  voice: (p) => <Icon {...p}><path d="M21 12a8 8 0 01-8 8H4l2-3a8 8 0 1115-5z"/><path d="M8.5 12h.01M12 12h.01M15.5 12h.01"/></Icon>,
  scale: (p) => <Icon {...p}><path d="M12 3v18"/><path d="M8 21h8"/><path d="M5 7h14"/><path d="M5 7l-2.5 6a3 3 0 005 0L5 7z"/><path d="M19 7l-2.5 6a3 3 0 005 0L19 7z"/></Icon>,
}
