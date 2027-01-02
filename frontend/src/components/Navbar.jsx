import { Link, useLocation } from "react-router-dom";
import { Search, ShoppingBag, Menu, X, User, ChevronLeft } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { useCart } from "../context/CartContext";
import { useAuth } from "../context/AuthContext";
import { useBranding } from "../lib/useBranding";
import TrackOrderModal from "./TrackOrderModal";
import SearchModal from "./SearchModal";
import "./Navbar.css";

function parseRgb(str) {
  if (!str) return null;
  const m = String(str).match(/rgba?\(\s*([\d.]+)\s*,\s*([\d.]+)\s*,\s*([\d.]+)(?:\s*,\s*([\d.]+))?\s*\)/i);
  if (!m) return null;
  const a = m[4] !== undefined ? Number(m[4]) : 1;
  if (a < 0.15) return null; // treat nearly transparent as no color
  return { r: Number(m[1]), g: Number(m[2]), b: Number(m[3]), a };
}

function luminance({ r, g, b }) {
  return (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255;
}

/** Walk up from an element until a solid-ish background is found */
function sampleSurface(el) {
  let node = el;
  while (node && node !== document.documentElement) {
    if (node.hasAttribute?.("data-nav-dark")) return { dark: true, source: "attr" };
    if (node.hasAttribute?.("data-nav-light")) return { dark: false, source: "attr" };

    const style = window.getComputedStyle(node);
    const bg = parseRgb(style.backgroundColor);
    if (bg) {
      // gradients often leave computed bg transparent; check class hints
      return { dark: luminance(bg) < 0.52, source: "bg", lum: luminance(bg) };
    }
    node = node.parentElement;
  }
  return { dark: false, source: "default" };
}

const DARK_HINT =
  ".hero, .hero-gallery, .testimonials, .cta-banner, .trust-bar.is-dark, [data-nav-dark]";

export default function Navbar() {
  const { totalItems, openCart } = useCart();
  const { isCustomer } = useAuth();
  const branding = useBranding();
  const location = useLocation();
  const isShopPage = location.pathname === "/shop" || location.pathname.startsWith("/shop/");

  const [mobileOpen, setMobileOpen] = useState(false);
  const [trackOpen, setTrackOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [onDark, setOnDark] = useState(true); // hero starts dark

  const mobileMenuRef = useRef(null);
  const mobileToggleRef = useRef(null);
  const headerRef = useRef(null);

  useEffect(() => {
    if (!mobileOpen) return;
    const handleOutsideClick = (event) => {
      if (
        mobileMenuRef.current?.contains(event.target) ||
        mobileToggleRef.current?.contains(event.target)
      ) {
        return;
      }
      setMobileOpen(false);
    };
    document.addEventListener("pointerdown", handleOutsideClick);
    return () => document.removeEventListener("pointerdown", handleOutsideClick);
  }, [mobileOpen]);

  useEffect(() => {
    let ticking = false;
    let lastY = window.scrollY || window.pageYOffset;
    let railDocumentTop = null;

    const measure = () => {
      ticking = false;
      const y = window.scrollY || window.pageYOffset;

      if (isShopPage) {
        const rail = document.querySelector(".shop-cat-scroll");

        if (rail && railDocumentTop === null) {
          railDocumentTop = rail.getBoundingClientRect().top + y;
        }

        let categoryNavActive = false;

        if (railDocumentTop !== null && y > railDocumentTop + 8) {
          if (y < lastY - 2) categoryNavActive = true;
          else if (y > lastY + 2) categoryNavActive = false;
          else categoryNavActive =
            document.documentElement.classList.contains("shop-category-nav-active");
        }

        document.documentElement.classList.toggle(
          "shop-category-nav-active",
          categoryNavActive
        );
      } else {
        document.documentElement.classList.remove("shop-category-nav-active");
      }

      lastY = y;

      const hero = document.querySelector(".hero, .hero-gallery, section.hero");
      const threshold = hero
        ? Math.max(hero.offsetTop + hero.offsetHeight * 0.55, 80)
        : 100;
      const pastHero = y > threshold;
      setScrolled(pastHero);

      const navH = headerRef.current?.offsetHeight || 58;
      // Probe several points under the bar (left / center / right)
      const probes = [
        [Math.floor(window.innerWidth * 0.2), navH + 6],
        [Math.floor(window.innerWidth * 0.5), navH + 6],
        [Math.floor(window.innerWidth * 0.8), navH + 6],
        [Math.floor(window.innerWidth * 0.5), navH + 24],
      ];

      let darkVotes = 0;
      let lightVotes = 0;

      for (const [px, py] of probes) {
        const safeY = Math.min(Math.max(py, 0), window.innerHeight - 1);
        const safeX = Math.min(Math.max(px, 0), window.innerWidth - 1);
        const el = document.elementFromPoint(safeX, safeY);
        if (!el) continue;

        // skip the navbar itself if hit
        if (headerRef.current?.contains(el)) continue;

        if (el.closest(DARK_HINT)) {
          darkVotes += 2;
          continue;
        }

        const surface = sampleSurface(el);
        if (surface.dark) darkVotes += 1;
        else lightVotes += 1;
      }

      // At very top over hero → force dark chrome
      if (!pastHero && hero) {
        setOnDark(true);
        return;
      }

      setOnDark(darkVotes >= lightVotes);
    };

    const onScroll = () => {
      if (!ticking) {
        ticking = true;
        requestAnimationFrame(measure);
      }
    };

    measure();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    // re-check after images/layout settle
    const t1 = setTimeout(measure, 400);
    const t2 = setTimeout(measure, 1200);

    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      clearTimeout(t1);
      clearTimeout(t2);
      document.documentElement.classList.remove("shop-category-nav-active");
    };
  }, [isShopPage]);

  const accountPath = isCustomer ? "/account" : "/account/login";
  const closeMobileMenu = () => setMobileOpen(false);

  const navClass = [
    "navbar",
    isShopPage ? "is-shop" : "",
    isShopPage || scrolled ? "is-scrolled" : "is-top",
    onDark && !isShopPage ? "on-dark" : "on-light",
    mobileOpen ? "menu-open" : "",
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <>
      <header className={navClass} ref={headerRef}>
        <div className="container navbar-inner">
          <Link
            to="/"
            className={`nav-back-btn ${isShopPage ? "is-visible" : ""}`}
            aria-label="Back to home"
            onClick={closeMobileMenu}
          >
            <ChevronLeft size={24} />
          </Link>
          <Link
            to="/"
            className={`logo ${isShopPage || scrolled ? "logo-hidden" : "logo-visible"}`}
            onClick={closeMobileMenu}
          >
            {branding.logoUrl ? (
              <img
                className="logo-image"
                src={branding.logoUrl}
                alt="Ovelle"
                style={{ width: `${branding.logoWidth || 60}px` }}
              />
            ) : (
              <span className="logo-text">ovelle</span>
            )}
          </Link>

          <nav
            ref={mobileMenuRef}
            className={`nav-links ${mobileOpen ? "open" : ""}`}
          >
            <Link to="/shop" onClick={closeMobileMenu}>
              Shop
            </Link>
            <button
              className="nav-track-btn"
              onClick={() => {
                setTrackOpen(true);
                closeMobileMenu();
              }}
            >
              Track Order
            </button>
            <Link
              to={accountPath}
              className="mobile-account-link"
              onClick={closeMobileMenu}
            >
              <User size={20} />
              <span>Sign in</span>
            </Link>
          </nav>

          <div
            className={`nav-actions ${isShopPage || scrolled ? "actions-visible" : "actions-hidden"}`}
          >
            <button
              className="icon-btn"
              aria-label="Search"
              onClick={() => {
                setSearchOpen(true);
                closeMobileMenu();
              }}
            >
              <Search size={20} />
            </button>

            <Link
              to={accountPath}
              className="icon-btn desktop-account-link"
              aria-label={isCustomer ? "My account" : "Customer sign in"}
              onClick={closeMobileMenu}
            >
              <User size={20} />
            </Link>

            <button
              className="icon-btn cart-btn"
              onClick={openCart}
              aria-label="Cart"
            >
              <ShoppingBag size={20} />
              {totalItems > 0 && (
                <span className="cart-count">{totalItems}</span>
              )}
            </button>

            <button
              ref={mobileToggleRef}
              className="icon-btn mobile-toggle"
              onClick={() => setMobileOpen(!mobileOpen)}
              aria-label={mobileOpen ? "Close menu" : "Open menu"}
              aria-expanded={mobileOpen}
            >
              {mobileOpen ? <X size={22} /> : <Menu size={22} />}
            </button>
          </div>
        </div>
      </header>

      <SearchModal isOpen={searchOpen} onClose={() => setSearchOpen(false)} />
      <TrackOrderModal isOpen={trackOpen} onClose={() => setTrackOpen(false)} />
    </>
  );
}
