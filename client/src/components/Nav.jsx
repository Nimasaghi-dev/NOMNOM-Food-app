import React from "react";
import { Link, useLocation } from "react-router-dom";
import LogoutBtn from "./LogoutBtn";
import { useAuth } from "../context/AuthContext";
import { useCart } from "../context/CartContext";
import { HOME_PATH } from "../util/routes";
import { scrollToId } from "../util/scrollTo";
import { openStatus } from "../pages/NomNom/hours";
import { IS_DEMO } from "../demo/isDemo";

import TEST_ID from "./Nav.testid";

/**
 * The link to the restaurant list. On the list itself there is nowhere to
 * go, so it scrolls the restaurants into view instead.
 */
export const useRestaurantsLink = () => {
  const { pathname } = useLocation();
  return (event) => {
    if (pathname !== HOME_PATH) return;
    if (scrollToId("restaurants")) event.preventDefault();
  };
};

/** NOMNOM's own floating header. Restaurants bring their own. */
const Nav = () => {
  const { pathname } = useLocation();
  const { user } = useAuth();
  const { cartItems } = useCart();
  const onRestaurantsClick = useRestaurantsLink();
  const status = openStatus();

  const current = (path) => (pathname === path ? "is-current" : "");

  return (
    <header className="nn-header">
      <Link className="nn-logo" to={HOME_PATH} aria-label="NomNom, home">
        <small>Food delivery</small>
        <span>Nom</span>
        <em>Nom</em>
      </Link>

      <p className={`nn-status ${status.isOpen ? "" : "is-closed"}`}>
        {status.text}
      </p>

      <nav className="nn-pills" aria-label="Main">
        <Link
          to={HOME_PATH}
          className="nn-pill-nav"
          onClick={onRestaurantsClick}
          data-testid={TEST_ID.linkToHome}
        >
          Restaurants
        </Link>
        <Link
          to="/about-us"
          className={`nn-pill-nav ${current("/about-us")}`}
          data-testid={TEST_ID.linkToAboutUs}
        >
          About us
        </Link>
        <Link to="/checkout" className="nn-pill-order">
          Your order · {cartItems.length}
        </Link>
        {user ? <LogoutBtn /> : !IS_DEMO && <Link to="/login">Log in ↗</Link>}
      </nav>
    </header>
  );
};

export default Nav;
