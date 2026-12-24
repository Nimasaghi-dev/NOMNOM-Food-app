import React, { useEffect, useRef, useState } from "react";
import { Link, Outlet, useLocation } from "react-router-dom";
import Footer from "../../components/Footer";
import { Roll } from "../../components/Brand";
import OrderCart from "../OrderCarts/OrderCart";
import { useCart } from "../../context/CartContext";
import { lockScroll } from "../../animation/motion";
import {
  HOME_PATH,
  LA_BELLA_MENU_PATH,
  LA_BELLA_PATH,
} from "../../util/routes";
import "../../styles/menu.css";
import "../../styles/labella.css";

const FOOTER_LINKS = [
  { to: HOME_PATH, label: "All restaurants" },
  { to: LA_BELLA_PATH, label: "La Bella Pizza" },
  { to: LA_BELLA_MENU_PATH, label: "Pizza menu" },
];

/**
 * La Bella Pizza's own header, cart and footer, wrapped around its page and
 * its menu. NOMNOM's header is not shown inside a restaurant.
 */
const LaBellaLayout = () => {
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [hidden, setHidden] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const lastY = useRef(0);
  const { pathname } = useLocation();
  const { cartItems } = useCart();

  const onMenuPage = pathname.startsWith(LA_BELLA_MENU_PATH);
  const toggleCart = () => setIsCartOpen((open) => !open);

  // Hide the header while scrolling down, reveal it when scrolling up
  useEffect(() => {
    const onScroll = () => {
      const y = window.scrollY;
      setScrolled(y > window.innerHeight * 0.6);
      setHidden(y > 160 && y > lastY.current);
      lastY.current = y;
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    // Lock page scroll while the cart drawer is open
    lockScroll(isCartOpen);
    return () => lockScroll(false);
  }, [isCartOpen]);

  // The menu opens on a dark photo, so the header is light until scrolled
  const light = onMenuPage && !scrolled;

  return (
    <>
      <header
        className={`lb-header ${hidden ? "is-hidden" : ""} ${
          light ? "is-light" : ""
        }`}
      >
        <Link className="pill pill--outline lb-back" to={HOME_PATH}>
          <span aria-hidden="true">←</span>
          <span className="lb-back-text">All restaurants</span>
        </Link>

        <Link
          className="lb-logo"
          to={LA_BELLA_PATH}
          aria-label="La Bella Pizza, start page"
        >
          La Bella
          <span className="lb-logo-sub">Pizza</span>
        </Link>

        <div className="lb-actions">
          <Link
            className="pill pill--outline lb-menu-link"
            to={onMenuPage ? LA_BELLA_PATH : LA_BELLA_MENU_PATH}
          >
            <Roll>{onMenuPage ? "Our story" : "Menu"}</Roll>
          </Link>
          <button
            type="button"
            className="pill lb-order"
            onClick={toggleCart}
            aria-label={`Open your order, ${cartItems.length} items`}
          >
            Order
            <span className="lb-count" key={cartItems.length}>
              {cartItems.length}
            </span>
          </button>
        </div>
      </header>

      <Outlet />

      {/* Floating cart button on the menu: dishes fly into it when added */}
      {onMenuPage && (
        <button
          className="cart-fab"
          onClick={toggleCart}
          aria-label={`Open cart, ${cartItems.length} items`}
          type="button"
        >
          <svg viewBox="0 0 24 24" width="28" height="28" aria-hidden="true">
            <path
              d="M2 3h3l2.4 11.2a1.5 1.5 0 0 0 1.5 1.2h8.6a1.5 1.5 0 0 0 1.5-1.2L20.5 7H6.2"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <circle cx="9.5" cy="19.5" r="1.7" fill="currentColor" />
            <circle cx="17.5" cy="19.5" r="1.7" fill="currentColor" />
          </svg>
          <span className="cart-badge" key={cartItems.length}>
            {cartItems.length}
          </span>
        </button>
      )}

      <OrderCart isCartOpen={isCartOpen} toggleCart={toggleCart} />
      <div
        className={`overlay ${isCartOpen ? "show" : ""}`}
        onClick={toggleCart}
      />

      <Footer
        pizza
        wordmark="LA BELLA"
        links={FOOTER_LINKS}
        tagline="Blistered crusts · Stretchy cheese · 123 Main Street, Amsterdam"
        note="La Bella Pizza — delivered by NomNom"
      />
    </>
  );
};

export default LaBellaLayout;
