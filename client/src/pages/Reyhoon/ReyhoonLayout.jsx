import React, { useEffect, useState } from "react";
import { Link, Outlet, useLocation } from "react-router-dom";
import { toast } from "react-toastify";
import useFetch from "../../hooks/useFetch";
import useAddToCart from "../../hooks/useAddToCart";
import { useCart } from "../../context/CartContext";
import { useAuth } from "../../context/AuthContext";
import OrderCart from "../OrderCarts/OrderCart";
import { IS_DEMO } from "../../demo/isDemo";
import { lockScroll } from "../../animation/motion";
import { HOME_PATH } from "../../util/routes";
import {
  HOURS,
  REYHOON_MENU_PATH,
  REYHOON_PATH,
  REYHOON_SLUG,
} from "./content";
import "../../styles/menu.css";
import "../../styles/reyhoon.css";

// One-line notes that rotate in the top bar
const NOTES = [
  "Charcoal lit daily at 16:00",
  "Saffron rice with every kabab",
  "Tea from the samovar, always on the house",
];

/**
 * Shell shared by every Reyhoon page: its own header, footer and theme,
 * the restaurant's menu data, and the cart drawer.
 */
const ReyhoonLayout = () => {
  const { pathname } = useLocation();
  const { cartItems } = useCart();
  const { user } = useAuth();
  const addToCart = useAddToCart();

  const [menu, setMenu] = useState({ restaurant: null, items: [] });
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [compact, setCompact] = useState(false);
  const [addedId, setAddedId] = useState(null);

  const { isLoading, error, performFetch } = useFetch(
    `/restaurants/${REYHOON_SLUG}/menu`,
    (response) => setMenu(response.result),
  );

  useEffect(() => {
    performFetch();
  }, []);

  // The page behind the content (overscroll, short pages) matches the theme
  useEffect(() => {
    document.documentElement.classList.add("rh-theme");
    return () => document.documentElement.classList.remove("rh-theme");
  }, []);

  // Fold the top bar away once the page is scrolled
  useEffect(() => {
    const onScroll = () => setCompact(window.scrollY > 80);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    lockScroll(isCartOpen);
    return () => lockScroll(false);
  }, [isCartOpen]);

  // Close the drawer when moving between Reyhoon pages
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
  };

  const current = (path) => (pathname === path ? "is-current" : "");
  const address = menu.restaurant?.address || "Prinsengracht 318, Amsterdam";
  const phone = menu.restaurant?.phone || "+31 20 555 0177";

  return (
    <div className="rh">
      <header className={`rh-header ${compact ? "is-compact" : ""}`}>
        <div className="rh-topbar">
          <Link className="rh-back" to={HOME_PATH}>
            <span aria-hidden="true">←</span> All restaurants
          </Link>
          <div className="rh-ticker" aria-hidden="true">
            <ul>
              {[...NOTES, NOTES[0]].map((note, i) => (
                <li key={i}>{note}</li>
              ))}
            </ul>
          </div>
          <div className="rh-account">
            {user ? (
              <span className="rh-account-badge" title={`Hi, ${user}`}>
                {String(user).charAt(0)}
              </span>
            ) : (
              !IS_DEMO && <Link to="/login">Log in</Link>
            )}
          </div>
        </div>

        <div className="rh-mainbar">
          <nav className="rh-links rh-links--left" aria-label="Reyhoon">
            <Link to={REYHOON_PATH} className={current(REYHOON_PATH)}>
              Our kitchen
            </Link>
            <Link to={REYHOON_MENU_PATH} className={current(REYHOON_MENU_PATH)}>
              Menu
            </Link>
          </nav>

          <Link
            className="rh-logo"
            to={REYHOON_PATH}
            aria-label="Reyhoon, home"
          >
            rey<em>hoon</em>
            <small>Persian kitchen</small>
          </Link>

          <nav className="rh-links" aria-label="Your order">
            <button
              type="button"
              onClick={toggleCart}
              aria-label={`Open your order, ${cartItems.length} items`}
            >
              Your order
              <span className="rh-count">{cartItems.length}</span>
            </button>
          </nav>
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

      <footer className="rh-footer">
        <div className="rh-footer-grid">
          <div className="rh-hours">
            <p className="rh-hours-title">
              <span className="rh-eyebrow">Opening hours</span>
              <strong>befarmayid</strong>
            </p>
            <ul>
              {HOURS.map(([day, time]) => (
                <li key={day}>
                  <span>{day}</span>
                  <span>{time}</span>
                </li>
              ))}
            </ul>
            <p className="rh-hours-note">Closed on Mondays</p>
          </div>

          <div>
            <ul className="rh-footer-cells">
              <li>
                <span>Find us</span>
                {address}
              </li>
              <li>
                <span>Phone</span>
                {phone}
              </li>
              <li>
                <span>Email</span>
                salam@reyhoon.example
              </li>
            </ul>

            <nav className="rh-footer-links" aria-label="Footer">
              <Link to={REYHOON_MENU_PATH}>The menu</Link>
              <Link to={HOME_PATH}>All restaurants</Link>
              {!user && !IS_DEMO && <Link to="/login">Log in</Link>}
            </nav>

            <p className="rh-footer-legal">
              Reyhoon is a demo restaurant on NOMNOM · Delivered across
              Amsterdam
            </p>
          </div>
        </div>
        <span className="rh-footer-seal" aria-hidden="true">
          reyhoon
        </span>
      </footer>

      <nav className="rh-dock" aria-label="Quick links">
        <Link to={HOME_PATH}>Restaurants</Link>
        <Link to={REYHOON_MENU_PATH}>Menu</Link>
        <button type="button" className="rh-dock-order" onClick={toggleCart}>
          Order · {cartItems.length}
        </button>
      </nav>

      <OrderCart isCartOpen={isCartOpen} toggleCart={toggleCart} />
      <div
        className={`overlay ${isCartOpen ? "show" : ""}`}
        onClick={toggleCart}
      />
    </div>
  );
};

export default ReyhoonLayout;
