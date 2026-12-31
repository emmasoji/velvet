import { Link } from "react-router-dom";
import { Search, ShoppingBag, Menu, X, User } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { useCart } from "../context/CartContext";
import { useAuth } from "../context/AuthContext";
import { useBranding } from "../lib/useBranding";
import TrackOrderModal from "./TrackOrderModal";
import SearchModal from "./SearchModal";
import "./Navbar.css";

function isDarkColor(rgb) {
  if (!rgb || rgb === "transparent" || rgb === "rgba(0, 0, 0, 0)") return false;
  const m = rgb.match(/rgba?\((\d+),\s*(\d+),\s*(\d+)/);
  if (!m) return false;
  const r = Number(m[1]);
  const g = Number(m[2]);
  const b = Number(m[3]);
  // perceived luminance
  const lum = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
  return lum < 0.45;
}

export default function Navbar() {
  const { totalItems, openCart } = useCart();
  const { isCustomer } = useAuth();
  const branding = useBranding();

  const [mobileOpen, setMobileOpen] = useState(false);
  const [trackOpen, setTrackOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [onDark, setOnDark] = useState(false);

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

    const update = () => {
      ticking = false;
      const hero = document.querySelector(".hero, .hero-gallery, section.hero");
      const threshold = hero
        ? hero.offsetTop + hero.offsetHeight * 0.65
        : 120;

      const y = window.scrollY || window.pageYOffset;
      setScrolled(y > threshold);

      // sample color just under the navbar
      const probeY = Math.min(
        (headerRef.current?.offsetHeight || 64) + 4,
        window.innerHeight - 2
      );
      const probeX = Math.floor(window.innerWidth / 2);
      const el = document.elementFromPoint(probeX, probeY);
      if (!el) {
        setOnDark(false);
        return;
      }

      let node = el;
      let dark = false;
      while (node && node !== document.body) {
        const bg = window.getComputedStyle(node).backgroundColor;
        if (bg && bg !== "transparent" && bg !== "rgba(0, 0, 0, 0)") {
          dark = isDarkColor(bg);
          break;
        }
        node = node.parentElement;
      }
      // known dark section classes as fallback
      if (
        !dark &&
        el.closest(
          ".cta-banner, .testimonials, .trust-bar.is-dark, .hero, .hero-gallery, [data-nav-dark]"
        )
      ) {
        dark = true;
      }
      setOnDark(dark);
    };

    const onScroll = () => {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(update);
    };

    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, []);

  const accountPath = isCustomer ? "/account" : "/account/login";
  const closeMobileMenu = () => setMobileOpen(false);

  const navClass = [
    "navbar",
    scrolled ? "is-scrolled" : "is-top",
    onDark ? "on-dark" : "",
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
            className={`logo ${scrolled ? "logo-hidden" : "logo-visible"}`}
            style={{ width: "60px" }}
            onClick={closeMobileMenu}
          >
            {branding.logoUrl ? (
              <img
                className="logo-image"
                src={branding.logoUrl}
                alt="Ovelle"
                style={{ width: `${branding.logoWidth}px` }}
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
            className={`nav-actions ${
              scrolled ? "actions-visible" : "actions-hidden"
            }`}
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
              title={isCustomer ? "My account" : "Customer sign in"}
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
