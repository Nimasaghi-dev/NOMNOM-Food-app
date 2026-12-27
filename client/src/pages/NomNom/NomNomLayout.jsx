import React, { useEffect } from "react";
import { Link, Outlet, useLocation } from "react-router-dom";
import Nav, { useRestaurantsLink } from "../../components/Nav";
import { useAuth } from "../../context/AuthContext";
import { useCart } from "../../context/CartContext";
import { foodImage } from "../../util/foodImage";
import { HOME_PATH } from "../../util/routes";
import { IS_DEMO } from "../../demo/isDemo";
import "../../styles/nomnom.css";

// Pages where the dock would sit on top of a form
const NO_DOCK = ["/checkout", "/login", "/signup"];

// Dish photos bobbing around the big word in the footer
const BITES = [
  { imgId: 11, left: "6%", top: "-34%" },
  { imgId: 205, left: "30%", top: "58%" },
  { imgId: 110, left: "58%", top: "-40%" },
  { imgId: 218, left: "84%", top: "40%" },
];

/**
 * Header, footer and bottom dock around NOMNOM's own pages: the restaurant
 * list, about, log in, checkout and order tracking.
 */
const NomNomLayout = () => {
  const { pathname } = useLocation();
  const { user } = useAuth();
  const { cartItems } = useCart();
  const onRestaurantsClick = useRestaurantsLink();

  // The page behind the content (overscroll, short pages) matches the theme
  useEffect(() => {
    document.documentElement.classList.add("nn-theme");
    return () => document.documentElement.classList.remove("nn-theme");
  }, []);

  return (
    <div className="nn">
      <Nav />

      <Outlet />

      <footer className="nn-footer nn-wave">
        <Link
          className="nn-footer-box"
          to={HOME_PATH}
          onClick={onRestaurantsClick}
        >
          <small>Hungry already? The kitchens are waiting…</small>
          <strong>Browse restaurants ↗</strong>
        </Link>

        <div className="nn-footer-shout" aria-hidden="true">
          <p>Translation: dinner is served!</p>
          <p className="nn-footer-word">Nooooom!</p>
          {BITES.map((bite, i) => (
            <span
              className="nn-float"
              key={bite.imgId}
              style={{
                left: bite.left,
                top: bite.top,
                "--delay": `${i * -1.3}s`,
              }}
            >
              <span>
                <img src={foodImage(bite.imgId)} alt="" loading="lazy" />
              </span>
            </span>
          ))}
        </div>

        <div className="nn-footer-row">
          <span className="nn-footer-brand">NomNom</span>
          <Link to={HOME_PATH} onClick={onRestaurantsClick}>
            Restaurants
          </Link>
          <Link to="/about-us">About us</Link>
          {!user && !IS_DEMO && <Link to="/login">Log in</Link>}
          {IS_DEMO && <span>Portfolio demo: sample data, no real orders</span>}
          <a href="mailto:hello@nomnom.example">hello@nomnom.example</a>
          <span>
            &copy; {new Date().getFullYear()} NomNom — All rights reserved
          </span>
        </div>
      </footer>

      {!NO_DOCK.includes(pathname) && (
        <nav className="nn-dock" aria-label="Quick links">
          <Link to={HOME_PATH} onClick={onRestaurantsClick}>
            Restaurants
          </Link>
          <Link to="/about-us">About</Link>
          {cartItems.length > 0 && (
            <Link className="nn-dock-order" to="/checkout">
              Checkout · {cartItems.length}
            </Link>
          )}
        </nav>
      )}
    </div>
  );
};

export default NomNomLayout;
