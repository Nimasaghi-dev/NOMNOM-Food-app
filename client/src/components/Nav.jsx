import React, { useEffect, useRef, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import LogoutBtn from "./LogoutBtn";
import { useAuth } from "../context/AuthContext";
import { Roll } from "./Brand";
import { getLenis } from "../animation/motion";
import { HOME_PATH } from "../util/routes";
import "../styles/nav.css";

import TEST_ID from "./Nav.testid";

// Pages with a solid red background: header controls go light + yellow
const RED_ROUTES = ["/about-us", "/login", "/signup"];
const OTHER_ROUTES = ["/checkout", "/order-tracking"];

const Nav = () => {
  const [open, setOpen] = useState(false);
  const [hidden, setHidden] = useState(false);
  const lastY = useRef(0);
  const { pathname } = useLocation();
  const { user } = useAuth();

  // Close the dropdown whenever the route changes
  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  // Hide the header while scrolling down, reveal it when scrolling up
  useEffect(() => {
    const onScroll = () => {
      const y = window.scrollY;
      setHidden(y > 160 && y > lastY.current);
      lastY.current = y;
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    if (!open) return undefined;
    const onKey = (e) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  const startsWithAny = (routes) => routes.some((r) => pathname.startsWith(r));
  // Unknown paths render the (red) 404 page
  const onRed =
    startsWithAny(RED_ROUTES) ||
    (pathname !== "/" && !startsWithAny(OTHER_ROUTES));
  const light = onRed;

  const links = [
    { to: HOME_PATH, label: "Restaurants", testId: TEST_ID.linkToHome },
    { to: "/about-us", label: "About us", testId: TEST_ID.linkToAboutUs },
    // Logged in users get a log out button in the panel footer instead
    ...(user ? [] : [{ to: "/login", label: "Log in" }]),
  ];

  // "Order" leads to the restaurant list, where every order starts
  const onOrderClick = (event) => {
    // Already there: bring the restaurants into view
    const list = document.getElementById("restaurants");
    if (pathname !== HOME_PATH || !list) return;
    event.preventDefault();
    const lenis = getLenis();
    if (lenis) lenis.scrollTo(list, { offset: -40 });
    else list.scrollIntoView({ behavior: "smooth" });
  };

  return (
    <>
      <div
        className={`nav-scrim ${open ? "is-open" : ""}`}
        onClick={() => setOpen(false)}
        aria-hidden="true"
      />
      <header
        className={`nav ${hidden && !open ? "is-hidden" : ""} ${
          light || open ? "is-light" : ""
        } ${open ? "is-open" : ""} ${onRed ? "on-red" : ""}`}
      >
        <Link
          className="nav-brand"
          to={HOME_PATH}
          aria-label="NomNom, all restaurants"
        >
          NOMNOM
        </Link>

        <div className="nav-actions">
          <Link
            className="pill nav-order"
            to={HOME_PATH}
            onClick={onOrderClick}
          >
            <Roll>Order</Roll>
          </Link>
          <button
            type="button"
            className="pill pill--outline nav-toggle"
            aria-expanded={open}
            aria-controls="site-menu"
            onClick={() => setOpen((v) => !v)}
          >
            <span>{open ? "Close" : "Menu"}</span>
            <span className="nav-burger" aria-hidden="true">
              <i />
              <i />
              <i />
            </span>
          </button>
        </div>

        <nav
          id="site-menu"
          className="nav-panel"
          aria-label="Main"
          aria-hidden={!open}
        >
          <ul className="nav-list">
            {links.map((link, i) => (
              <li className="nav-list-item" key={link.to} style={{ "--i": i }}>
                <Link
                  className="nav-list-link"
                  to={link.to}
                  data-testid={link.testId}
                  tabIndex={open ? 0 : -1}
                >
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
          <div className="nav-panel-foot">
            <span>{user ? `Hi, ${user}` : "Est. 2025 — Amsterdam, NL"}</span>
            {user && <LogoutBtn />}
          </div>
        </nav>
      </header>
    </>
  );
};

export default Nav;
