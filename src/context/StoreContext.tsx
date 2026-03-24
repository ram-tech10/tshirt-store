/* Context module exports both provider and hook. */
/* eslint-disable react-refresh/only-export-components */
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react'
import type { Product } from '../types/product'

const CATALOG_URL =
  'https://my-json-server.typicode.com/Gulzeesh/demo/products'
const STORAGE_KEY = 'tshirt-store-cart'

type CartMap = Record<number, number>

type StoreContextValue = {
  products: Product[]
  loading: boolean
  error: string | null
  cart: CartMap
  stockMessage: string | null
  clearStockMessage: () => void
  addToCart: (productId: number, amount?: number) => void
  setCartQuantity: (productId: number, quantity: number) => void
  removeFromCart: (productId: number) => void
  cartItemCount: number
  cartSubtotal: number
  getProduct: (id: number) => Product | undefined
}

const StoreContext = createContext<StoreContextValue | null>(null)

function loadCart(): CartMap {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return {}
    const parsed = JSON.parse(raw) as unknown
    if (!parsed || typeof parsed !== 'object') return {}
    const out: CartMap = {}
    for (const [k, v] of Object.entries(parsed as Record<string, unknown>)) {
      const id = Number(k)
      const qty = Number(v)
      if (Number.isFinite(id) && Number.isFinite(qty) && qty > 0) {
        out[id] = qty
      }
    }
    return out
  } catch {
    return {}
  }
}

export function StoreProvider({ children }: { children: ReactNode }) {
  const [products, setProducts] = useState<Product[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [cart, setCart] = useState<CartMap>(() => loadCart())
  const [stockMessage, setStockMessage] = useState<string | null>(null)

  useEffect(() => {
    let cancelled = false
    fetch(CATALOG_URL)
      .then((res) => {
        if (!res.ok) throw new Error('Could not load catalogue')
        return res.json() as Promise<Product[]>
      })
      .then((data) => {
        if (!cancelled) setProducts(Array.isArray(data) ? data : [])
      })
      .catch(() => {
        if (!cancelled) setError('Failed to load products. Please try again.')
      })
      .finally(() => {
        if (!cancelled) setLoading(false)
      })
    return () => {
      cancelled = true
    }
  }, [])

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(cart))
  }, [cart])

  const getProduct = useCallback(
    (id: number) => products.find((p) => p.id === id),
    [products],
  )

  const showStockError = useCallback((message: string) => {
    setStockMessage(message)
  }, [])

  const clearStockMessage = useCallback(() => setStockMessage(null), [])

  const addToCart = useCallback(
    (productId: number, amount = 1) => {
      const p = getProduct(productId)
      if (!p) return
      if (p.quantity <= 0) {
        showStockError(`${p.name} is out of stock.`)
        return
      }
      const current = cart[productId] ?? 0
      const next = current + amount
      if (next > p.quantity) {
        showStockError(
          `Only ${p.quantity} available for ${p.name}. You already have ${current} in your cart.`,
        )
        return
      }
      setCart((prev) => ({ ...prev, [productId]: next }))
      setStockMessage(null)
    },
    [cart, getProduct, showStockError],
  )

  const setCartQuantity = useCallback(
    (productId: number, quantity: number) => {
      const p = getProduct(productId)
      if (!p) return
      const q = Math.floor(quantity)
      if (q <= 0) {
        setCart((prev) => {
          const next = { ...prev }
          delete next[productId]
          return next
        })
        return
      }
      if (q > p.quantity) {
        showStockError(`Only ${p.quantity} available for ${p.name}.`)
        return
      }
      setCart((prev) => ({ ...prev, [productId]: q }))
      setStockMessage(null)
    },
    [getProduct, showStockError],
  )

  const removeFromCart = useCallback((productId: number) => {
    setCart((prev) => {
      const next = { ...prev }
      delete next[productId]
      return next
    })
    setStockMessage(null)
  }, [])

  const { cartItemCount, cartSubtotal } = useMemo(() => {
    let count = 0
    let subtotal = 0
    for (const [idStr, qty] of Object.entries(cart)) {
      const id = Number(idStr)
      const p = products.find((x) => x.id === id)
      if (!p || qty <= 0) continue
      count += qty
      subtotal += p.price * qty
    }
    return { cartItemCount: count, cartSubtotal: subtotal }
  }, [cart, products])

  const value = useMemo<StoreContextValue>(
    () => ({
      products,
      loading,
      error,
      cart,
      stockMessage,
      clearStockMessage,
      addToCart,
      setCartQuantity,
      removeFromCart,
      cartItemCount,
      cartSubtotal,
      getProduct,
    }),
    [
      products,
      loading,
      error,
      cart,
      stockMessage,
      clearStockMessage,
      addToCart,
      setCartQuantity,
      removeFromCart,
      cartItemCount,
      cartSubtotal,
      getProduct,
    ],
  )

  return (
    <StoreContext.Provider value={value}>{children}</StoreContext.Provider>
  )
}

export function useStore() {
  const ctx = useContext(StoreContext)
  if (!ctx) throw new Error('useStore must be used within StoreProvider')
  return ctx
}
