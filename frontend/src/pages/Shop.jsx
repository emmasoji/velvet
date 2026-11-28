import { useSearchParams } from 'react-router-dom'
import { useProducts } from '../context/ProductsContext'
import ProductCard from '../components/ProductCard'
import './Shop.css'

const categoryLabels = {
  vibrators: 'Vibrators',
  couples: 'For Couples',
  wands: 'Wands & Massagers',
  accessories: 'Accessories & Lube',
  bullets: 'Bullets',
  clitoral: 'Clitoral',
  prostate: 'Prostate',
  bondage: 'Bondage',
}

export default function Shop() {
  const [searchParams] = useSearchParams()
  const cat = searchParams.get('cat')
  const { products } = useProducts()

  const filtered = cat
    ? products.filter(
        (p) =>
          p.category?.toLowerCase().includes(cat) ||
          p.tags?.some((t) => t.includes(cat))
      )
    : products

  const display = filtered.length > 0 ? filtered : products

  return (
    <div className="shop-page">
      <div className="container">
        <div className="shop-header">
          <h1 className="section-title">
            {cat ? categoryLabels[cat] || 'Shop' : 'All Products'}
          </h1>
          <p>{display.length} products</p>
        </div>

        <div className="shop-filters">
          <a href="/shop" className={!cat ? 'active' : ''}>
            All
          </a>
          {Object.entries(categoryLabels).map(([key, label]) => (
            <a
              key={key}
              href={`/shop?cat=${key}`}
              className={cat === key ? 'active' : ''}
            >
              {label}
            </a>
          ))}
        </div>

        <div className="shop-grid">
          {display.map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </div>
      </div>
    </div>
  )
}
