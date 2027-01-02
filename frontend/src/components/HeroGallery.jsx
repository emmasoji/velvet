import { useEffect, useState, useCallback } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, ChevronLeft, ChevronRight } from "lucide-react";

export default function HeroGallery({
  images = [],
  fallbackImage = "",
  eyebrow,
  title,
  accent,
  subtitle,
  primaryText,
  primaryLink,
  secondaryText,
  secondaryLink,
}) {
  const slides = [...(images || []).filter(Boolean)];
  if (!slides.length && fallbackImage) slides.push(fallbackImage);

  const [index, setIndex] = useState(0);
  const count = slides.length;

  const go = useCallback(
    (dir) => {
      if (count < 2) return;
      setIndex((i) => (i + dir + count) % count);
    },
    [count]
  );

  useEffect(() => {
    if (count < 2) return undefined;
    const t = setInterval(() => go(1), 5000);
    return () => clearInterval(t);
  }, [count, go]);

  useEffect(() => {
    setIndex(0);
  }, [slides.join("|")]);

  return (
    <section className="hero hero-gallery" aria-label="Featured gallery">
      <div className="hero-gallery-track">
        {count === 0 ? (
          <div className="hero-gallery-slide hero-gallery-empty is-active">
            <div className="hero-gallery-overlay" />
          </div>
        ) : (
          slides.map((src, i) => (
            <div
              key={src + i}
              className={`hero-gallery-slide${i === index ? " is-active" : ""}`}
              aria-hidden={i !== index}
            >
              <img
                src={src}
                alt=""
                className="hero-gallery-img"
                fetchpriority={i === 0 ? "high" : "low"}
              />
              <div className="hero-gallery-overlay" />
            </div>
          ))
        )}
      </div>

      <div className="hero-gallery-content">
        {eyebrow ? <p className="hero-eyebrow">{eyebrow}</p> : null}
        <h1 className="hero-title">
          <span className="hero-line">{title}</span>
          {accent ? (
            <>
              <span className="signature-line" aria-hidden="true" />
              <span className="hero-line hero-accent">{accent}</span>
            </>
          ) : null}
        </h1>
        {subtitle ? <p className="hero-sub">{subtitle}</p> : null}
        <div className="hero-actions">
          <Link to={primaryLink || "/shop"} className="btn btn-primary">
            {primaryText || "Shop"}
            <ArrowRight size={18} />
          </Link>
          {secondaryText ? (
            <Link
              to={secondaryLink || "/shop"}
              className="btn btn-outline hero-btn-outline"
            >
              {secondaryText}
            </Link>
          ) : null}
        </div>
      </div>

      {count > 1 ? (
        <>
          <button
            type="button"
            className="hero-gallery-nav prev"
            onClick={() => go(-1)}
            aria-label="Previous image"
          >
            <ChevronLeft size={22} />
          </button>
          <button
            type="button"
            className="hero-gallery-nav next"
            onClick={() => go(1)}
            aria-label="Next image"
          >
            <ChevronRight size={22} />
          </button>
          <div className="hero-gallery-dots" role="tablist">
            {slides.map((_, i) => (
              <button
                key={i}
                type="button"
                role="tab"
                aria-selected={i === index}
                className={`hero-gallery-dot${i === index ? " is-active" : ""}`}
                onClick={() => setIndex(i)}
              />
            ))}
          </div>
        </>
      ) : null}
    </section>
  );
}
