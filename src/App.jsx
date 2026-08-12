import { lazy, Suspense } from 'react'
import { HashRouter, Routes, Route } from 'react-router-dom'
import { AppProvider } from './context/AppContext'
import AppShell from './components/AppShell'

// three.js is heavy — stream the 3D lens in after first paint
const LensBackground = lazy(() => import('./components/LensBackground'))
import Landing from './pages/Landing'
import Overview from './pages/app/Overview'
import Products from './pages/app/Products'
import Analysis from './pages/app/Analysis'
import Gaps from './pages/app/Gaps'
import Customers from './pages/app/Customers'
import Competition from './pages/app/Competition'
import Simulator from './pages/app/Simulator'
import Reports from './pages/app/Reports'

// HashRouter keeps deep links working on any static host
// (Vercel, Netlify, GitHub Pages) with zero rewrite config.
export default function App() {
  return (
    <AppProvider>
      <Suspense fallback={null}>
        <LensBackground />
      </Suspense>
      <HashRouter>
        <Routes>
          <Route path="/" element={<Landing />} />
          <Route path="/app" element={<AppShell />}>
            <Route index element={<Overview />} />
            <Route path="products" element={<Products />} />
            <Route path="analysis" element={<Analysis />} />
            <Route path="gaps" element={<Gaps />} />
            <Route path="customers" element={<Customers />} />
            <Route path="competition" element={<Competition />} />
            <Route path="simulator" element={<Simulator />} />
            <Route path="reports" element={<Reports />} />
          </Route>
        </Routes>
      </HashRouter>
    </AppProvider>
  )
}
