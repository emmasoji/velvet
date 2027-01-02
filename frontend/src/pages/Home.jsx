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

import HeroGallery from "../components/HeroGallery";
import { useProducts } from "../context/ProductsContext";
import { supabase } from "../lib/supabase";
import ProductCard from "../components/ProductCard";
import "./Home.css";

const PRODUCT_RANGE_ICONS = [
  "willy-clone.svg",
  "light.svg",
  "male-enhancement.svg",
  "contraception.svg",
  "vibrator-for-anal.svg",
  "doxycycline.svg",
  "collar-studs.svg",
  "funny-gag.svg",
  "anal-sex-toys.svg",
  "anal-sex.svg",
  "anal-sex-toys-2.svg",
  "heart-disease.svg",
  "technology.svg",
  "egg-vibrators-for-women.svg",
  "ball-gags.svg",
  "sex-toys.svg",
  "horse-riding.svg",
  "masturbation.svg",
  "dildos-with-a-double-end.svg",
  "tenga.svg",
  "briefs.svg",
  "personal-lubricant.svg",
  "dildo-harnesses.svg",
  "handcuffs-key.svg",
  "adult.svg",
  "spanking.svg",
  "vibrator.svg",
  "underwear.svg",
  "biology.svg",
  "sex-toys-2.svg",
  "tickler.svg",
  "gspot-stimulation.svg",
  "whip.svg",
  "underwear-2.svg",
  "silicone-doll.svg",
  "chastity-belt-for-women.svg",
];

const PRODUCT_RANGE_ROWS = [
  PRODUCT_RANGE_ICONS.slice(0, 12),
  PRODUCT_RANGE_ICONS.slice(12, 24),
  PRODUCT_RANGE_ICONS.slice(24, 36),
];

function formatIconName(filename) {
  return filename
    .replace(".svg", "")
    .replace(/-/g, " ")
    .replace(/\b\w/g, (letter) => letter.toUpperCase());
}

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
    images: [],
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
    title: "Product Range",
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
    topWeek: true,
    categories: true,
    testimonials: true,
    cta: false,
  },

  sectionOrder: [
    "hero",
    "story",
    "featured",
    "topWeek",
    "trust",
    "categories",
    "testimonials",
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
      images:
        saved.hero && Array.isArray(saved.hero.images) && saved.hero.images.length
          ? saved.hero.images
          : saved.hero?.image
            ? [saved.hero.image]
            : DEFAULT_CONTENT.hero.images || [],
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
    sectionOrder: DEFAULT_CONTENT.sectionOrder,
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
    : products.slice(0, 6);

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

  const topWeekProducts = products
    .filter((p) => p.isFeatured || (p.badge && String(p.badge).toLowerCase().includes("best")))
    .slice(0, 8);
  const topWeekList =
    topWeekProducts.length >= 4 ? topWeekProducts : products.slice(0, 8);

  const spotlightProduct = heroProduct || products[0] || null;
  const spotlightPrices = (spotlightProduct?.variants || [])
    .filter((variant) => variant.isActive && Number.isFinite(Number(variant.price)))
    .map((variant) => Number(variant.price));

  const spotlightPrice = spotlightPrices.length
    ? Math.min(...spotlightPrices)
    : null;


  const testimonialItems = content.testimonials.items || [];

  const sections = {
    hero: (
      <HeroGallery
        key="hero"
        images={content.hero.images || []}
        fallbackImage={content.hero.image || heroProduct?.image || ""}
        eyebrow={content.hero.eyebrow}
        title={content.hero.title}
        accent={content.hero.accent}
        subtitle={content.hero.subtitle}
        primaryText={content.hero.primaryText}
        primaryLink={content.hero.primaryLink}
        secondaryText={content.hero.secondaryText}
        secondaryLink={content.hero.secondaryLink}
      />
    ),


    trust: (
      <section className="trust-bar" key="trust">
        <h2 className="trust-heading">Our Feats</h2>
        <div className="container trust-inner">
          {content.trustItems.map((item, index) => {
            const Icon = ICONS[item.icon] || Shield;

            return (
              <div className="trust-item" key={`${item.title}-${index}`}>
                <div className="trust-circle">
                  <Icon className="trust-icon" size={21} />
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
      <section className="story product-spotlight" key="story">
        <div className="container story-grid">
          <p className="spotlight-eyebrow">Featured</p>

          <div className="story-images story-images-single reveal">
            {spotlightProduct?.image || content.story.image1 || content.story.image2 ? (
              <div
                className="story-img main"
                role="img"
                aria-label={spotlightProduct?.name || "Featured product"}
                style={{
                  backgroundImage: `url("${spotlightProduct?.image || content.story.image1 || content.story.image2}")`,
                }}
              />
            ) : (
              <div className="story-img main" />
            )}
          </div>

          <div className="spotlight-info reveal">
            <h2 className="spotlight-name">
              {spotlightProduct?.name || content.story.title.replace("\n", " ")}
            </h2>

            {spotlightPrice !== null && (
              <p className="spotlight-price">
                ${spotlightPrice.toFixed(2)}
              </p>
            )}

            <p className="spotlight-description">
              {spotlightProduct?.description || content.story.paragraph1}
            </p>

            <Link
              to={
                spotlightProduct
                  ? `/product/${spotlightProduct.id}`
                  : content.story.buttonLink || "/shop"
              }
              className="spotlight-view"
            >
              View <ArrowRight size={15} />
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
            <h2 className="section-title">Most viewed</h2>
            {/* View all moved to section footer */}
          </div>

          <div className="product-grid home-featured-grid most-viewed-track">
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



    topWeek: (
      <section className="top-week" key="topWeek">
        <div className="container">
          <div className="section-head reveal">
            <h2 className="section-title">Most recent</h2>
            <Link to="/shop" className="section-head-link">
              Continue to shop <ArrowRight size={14} />
            </Link>
          </div>
          <div className="top-week-grid">
            {topWeekList.map((product, index) => (
              <div key={product.id} className="reveal" style={{ transitionDelay: `${index * 50}ms` }}>
                <ProductCard product={product} variant="home-featured" />
              </div>
            ))}
            {!productsLoading && topWeekList.length === 0 && <p>No products yet.</p>}
          </div>
        </div>
      </section>
    ),

    categories: (
      <section className="categories product-range" key="categories">
        <div className="container">
          <h2 className="section-title categories-title reveal">
            Product Range
          </h2>

          <div className="product-range-marquees">
            {PRODUCT_RANGE_ROWS.map((row, rowIndex) => (
              <div
                className={`product-range-marquee product-range-row-${rowIndex + 1}`}
                key={`product-range-${rowIndex}`}
              >
                <div className="product-range-track">
                  {[0, 1].map((copy) => (
                    <div
                      className="product-range-set"
                      key={copy}
                      aria-hidden={copy === 1 ? "true" : undefined}
                    >
                      {row.map((filename) => (
                        <div className="product-range-icon" key={filename}>
                          <img
                            src={`/product-icons/${filename}`}
                            alt={copy === 0 ? formatIconName(filename) : ""}
                            width="60"
                            height="60"
                            loading="lazy"
                          />
                        </div>
                      ))}
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
    ),

    testimonials: (
      <section className="testimonials" key="testimonials">
        <div className="container">
          <div className="testimonials-heading reveal">
            <h2 className="section-title">
              {(content.testimonials.title || "From people who bought them")
                .split("\n")
                .map((line, i) => (
                  <span key={i}>
                    {i > 0 && <br />}
                    {line}
                  </span>
                ))}
            </h2>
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
        data-nav-dark
        style={
          content.cta.backgroundImage
            ? {
                backgroundImage: `linear-gradient(rgba(11,26,46,0.72), rgba(11,26,46,0.72)), url("${content.cta.backgroundImage}")`,
                backgroundSize: "cover",
                backgroundPosition: "center",
              }
            : undefined
        }
      >
        <div className="container cta-inner">
          <div className="cta-content reveal">
            <h2>
              {(content.cta.title || "").split("\\n").map((line, i) => (
                <span key={i}>{i > 0 && <br />}{line}</span>
              ))}
            </h2>
            <p>{content.cta.description}</p>
            <Link to={content.cta.buttonLink || "/shop"} className="btn btn-primary">
              {content.cta.buttonText}
              <ArrowRight size={18} />
            </Link>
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