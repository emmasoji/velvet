import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowRight,
  Star,
  Shield,
  Truck,
  Heart,
  UserRound,
} from "lucide-react";

import { useProducts } from "../context/ProductsContext";
import { supabase } from "../lib/supabase";
import ProductCard from "../components/ProductCard";
import "./Home.css";

const DEFAULT_CONTENT = {
  hero: {
    eyebrow: "Body-safe · Discreet · Considered",
    title: "Pleasure",
    accent: "as ritual",
    subtitle:
      "Objects chosen for material, quiet power, and how they feel in the hand — shipped in plain packaging, no logos.",
    primaryText: "Shop the collection",
    primaryLink: "/shop",
    secondaryText: "For couples",
    secondaryLink: "/shop?cat=couples",
    stats: [
      { value: "12K+", label: "Customers" },
      { value: "4.9", label: "Avg rating" },
      { value: "100%", label: "Discreet ship" },
    ],
    featuredProductId: "",
    image: "",
  },

  trustItems: [
    {
      icon: "Shield",
      title: "Body-safe materials",
      description: "Medical-grade silicone & more",
    },
    {
      icon: "Truck",
      title: "Discreet delivery",
      description: "Plain packaging, no logos",
    },
    {
      icon: "Heart",
      title: "Pleasure-positive",
      description: "Designed with care",
    },
    {
      icon: "Star",
      title: "12,000+ reviews",
      description: "From real people",
    },
  ],

  story: {
    title: "Crafted for\nreal bodies",
    paragraph1:
      "We started Velvet Ride because most toys felt either clinical or cheap. Every product is chosen for material quality, quiet performance, and design that belongs on a shelf — not hidden in a drawer.",
    paragraph2:
      "Body-safe. Quiet when it matters. Powerful when you want it. Always shipped unmarked.",
    rating: "4.9 from 12,000+ reviews",
    image1: "",
    image2: "",
    buttonText: "Explore the collection",
    buttonLink: "/shop",
  },

  featured: {
    title: "Featured",
    productIds: [],
    backgroundImage: "",
  },

  categories: {
    title: "Find your\nnext favourite",
    categoryCards: [],
  },

  testimonials: {
    title: "From people\nwho bought them",
    subtitle:
      "Honest notes from customers — packaging, materials, and how things actually feel.",
    items: [],
  },

  cta: {
    title: "Quiet packaging.\nHonest products.",
    description:
      "Free discreet shipping over $60. 30-day satisfaction guarantee.",
    buttonText: "Shop the collection",
    buttonLink: "/shop",
    backgroundImage: "",
  },

  sectionVisibility: {
    hero: true,
    trust: true,
    story: true,
    featured: true,
    categories: true,
    testimonials: true,
    cta: true,
  },

  sectionOrder: [
    "hero",
    "trust",
    "story",
    "featured",
    "categories",
    "testimonials",
    "cta",
  ],
};

const ICONS = {
  Shield,
  Truck,
  Heart,
  Star,
};

function useReveal(dependency) {
  const ref = useRef(null);

  useEffect(() => {
    const root = ref.current;
    if (!root) return;

    const elements = root.querySelectorAll(".reveal");

    if (!("IntersectionObserver" in window)) {
      elements.forEach((element) => element.classList.add("is-visible"));
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            observer.unobserve(entry.target);
          }
        });
      },
      {
        threshold: 0.12,
        rootMargin: "0px 0px -40px 0px",
      },
    );

    elements.forEach((element) => observer.observe(element));

    return () => observer.disconnect();
  }, [dependency]);

  return ref;
}

function mergeContent(saved) {
  return {
    ...DEFAULT_CONTENT,
    ...saved,
    hero: {
      ...DEFAULT_CONTENT.hero,
      ...(saved.hero || {}),
    },
    story: {
      ...DEFAULT_CONTENT.story,
      ...(saved.story || {}),
    },
    featured: {
      ...DEFAULT_CONTENT.featured,
      ...(saved.featured || {}),
    },
    categories: {
      ...DEFAULT_CONTENT.categories,
      ...(saved.categories || {}),
    },
    testimonials: {
      ...DEFAULT_CONTENT.testimonials,
      ...(saved.testimonials || {}),
    },
    cta: {
      ...DEFAULT_CONTENT.cta,
      ...(saved.cta || {}),
    },
    sectionVisibility: {
      ...DEFAULT_CONTENT.sectionVisibility,
      ...(saved.sectionVisibility || {}),
    },
    trustItems: saved.trustItems || DEFAULT_CONTENT.trustItems,
    sectionOrder: saved.sectionOrder || DEFAULT_CONTENT.sectionOrder,
  };
}

export default function Home() {
  const {
    products,
    categories,
    testimonials: defaultTestimonials,
    loading: productsLoading,
  } = useProducts();

  const [content, setContent] = useState(DEFAULT_CONTENT);
  const [contentLoading, setContentLoading] = useState(true);

  const pageRef = useReveal(content);

  useEffect(() => {
    let active = true;

    async function loadHomepage() {
      const { data, error } = await supabase
        .from("homepage_content")
        .select("content")
        .eq("id", true)
        .maybeSingle();

      if (!active) return;

      if (error) {
        console.error("Homepage content could not be loaded:", error.message);
        setContentLoading(false);
        return;
      }

      const saved = data?.content || {};
      const merged = mergeContent(saved);

      // Use existing testimonials as a fallback if none were saved.
      if (!merged.testimonials.items?.length && defaultTestimonials?.length) {
        merged.testimonials.items = defaultTestimonials.map((item) => ({
          name: item.name || "",
          role: item.role || "",
          text: item.text || "",
        }));
      }

      // Use database categories as a fallback if none were saved.
      if (!merged.categories.categoryCards?.length && categories?.length) {
        merged.categories.categoryCards = categories.map((category) => ({
          id: category.id,
          name: category.name,
          description: category.description || "",
          image: category.image_url || "",
          visible: true,
        }));
      }

      setContent(merged);
      setContentLoading(false);
    }

    loadHomepage();

    return () => {
      active = false;
    };
  }, [categories, defaultTestimonials]);

  const featuredProducts = content.featured.productIds?.length
    ? content.featured.productIds
        .map((id) =>
          products.find((product) => String(product.id) === String(id)),
        )
        .filter(Boolean)
    : products.slice(0, 3);

  const heroProduct =
    products.find(
      (product) =>
        String(product.id) === String(content.hero.featuredProductId),
    ) ||
    featuredProducts[0] ||
    products[0];

  const categoryCards = content.categories.categoryCards
    .filter((card) => card.visible !== false)
    .map((card) => {
      const databaseCategory = categories.find(
        (category) => String(category.id) === String(card.id),
      );

      return {
        ...card,
        slug: databaseCategory?.slug || "",
        count: products.filter(
          (product) => String(product.categoryId) === String(card.id),
        ).length,
      };
    })
    .filter((card) => card.slug);

  const testimonialItems = content.testimonials.items || [];

  const sections = {
    hero: (
      <section className="hero" key="hero">
        <div className="container hero-grid">
          <div className="hero-content">
            <p className="hero-eyebrow">{content.hero.eyebrow}</p>

            <h1 className="hero-title">
              <span className="hero-line">{content.hero.title}</span>
              <span className="signature-line" aria-hidden="true" />
              <span className="hero-line hero-accent">
                {content.hero.accent}
              </span>
            </h1>

            <p className="hero-sub">{content.hero.subtitle}</p>

            <div className="hero-actions">
              <Link
                to={content.hero.primaryLink || "/shop"}
                className="btn btn-primary">
                {content.hero.primaryText}
                <ArrowRight size={18} />
              </Link>

              {content.hero.secondaryText && (
                <Link
                  to={content.hero.secondaryLink || "/shop"}
                  className="btn btn-outline">
                  {content.hero.secondaryText}
                </Link>
              )}
            </div>

            <div className="hero-stats">
              {(content.hero.stats || []).map((stat, index) => (
                <div key={`${stat.label}-${index}`}>
                  <strong>{stat.value}</strong>
                  <span>{stat.label}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="hero-visual">
            <div className="hero-product-showcase">
              {content.hero.image || heroProduct?.image ? (
                <img
                  src={content.hero.image || heroProduct.image}
                  alt={heroProduct?.name || "Velvet Ride featured product"}
                  className="hero-product-photo"
                  fetchPriority="high"
                />
              ) : (
                <div className="hero-product-placeholder">
                  <span>◆</span>
                  <p>Choose a featured product or upload a hero image.</p>
                </div>
              )}
            </div>
          </div>
        </div>
      </section>
    ),

    trust: (
      <section className="trust-bar" key="trust">
        <div className="container trust-inner">
          {content.trustItems.map((item, index) => {
            const Icon = ICONS[item.icon] || Shield;

            return (
              <div className="trust-item" key={`${item.title}-${index}`}>
                <Icon size={22} />
                <div>
                  <strong>{item.title}</strong>
                  <span>{item.description}</span>
                </div>
              </div>
            );
          })}
        </div>
      </section>
    ),

    story: (
      <section className="story" key="story">
        <div className="container story-grid">
          <div className="story-images story-images-single reveal">
            <div
              className="story-img main"
              role="img"
              aria-label="An intimate moment representing connection and self-discovery"
              style={
                content.story.image1 || content.story.image2
                  ? {
                      backgroundImage: `url("${content.story.image1 || content.story.image2}")`,
                    }
                  : undefined
              }
            />
          </div>

          <div className="story-content reveal">
            <h2 className="section-title">
              {content.story.title.split("\n").map((line, index) => (
                <span key={index}>
                  {index > 0 && <br />}
                  {line}
                </span>
              ))}
            </h2>

            <p>{content.story.paragraph1}</p>
            <p>{content.story.paragraph2}</p>

            <div className="story-rating">
              <div className="stars">★★★★★</div>
              <span>{content.story.rating}</span>
            </div>

            <Link
              to={content.story.buttonLink || "/shop"}
              className="btn btn-dark">
              {content.story.buttonText}
              <ArrowRight size={16} />
            </Link>
          </div>
        </div>
      </section>
    ),

    featured: (
      <section
        className="featured"
        key="featured"
        style={
          content.featured.backgroundImage
            ? {
                backgroundImage: `
              linear-gradient(
                rgba(255, 255, 255, 0.76),
                rgba(255, 255, 255, 0.76)
              ),
              url("${content.featured.backgroundImage}")
            `,
              }
            : undefined
        }
      >
        <div className="container">
          <div className="section-header featured-header reveal">
            <h2 className="section-title">{content.featured.title}</h2>
            {/* View all moved to section footer */}
          </div>

          <div className="product-grid home-featured-grid">
            {featuredProducts.map((product, index) => (
              <div
                key={product.id}
                className="reveal"
                style={{ transitionDelay: `${index * 80}ms` }}
              >
                <ProductCard product={product} variant="home-featured" />
              </div>
            ))}

            {!productsLoading && featuredProducts.length === 0 && (
              <p>No products are available yet. Check back soon.</p>
            )}
          </div>

          <div className="featured-footer reveal">
            <Link to="/shop" className="featured-view-all">
              View all
              <ArrowRight size={14} />
            </Link>
          </div>
        </div>
      </section>
    ),


    categories: (
      <section className="categories" key="categories">
        <div className="container">
          <h2 className="section-title categories-title reveal">
            {content.categories.title.split("\n").map((line, index) => (
              <span key={index}>
                {index > 0 && <br />}
                {line}
              </span>
            ))}
          </h2>

          <div className="category-grid">
            {categoryCards.map((category, index) => (
              <Link
                key={category.id}
                to={`/shop?cat=${encodeURIComponent(category.slug)}`}
                className="category-card reveal"
                style={{ transitionDelay: `${index * 60}ms` }}>
                <div className="category-img">
                  {category.image ? (
                    <img
                      src={category.image}
                      alt={category.name}
                      loading="lazy"
                    />
                  ) : (
                    <div className="cat-placeholder">
                      {category.name?.[0] || "V"}
                    </div>
                  )}
                </div>

                <div className="category-info">
                  <h3>{category.name}</h3>
                  <p>{category.description}</p>
                  <span className="cat-count">{category.count} products →</span>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>
    ),

    testimonials: (
      <section className="testimonials" key="testimonials">
        <div className="container">
          <div className="testimonials-heading reveal">
            <div>
              <p className="testimonials-eyebrow">THE VELVET RIDE EXPERIENCE</p>

              <h2 className="section-title">
                {content.testimonials.title.split("\n").map((line, index) => (
                  <span key={index}>
                    {index > 0 && <br />}
                    {line}
                  </span>
                ))}
              </h2>
            </div>

            <p className="testimonials-sub">{content.testimonials.subtitle}</p>
          </div>

          {testimonialItems.length > 0 && (
            <div
              className="testimonial-marquee"
              aria-label="Customer testimonials scrolling automatically">
              <div className="testimonial-track">
                {[0, 1].map((setIndex) => (
                  <div
                    className="testimonial-set"
                    key={`testimonial-set-${setIndex}`}
                    aria-hidden={setIndex === 1 ? "true" : undefined}>
                    {testimonialItems.map((testimonial, index) => (
                      <article
                        key={`${setIndex}-${testimonial.name}-${index}`}
                        className={`testimonial-card ${
                          index % 3 === 1 ? "testimonial-card-featured" : ""
                        }`}>
                        <div className="testimonial-card-top">
                          <div className="stars" aria-label="5 out of 5 stars">
                            ★★★★★
                          </div>

                          <span className="testimonial-quote-mark">“</span>
                        </div>

                        <p className="testimonial-text">“{testimonial.text}”</p>

                        <div className="testimonial-author">
                          <div className="author-avatar">
                            <UserRound size={20} strokeWidth={2} />
                          </div>

                          <div>
                            <strong>{testimonial.name}</strong>
                          </div>
                        </div>
                      </article>
                    ))}
                  </div>
                ))}
              </div>
            </div>
          )}

          {testimonialItems.length === 0 && (
            <p className="testimonials-empty">
              Customer stories will appear here soon.
            </p>
          )}
        </div>
      </section>
    ),

    cta: (
      <section
        className="cta-banner"
        key="cta"
        style={
          content.cta.backgroundImage
            ? {
                backgroundImage: `linear-gradient(135deg, rgba(11, 26, 46, 0.88), rgba(11, 26, 46, 0.72)), url("${content.cta.backgroundImage}")`,
              }
            : undefined
        }>
        <div className="container cta-inner reveal">
          <div className="cta-content">
            <h2>
              {content.cta.title.split("\n").map((line, index) => (
                <span key={index}>
                  {index > 0 && <br />}
                  {line}
                </span>
              ))}
            </h2>

            <p>{content.cta.description}</p>

            <Link
              to={content.cta.buttonLink || "/shop"}
              className="btn btn-primary">
              {content.cta.buttonText}
              <ArrowRight size={18} />
            </Link>
          </div>

          <div className="cta-visual">
            <div className="cta-shape" />
          </div>
        </div>
      </section>
    ),
  };

  const order = [
    ...(content.sectionOrder || DEFAULT_CONTENT.sectionOrder),
    ...DEFAULT_CONTENT.sectionOrder.filter(
      (section) => !(content.sectionOrder || []).includes(section),
    ),
  ];

  return (
    <div className="home" ref={pageRef}>
      {contentLoading ? (
        <div className="home-loading">
          <p>Loading homepage…</p>
        </div>
      ) : (
        order.map((section) =>
          content.sectionVisibility[section] !== false
            ? sections[section] || null
            : null,
        )
      )}
    </div>
  );
}
