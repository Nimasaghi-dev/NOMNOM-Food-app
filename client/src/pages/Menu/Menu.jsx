import React, { useState, useEffect, useRef } from "react";
import Filters from "../../components/Filters";
import { SmileyBadge, SplitHeading, Wave } from "../../components/Brand";
import "../../styles/menu.css";
import OrderCart from "../OrderCarts/OrderCart";
import { useCart } from "../../context/CartContext";
import { gsap, lockScroll, revealAll, useGsap } from "../../animation/motion";

import heroPhoto from "../../img/brand/menu-hero.webp";

const Menu = () => {
  const [isCartOpen, setIsCartOpen] = useState(false);
  const { cartItems } = useCart();
  const root = useRef(null);

  const toggleCart = () => {
    setIsCartOpen(!isCartOpen);
  };

  useEffect(() => {
    // Lock page scroll while the cart drawer is open
    lockScroll(isCartOpen);
    return () => lockScroll(false);
  }, [isCartOpen]);

  useGsap(() => {
    const booted = document.documentElement.dataset.booted === "true";
    gsap
      .timeline({ delay: booted ? 0.1 : 1.35 })
      .from(".menu-hero-img", {
        scale: 1.3,
        duration: 1.6,
        ease: "power3.out",
      })
      .from(
        ".menu-hero-title .split-char",
        {
          yPercent: 120,
          rotate: () => gsap.utils.random(-16, 16),
          opacity: 0,
          duration: 0.8,
          ease: "back.out(1.7)",
          stagger: 0.035,
        },
        0.15,
      )
      .from(
        ".menu-hero-badge",
        { scale: 0, rotate: -180, duration: 0.9, ease: "back.out(2)" },
        0.6,
      );

    gsap.to(".menu-hero-img", {
      yPercent: 16,
      ease: "none",
      scrollTrigger: {
        trigger: ".menu-hero",
        start: "top top",
        end: "bottom top",
        scrub: true,
      },
    });
    gsap.to(".menu-hero-title", {
      yPercent: -40,
      ease: "none",
      scrollTrigger: {
        trigger: ".menu-hero",
        start: "top top",
        end: "bottom top",
        scrub: true,
      },
    });

    revealAll(root.current);
  }, root);

  return (
    <div className="page menu" ref={root}>
      <section className="menu-hero">
        <img
          className="menu-hero-img"
          src={heroPhoto}
          alt="Wood-fired pizzas on a dark table"
        />
        <div className="menu-hero-inner">
          <div className="menu-hero-badge">
            <SmileyBadge />
          </div>
          <SplitHeading
            as="h1"
            text={"Eat like you\nmean it"}
            className="display display--amber menu-hero-title"
            animate={false}
          />
        </div>
        <Wave fill="var(--cream)" />
      </section>

      <section className="menu-body bg-cream">
        <Filters />
      </section>

      {/* Floating cart button with a badge showing the number of items */}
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

      <OrderCart isCartOpen={isCartOpen} toggleCart={toggleCart} />
      <div
        className={`overlay ${isCartOpen ? "show" : ""}`}
        onClick={toggleCart}
      />
    </div>
  );
};

export default Menu;
