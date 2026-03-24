import { useMemo } from 'react'
import { Link } from 'react-router-dom'
import { useStore } from '../context/StoreContext'
import { formatPrice } from '../utils/formatPrice'

export function CartPage() {
  const {
    products,
    loading,
    cart,
    setCartQuantity,
    removeFromCart,
    cartSubtotal,
    stockMessage,
    clearStockMessage,
  } = useStore()

  const lines = useMemo(() => {
    const rows: {
      id: number
      qty: number
      product: (typeof products)[number]
    }[] = []
    for (const [idStr, qty] of Object.entries(cart)) {
      const id = Number(idStr)
      const product = products.find((p) => p.id === id)
      if (!product || qty <= 0) continue
      rows.push({ id, qty, product })
    }
    rows.sort((a, b) => a.product.name.localeCompare(b.product.name))
    return rows
  }, [cart, products])

  const currency = lines[0]?.product.currency ?? 'INR'

  if (loading) {
    return (
      <div className="page cart-page">
        <p className="muted">Loading…</p>
      </div>
    )
  }

  return (
    <div className="page cart-page">
      <h1 className="page-title">Shopping cart</h1>

      {stockMessage ? (
        <p className="error-banner" role="alert">
          {stockMessage}
        </p>
      ) : null}

      {lines.length === 0 ? (
        <div className="cart-empty">
          <p className="muted">Your cart is empty.</p>
          <Link to="/" className="btn primary">
            Browse catalogue
          </Link>
        </div>
      ) : (
        <>
          <ul className="cart-lines">
            {lines.map(({ id, qty, product }) => (
              <li key={id} className="cart-line">
                <img
                  className="cart-line-image"
                  src={product.imageURL}
                  alt=""
                  width={96}
                  height={96}
                />
                <div className="cart-line-info">
                  <h2 className="cart-line-title">{product.name}</h2>
                  <p className="cart-line-meta">
                    {product.color} · {product.type} · {product.gender}
                  </p>
                  <p className="cart-line-unit">
                    {formatPrice(product.price, product.currency)} each
                  </p>
                </div>
                <div className="cart-line-qty">
                  <label className="qty-label" htmlFor={`qty-${id}`}>
                    Quantity
                  </label>
                  <div className="qty-controls">
                    <button
                      type="button"
                      className="btn icon"
                      aria-label="Decrease quantity"
                      onClick={() => {
                        clearStockMessage()
                        setCartQuantity(id, qty - 1)
                      }}
                    >
                      −
                    </button>
                    <input
                      id={`qty-${id}`}
                      type="number"
                      className="input qty-input"
                      min={1}
                      max={product.quantity}
                      value={qty}
                      onChange={(e) => {
                        clearStockMessage()
                        const n = Number(e.target.value)
                        if (!Number.isFinite(n)) return
                        setCartQuantity(id, n)
                      }}
                    />
                    <button
                      type="button"
                      className="btn icon"
                      aria-label="Increase quantity"
                      onClick={() => {
                        clearStockMessage()
                        setCartQuantity(id, qty + 1)
                      }}
                    >
                      +
                    </button>
                  </div>
                  <p className="cart-line-stock muted">
                    Max {product.quantity}
                  </p>
                </div>
                <div className="cart-line-total">
                  <p className="line-subtotal">
                    {formatPrice(product.price * qty, product.currency)}
                  </p>
                  <button
                    type="button"
                    className="btn text danger"
                    onClick={() => {
                      clearStockMessage()
                      removeFromCart(id)
                    }}
                  >
                    Remove
                  </button>
                </div>
              </li>
            ))}
          </ul>

          <footer className="cart-footer">
            <p className="cart-total">
              Total:{' '}
              <strong>{formatPrice(cartSubtotal, currency)}</strong>
            </p>
            <Link to="/" className="btn secondary">
              Continue shopping
            </Link>
          </footer>
        </>
      )}
    </div>
  )
}
