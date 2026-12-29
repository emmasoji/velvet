import { useEffect, useMemo, useRef, useState } from 'react'
import { ChevronLeft, Search, ArrowUpLeft, Clock3 } from 'lucide-react'
import { Link } from 'react-router-dom'
import { useProducts } from '../context/ProductsContext'
import ProductCard from './ProductCard'
import './SearchModal.css'

const RECENT_SEARCHES_KEY = 'ovelle_recent_searches'

export default function SearchModal({ isOpen, onClose }) {
  const { products } = useProducts()
  const [query, setQuery] = useState('')
  const [recentSearches, setRecentSearches] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem(RECENT_SEARCHES_KEY) || '[]')
    } catch {
      return []
    }
  })
  const inputRef = useRef(null)

  useEffect(() => {
    if (!isOpen) return

    setQuery('')
    document.body.style.overflow = 'hidden'

    const timer = setTimeout(() => inputRef.current?.focus(), 100)

    const handleKeyDown = (event) => {
      if (event.key === 'Escape') onClose()
    }

    window.addEventListener('keydown', handleKeyDown)

    return () => {
      clearTimeout(timer)
      document.body.style.overflow = ''
      window.removeEventListener('keydown', handleKeyDown)
    }
  }, [isOpen, onClose])

  const recommendations = useMemo(() => {
    const featured = products.filter((product) => product.isFeatured)
    const source = featured.length ? featured : products
    return source.slice(0, 4)
  }, [products])

  const results = useMemo(() => {
    const term = query.trim().toLowerCase()
    if (!term) return []

    return products.filter((product) => {
      const searchableText = [
        product.name,
        product.category,
        product.description,
        ...(product.tags || []),
      ].join(' ').toLowerCase()

      return searchableText.includes(term)
    }).slice(0, 12)
  }, [products, query])

  const saveRecentSearch = (value) => {
    const clean = value.trim()
    if (!clean) return

    const updated = [
      clean,
      ...recentSearches.filter(
        (item) => item.toLowerCase() !== clean.toLowerCase()
      ),
    ].slice(0, 6)

    setRecentSearches(updated)

    try {
      localStorage.setItem(RECENT_SEARCHES_KEY, JSON.stringify(updated))
    } catch {
      // Search still works if browser storage is unavailable.
    }
  }

  const submitSearch = (event) => {
    event.preventDefault()
    saveRecentSearch(query)
  }

  const chooseRecentSearch = (value) => {
    setQuery(value)
    saveRecentSearch(value)
    inputRef.current?.focus()
  }

  if (!isOpen) return null

  return (
    <div className="search-modal-overlay" onMouseDown={onClose}>
      <section
        className="search-modal"
        role="dialog"
        aria-modal="true"
        aria-label="Search Ovelle"
        onMouseDown={(event) => event.stopPropagation()}
      >
        <div className="search-modal-header">
          <button
            type="button"
            className="search-modal-back"
            onClick={onClose}
            aria-label="Back"
          >
            <ChevronLeft size={25} />
          </button>

          <form className="search-modal-form" onSubmit={submitSearch}>
            <Search size={19} />

            <input
              ref={inputRef}
              type="text"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="What are you looking for?"
              aria-label="Search products"
            />

            {query && (
              <button
                type="button"
                className="search-clear"
                onClick={() => {
                  setQuery('')
                  inputRef.current?.focus()
                }}
              >
                Clear
              </button>
            )}
          </form>
        </div>

        <div className="search-modal-content">
          {query.trim() && (
            <div className="search-suggestions">
              {results.length ? (
                results.slice(0, 8).map((product) => (
                  <Link
                    to={`/product/${product.id}`}
                    className="search-suggestion"
                    key={product.id}
                    onClick={() => {
                      saveRecentSearch(query)
                      onClose()
                    }}
                  >
                    <img
                      src={product.image}
                      alt=""
                      loading="lazy"
                    />
                    <span>{product.name}</span>
                  </Link>
                ))
              ) : (
                <div className="search-no-results">
                  <Search size={25} />
                  <h3>No products found</h3>
                  <p>Try another search.</p>
                </div>
              )}
            </div>
          )}

          {!query.trim() && recentSearches.length > 0 && (
            <section className="search-modal-section">
              <div className="search-modal-section-heading">
                <h2><Clock3 size={17} /> Recent searches</h2>
                <button
                  type="button"
                  onClick={() => {
                    setRecentSearches([])
                    try {
                      localStorage.removeItem(RECENT_SEARCHES_KEY)
                    } catch {}
                  }}
                >
                  Clear all
                </button>
              </div>

              <div className="search-recent-list">
                {recentSearches.map((item) => (
                  <button
                    type="button"
                    key={item}
                    onClick={() => chooseRecentSearch(item)}
                  >
                    <ArrowUpLeft size={16} />
                    {item}
                  </button>
                ))}
              </div>
            </section>
          )}

          <section className="search-modal-section search-recommendations">
            {recommendations.length ? (
              <div className="search-modal-grid">
                {recommendations.map((product) => (
                  <div key={product.id} onClick={onClose}>
                    <ProductCard product={product} />
                  </div>
                ))}
              </div>
            ) : (
              <p className="search-empty-recommendations">
                Products will appear here when available.
              </p>
            )}
          </section>
        </div>
      </section>
    </div>
  )
}
