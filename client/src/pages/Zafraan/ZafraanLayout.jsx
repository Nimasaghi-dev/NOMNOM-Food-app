import React, { useEffect, useRef, useState } from "react";
import PropTypes from "prop-types";
import { Link, Outlet, useLocation } from "react-router-dom";
import { toast } from "react-toastify";
import useFetch from "../../hooks/useFetch";
import useAddToCart from "../../hooks/useAddToCart";
import { useCart } from "../../context/CartContext";
import { useAuth } from "../../context/AuthContext";
import OrderCart from "../OrderCarts/OrderCart";
import { IS_DEMO } from "../../demo/isDemo";
import { canAnimate, gsap, lockScroll } from "../../animation/motion";
import { ZAFRAAN_PATH, ZAFRAAN_SLUG } from "./content";
import "../../styles/menu.css";
import "../../styles/zafraan.css";

/** Zafraan's emblem: a saffron crocus drawn as a ring of petals. */
export const ZafraanMark = ({ size = 44 }) => (
  <svg
    className="zf-mark"
    width={size}
    height={size}
    viewBox="0 0 64 64"
    aria-hidden="true"
  >
    <defs>
      <linearGradient id="zf-gold" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stopColor="#a57a26" />
        <stop offset="0.45" stopColor="#efd79a" />
        <stop offset="1" stopColor="#c9a24b" />
      </linearGradient>
    </defs>
    {[0, 45, 90, 135, 180, 225, 270, 315].map((angle) => (
      <path
        key={angle}
        d="M32 30 C27 22 27 12 32 4 C37 12 37 22 32 30 Z"
        fill="none"
        stroke="url(#zf-gold)"
        strokeWidth="1.6"
        transform={`rotate(${angle} 32 32)`}
      />
    ))}
    <circle cx="32" cy="32" r="3.2" fill="url(#zf-gold)" />
  </svg>
);

ZafraanMark.propTypes = {
  size: PropTypes.number,
};

/**
 * Shell shared by every Zafraan page: its own header, footer and theme,
 * the restaurant's menu data, and the cart drawer.
 */
const ZafraanLayout = () => {
  const { pathname } = useLocation();
  const { cartItems } = useCart();
  const { user } = useAuth();
  const addToCart = useAddToCart();
  const cartButton = useRef(null);

  const [menu, setMenu] = useState({ restaurant: null, items: [] });
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [addedId, setAddedId] = useState(null);

  const { isLoading, error, performFetch } = useFetch(
    `/restaurants/${ZAFRAAN_SLUG}/menu`,
    (response) => setMenu(response.result),
  );

  useEffect(() => {
    performFetch();
  }, []);

  // The rest of the app is cream: switch the page canvas to navy while here
  useEffect(() => {
    document.documentElement.classList.add("zf-theme");
    return () => document.documentElement.classList.remove("zf-theme");
  }, []);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    lockScroll(isCartOpen);
    return () => lockScroll(false);
  }, [isCartOpen]);

  // Close the drawer when moving between Zafraan pages
  useEffect(() => {
    setIsCartOpen(false);
  }, [pathname]);

  const toggleCart = () => setIsCartOpen((open) => !open);

  const handleAdd = (item) => {
    if (!addToCart(item)) return;

    toast.success(`${item.food_name} added to your order`, {
      autoClose: 1800,
      hideProgressBar: true,
    });
    setAddedId(item._id);
    setTimeout(() => setAddedId(null), 1400);

    if (canAnimate() && cartButton.current) {
      gsap.fromTo(
        cartButton.current,
        { scale: 1.18 },
        { scale: 1, duration: 0.7, ease: "elastic.out(1, 0.45)" },
      );
    }
  };

  const onMenuPage = pathname.endsWith("/menu");

  return (
    <div className="zf">
      <div className="zf-stars" aria-hidden="true" />

      <header className={`zf-header ${scrolled ? "is-solid" : ""}`}>
        <Link className="zf-back" to="/">
          <span aria-hidden="true">←</span>
          <span className="zf-back-text">All restaurants</span>
        </Link>

        <Link
          className="zf-logo"
          to={ZAFRAAN_PATH}
          aria-label="Zafraan home page"
        >
          <ZafraanMark />
          <span className="zf-logo-text">
            <span className="zf-logo-name">Zafraan</span>
            <span className="zf-logo-sub">Fire · Spice · Slow time</span>
          </span>
        </Link>

        <div className="zf-header-actions">
          <Link
            className="zf-btn zf-btn--ghost zf-header-menu"
            to={onMenuPage ? ZAFRAAN_PATH : `${ZAFRAAN_PATH}/menu`}
          >
            {onMenuPage ? "Our story" : "Menu"}
          </Link>
          <button
            type="button"
            className="zf-btn zf-btn--gold"
            onClick={toggleCart}
            ref={cartButton}
            aria-label={`Open your order, ${cartItems.length} items`}
          >
            Order
            <span className="zf-count">{cartItems.length}</span>
          </button>
        </div>
      </header>

      <Outlet
        context={{
          restaurant: menu.restaurant,
          items: menu.items,
          isLoading,
          error,
          addedId,
          onAdd: handleAdd,
        }}
      />

      <footer className="zf-footer">
        <div className="zf-footer-top">
          <div className="zf-footer-brand">
            <ZafraanMark size={56} />
            <p className="zf-footer-name">Zafraan</p>
            <p className="zf-footer-line">
              A modern Indian kitchen. Fire, spice and slow time.
            </p>
          </div>
          <div className="zf-footer-col">
            <p className="zf-eyebrow">Visit</p>
            <p>{menu.restaurant?.address || "Herengracht 214, Amsterdam"}</p>
            <p>{menu.restaurant?.phone || "+31 20 555 0142"}</p>
          </div>
          <div className="zf-footer-col">
            <p className="zf-eyebrow">Hours</p>
            <p>Tuesday to Sunday</p>
            <p>17:00 until late</p>
          </div>
          <div className="zf-footer-col">
            <p className="zf-eyebrow">Explore</p>
            <Link to={`${ZAFRAAN_PATH}/menu`}>The menu</Link>
            <Link to="/">All restaurants</Link>
            {!user && !IS_DEMO && <Link to="/login">Log in</Link>}
          </div>
        </div>
        <p className="zf-footer-bottom">
          Zafraan is a demo restaurant on NOMNOM · Delivered across Amsterdam
        </p>
      </footer>

      <OrderCart isCartOpen={isCartOpen} toggleCart={toggleCart} />
      <div
        className={`overlay ${isCartOpen ? "show" : ""}`}
        onClick={toggleCart}
      />
    </div>
  );
};

export default ZafraanLayout;
