import { Link, useLocation } from 'react-router-dom'
import { useStore } from '../context/StoreContext'

export function Header() {
  const { pathname } = useLocation()
  const { cartItemCount } = useStore()

  return (
    <header className="store-header">
      <Link to="/" className="store-logo">
        Gulzeesh Tees
      </Link>
      <nav className="store-nav" aria-label="Main">
        <Link
          to="/"
          className={pathname === '/' ? 'nav-link active' : 'nav-link'}
        >
          Shop
        </Link>
        <Link
          to="/cart"
          className={
            pathname === '/cart' ? 'nav-link cart-link active' : 'nav-link cart-link'
          }
          aria-label={
            cartItemCount > 0
              ? `Shopping cart, ${cartItemCount} items`
              : 'Shopping cart'
          }
        >
          <span className="cart-icon" aria-hidden="true">
            <svg viewBox="0 0 24 24" width="22" height="22" fill="none">
              <path
                d="M6 6h15l-1.5 9h-12L6 6zm0 0L5 3H2"
                stroke="currentColor"
                strokeWidth="1.75"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <circle cx="9" cy="20" r="1.5" fill="currentColor" />
              <circle cx="18" cy="20" r="1.5" fill="currentColor" />
            </svg>
            {cartItemCount > 0 ? (
              <span className="cart-badge">{cartItemCount}</span>
            ) : null}
          </span>
          Cart
        </Link>
      </nav>
    </header>
  )
}
