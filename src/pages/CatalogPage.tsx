import {
  useMemo,
  useState,
  type Dispatch,
  type FormEvent,
  type SetStateAction,
} from 'react'
import { ProductCard } from '../components/ProductCard'
import { useStore } from '../context/StoreContext'
import type { Product } from '../types/product'

function matchesSearch(product: Product, query: string): boolean {
  const q = query.trim().toLowerCase()
  if (!q) return true
  const tokens = q.split(/\s+/).filter(Boolean)
  const fields = [
    product.name.toLowerCase(),
    product.color.toLowerCase(),
    product.type.toLowerCase(),
  ]
  return tokens.every((token) =>
    fields.some((field) => field.includes(token)),
  )
}

function uniqSorted(values: string[]) {
  return [...new Set(values)].sort((a, b) => a.localeCompare(b))
}

export function CatalogPage() {
  const {
    products,
    loading,
    error,
    cart,
    addToCart,
    stockMessage,
    clearStockMessage,
  } = useStore()

  const [searchInput, setSearchInput] = useState('')
  const [appliedSearch, setAppliedSearch] = useState('')

  const [gender, setGender] = useState<Set<string>>(new Set())
  const [colour, setColour] = useState<Set<string>>(new Set())
  const [type, setType] = useState<Set<string>>(new Set())
  const [priceMin, setPriceMin] = useState('')
  const [priceMax, setPriceMax] = useState('')

  const genders = useMemo(
    () => uniqSorted(products.map((p) => p.gender)),
    [products],
  )
  const colours = useMemo(
    () => uniqSorted(products.map((p) => p.color)),
    [products],
  )
  const types = useMemo(
    () => uniqSorted(products.map((p) => p.type)),
    [products],
  )

  const priceBounds = useMemo(() => {
    if (!products.length) return { min: 0, max: 0 }
    let min = products[0].price
    let max = products[0].price
    for (const p of products) {
      min = Math.min(min, p.price)
      max = Math.max(max, p.price)
    }
    return { min, max }
  }, [products])

  const filtered = useMemo(() => {
    const minN = priceMin === '' ? null : Number(priceMin)
    const maxN = priceMax === '' ? null : Number(priceMax)
    return products.filter((p) => {
      if (!matchesSearch(p, appliedSearch)) return false
      if (gender.size && !gender.has(p.gender)) return false
      if (colour.size && !colour.has(p.color)) return false
      if (type.size && !type.has(p.type)) return false
      if (minN !== null && Number.isFinite(minN) && p.price < minN)
        return false
      if (maxN !== null && Number.isFinite(maxN) && p.price > maxN)
        return false
      return true
    })
  }, [
    products,
    appliedSearch,
    gender,
    colour,
    type,
    priceMin,
    priceMax,
  ])

  function onSearchSubmit(e: FormEvent) {
    e.preventDefault()
    setAppliedSearch(searchInput.trim())
    clearStockMessage()
  }

  function toggle(setter: Dispatch<SetStateAction<Set<string>>>, v: string) {
    setter((prev) => {
      const next = new Set(prev)
      if (next.has(v)) next.delete(v)
      else next.add(v)
      return next
    })
  }

  if (loading) {
    return (
      <div className="page catalog-page">
        <p className="muted">Loading catalogue…</p>
      </div>
    )
  }

  if (error) {
    return (
      <div className="page catalog-page">
        <p className="error-banner" role="alert">
          {error}
        </p>
      </div>
    )
  }

  return (
    <div className="page catalog-page">
      {stockMessage ? (
        <p className="error-banner" role="alert">
          {stockMessage}
        </p>
      ) : null}

      <form className="search-row" onSubmit={onSearchSubmit}>
        <label className="sr-only" htmlFor="catalog-search">
          Search catalogue
        </label>
        <input
          id="catalog-search"
          type="search"
          className="input search-input"
          placeholder="Search by name, colour, or type"
          value={searchInput}
          onChange={(e) => setSearchInput(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter') clearStockMessage()
          }}
        />
        <div className="search-button-container">
          <button type="submit" className="btn primary">
            Search
          </button>
        </div>
      </form>

      <aside className="filters-panel" aria-label="Filters">
        <fieldset className="filter-fieldset">
          <legend>Gender</legend>
          <div className="checkbox-grid">
            {genders.map((g) => (
              <label key={g} className="check-label">
                <input
                  type="checkbox"
                  checked={gender.has(g)}
                  onChange={() => toggle(setGender, g)}
                />
                {g}
              </label>
            ))}
          </div>
        </fieldset>

        <fieldset className="filter-fieldset">
          <legend>Colour</legend>
          <div className="checkbox-grid">
            {colours.map((c) => (
              <label key={c} className="check-label">
                <input
                  type="checkbox"
                  checked={colour.has(c)}
                  onChange={() => toggle(setColour, c)}
                />
                {c}
              </label>
            ))}
          </div>
        </fieldset>

        <fieldset className="filter-fieldset">
          <legend>Price range</legend>
          <div className="price-range-row">
            <label className="price-label">
              Min
              <input
                type="number"
                className="input price-input"
                min={priceBounds.min}
                max={priceBounds.max}
                placeholder={String(priceBounds.min)}
                value={priceMin}
                onChange={(e) => setPriceMin(e.target.value)}
              />
            </label>
            <label className="price-label">
              Max
              <input
                type="number"
                className="input price-input"
                min={priceBounds.min}
                max={priceBounds.max}
                placeholder={String(priceBounds.max)}
                value={priceMax}
                onChange={(e) => setPriceMax(e.target.value)}
              />
            </label>
          </div>
        </fieldset>

        <fieldset className="filter-fieldset">
          <legend>Type</legend>
          <div className="checkbox-grid">
            {types.map((t) => (
              <label key={t} className="check-label">
                <input
                  type="checkbox"
                  checked={type.has(t)}
                  onChange={() => toggle(setType, t)}
                />
                {t}
              </label>
            ))}
          </div>
        </fieldset>
      </aside>

      <section className="catalog-grid-section" aria-label="Product catalogue">
        <p className="results-count">
          {filtered.length} product{filtered.length === 1 ? '' : 's'}
        </p>
        <div className="product-grid">
          {filtered.map((p) => (
            <ProductCard
              key={p.id}
              product={p}
              cartQty={cart[p.id] ?? 0}
              onAdd={addToCart}
            />
          ))}
        </div>
        {filtered.length === 0 ? (
          <p className="muted">No t-shirts match your search and filters.</p>
        ) : null}
      </section>
    </div>
  )
}
