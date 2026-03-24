import type { Product } from '../types/product'
import { formatPrice } from '../utils/formatPrice'

type Props = {
  product: Product
  onAdd: (id: number) => void
  cartQty: number
}

export function ProductCard({ product, onAdd, cartQty }: Props) {
  const remaining = product.quantity - cartQty
  const canAdd = product.quantity > 0 && remaining > 0

  return (
    <article className="product-card">
      <div className="product-card-image-wrap">
        <img
          src={product.imageURL}
          alt=""
          className="product-card-image"
          width={400}
          height={400}
        />
      </div>
      <div className="product-card-body">
        <h2 className="product-card-title">{product.name}</h2>
        <p className="product-card-meta">
          {product.color} · {product.type} · {product.gender}
        </p>
        <p className="product-card-price">
          {formatPrice(product.price, product.currency)}
        </p>
        <p className="product-card-stock">
          {product.quantity === 0
            ? 'Out of stock'
            : `${product.quantity} in stock`}
        </p>
        <button
          type="button"
          className="btn primary"
          disabled={!canAdd}
          onClick={() => onAdd(product.id)}
        >
          Add to cart
        </button>
      </div>
    </article>
  )
}
