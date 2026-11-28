import { useEffect, useRef } from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight, Star, Shield, Truck, Heart } from 'lucide-react'
import { useProducts } from '../context/ProductsContext'
import ProductCard from '../components/ProductCard'
import './Home.css'

function useReveal() {
  const ref = useRef(null)
  useEffect(() => {
    const root = ref.current
    if (!root) return
    const els = root.querySelectorAll('.reveal')
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting) e.target.classList.add('is-visible')
        })
      },
      { threshold: 0.12, rootMargin: '0px 0px -40px 0px' }
    )
    els.forEach((el) => io.observe(el))
    return () => io.disconnect()
  }, [])
  return ref
}

export default function Home() {
  const { products, categories, testimonials } = useProducts()
  const featured = products.slice(0, 3)
  const pageRef = useReveal()

  return (
    <div className="home" ref={pageRef}>
      {/* Hero — signature moment */}
      <section className="hero">
        <div className="container hero-grid">
          <div className="hero-content">
            <p className="hero-eyebrow">Body-safe · Discreet · Considered</p>
            <h1 className="hero-title">
              <span className="hero-line">Pleasure</span>
              <span className="signature-line" aria-hidden="true" />
              <span className="hero-line hero-accent">as ritual</span>
            </h1>
            <p className="hero-sub">
              Objects chosen for material, quiet power, and how they feel in the hand —
              shipped in plain packaging, no logos.
            </p>
            <div className="hero-actions">
              <Link to="/shop" className="btn btn-primary">
                Shop the collection <ArrowRight size={18} />
              </Link>
              <Link to="/shop?cat=couples" className="btn btn-outline">
                For couples
              </Link>
            </div>
            <div className="hero-stats">
              <div>
                <strong>12K+</strong>
                <span>Customers</span>
              </div>
              <div>
                <strong>4.9</strong>
                <span>Avg rating</span>
              </div>
              <div>
                <strong>100%</strong>
                <span>Discreet ship</span>
              </div>
            </div>
          </div>
          <div className="hero-visual">
            <div className="hero-product-card hero-pulse">
              <div className="hero-badge">Featured</div>
              <div className="hero-product-img">
                <img
                  src={featured[0]?.image}
                  alt={featured[0]?.name || 'Featured product'}
                  className="hero-product-photo"
                />
              </div>
              <div className="hero-product-info">
                <h3>Pulse Vibe Pro</h3>
                <p>Dual motor · Soft silicone</p>
                <div className="hero-price">
                  <span className="now">$89</span>
                  <span className="was">$119</span>
                </div>
              </div>
            </div>
            <div className="hero-float float-1">
              <Shield size={16} /> Body-safe silicone
            </div>
            <div className="hero-float float-2">
              <Truck size={16} /> Free discreet shipping
            </div>
          </div>
        </div>
      </section>

      <section className="trust-bar">
        <div className="container trust-inner">
          <div className="trust-item">
            <Shield size={22} />
            <div>
              <strong>Body-safe materials</strong>
              <span>Medical-grade silicone & more</span>
            </div>
          </div>
          <div className="trust-item">
            <Truck size={22} />
            <div>
              <strong>Discreet delivery</strong>
              <span>Plain packaging, no logos</span>
            </div>
          </div>
          <div className="trust-item">
            <Heart size={22} />
            <div>
              <strong>Pleasure-positive</strong>
              <span>Designed with care</span>
            </div>
          </div>
          <div className="trust-item">
            <Star size={22} />
            <div>
              <strong>12,000+ reviews</strong>
              <span>From real people</span>
            </div>
          </div>
        </div>
      </section>

      <section className="story">
        <div className="container story-grid">
          <div className="story-images reveal">
            <div className="story-img main" />
            <div className="story-img secondary" />
          </div>
          <div className="story-content reveal">
            <h2 className="section-title">Crafted for<br />real bodies</h2>
            <p>
              We started Velvet Ride because most toys felt either clinical or cheap.
              Every product is chosen for material quality, quiet performance, and design
              that belongs on a shelf — not hidden in a drawer.
            </p>
            <p>
              Body-safe. Quiet when it matters. Powerful when you want it.
              Always shipped unmarked.
            </p>
            <div className="story-rating">
              <div className="stars">★★★★★</div>
              <span>4.9 from 12,000+ reviews</span>
            </div>
            <Link to="/shop" className="btn btn-dark">
              Explore the collection <ArrowRight size={16} />
            </Link>
          </div>
        </div>
      </section>

      <section className="featured">
        <div className="container">
          <div className="section-header reveal">
            <h2 className="section-title">Featured</h2>
            <Link to="/shop" className="btn btn-outline">
              View all <ArrowRight size={16} />
            </Link>
          </div>
          <div className="product-grid">
            {featured.map((p, i) => (
              <div key={p.id} className="reveal" style={{ transitionDelay: `${i * 80}ms` }}>
                <ProductCard product={p} />
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="categories">
        <div className="container">
          <h2 className="section-title categories-title reveal">
            Find your<br />next favourite
          </h2>
          <div className="category-grid">
            {categories.map((cat, i) => (
              <Link
                key={cat.id}
                to={`/shop?cat=${cat.id}`}
                className="category-card reveal"
                style={{ transitionDelay: `${i * 60}ms` }}
              >
                <div className="category-img">
                  {cat.image ? (
                    <img src={cat.image} alt={cat.name} loading="lazy" />
                  ) : (
                    <div className="cat-placeholder">{cat.name[0]}</div>
                  )}
                </div>
                <div className="category-info">
                  <h3>{cat.name}</h3>
                  <p>{cat.description}</p>
                  <span className="cat-count">{cat.count} products →</span>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section className="testimonials">
        <div className="container">
          <h2 className="section-title reveal">From people<br />who bought them</h2>
          <p className="testimonials-sub reveal">
            Honest notes from customers — packaging, materials, and how things actually feel.
          </p>
          <div className="testimonial-grid">
            {testimonials.map((t, i) => (
              <div key={t.id} className="testimonial-card reveal" style={{ transitionDelay: `${i * 70}ms` }}>
                <div className="stars">★★★★★</div>
                <p className="testimonial-text">“{t.text}”</p>
                <div className="testimonial-author">
                  <div className="author-avatar">{t.name[0]}</div>
                  <div>
                    <strong>{t.name}</strong>
                    <span>{t.role}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="cta-banner">
        <div className="container cta-inner reveal">
          <div className="cta-content">
            <h2>Quiet packaging.<br />Honest products.</h2>
            <p>
              Free discreet shipping over $60. 30-day satisfaction guarantee.
            </p>
            <Link to="/shop" className="btn btn-primary">
              Shop the collection <ArrowRight size={18} />
            </Link>
          </div>
          <div className="cta-visual">
            <div className="cta-shape" />
          </div>
        </div>
      </section>
    </div>
  )
}
