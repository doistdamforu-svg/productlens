import { createContext, useContext, useEffect, useMemo, useState } from 'react'
import { demoProduct } from '../data/demoData'

const AppContext = createContext(null)

const LS_PRODUCTS = 'productlens.products'
const LS_THEME = 'productlens.theme'

function loadStoredProducts() {
  try {
    const raw = localStorage.getItem(LS_PRODUCTS)
    return raw ? JSON.parse(raw) : []
  } catch {
    return []
  }
}

export function AppProvider({ children }) {
  const [customProducts, setCustomProducts] = useState(loadStoredProducts)
  const [currentId, setCurrentId] = useState(demoProduct.id)
  const [theme, setTheme] = useState(() => localStorage.getItem(LS_THEME) || 'system')

  const products = useMemo(() => [demoProduct, ...customProducts], [customProducts])
  const product = products.find((p) => p.id === currentId) || demoProduct

  useEffect(() => {
    localStorage.setItem(LS_PRODUCTS, JSON.stringify(customProducts))
  }, [customProducts])

  useEffect(() => {
    const mq = window.matchMedia('(prefers-color-scheme: dark)')
    const apply = () => {
      const resolved = theme === 'system' ? (mq.matches ? 'dark' : 'light') : theme
      document.documentElement.dataset.theme = resolved
    }
    apply()
    localStorage.setItem(LS_THEME, theme)
    mq.addEventListener('change', apply)
    return () => mq.removeEventListener('change', apply)
  }, [theme])

  const addProduct = (p) => {
    setCustomProducts((prev) => {
      const without = prev.filter((x) => x.id !== p.id)
      return [...without, p]
    })
    setCurrentId(p.id)
  }

  const removeProduct = (id) => {
    setCustomProducts((prev) => prev.filter((x) => x.id !== id))
    if (currentId === id) setCurrentId(demoProduct.id)
  }

  const value = {
    products,
    product,
    currentId,
    setCurrentId,
    addProduct,
    removeProduct,
    theme,
    setTheme,
  }
  return <AppContext.Provider value={value}>{children}</AppContext.Provider>
}

export function useApp() {
  return useContext(AppContext)
}
