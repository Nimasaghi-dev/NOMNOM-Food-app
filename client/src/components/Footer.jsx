import React, { useRef } from "react";
import PropTypes from "prop-types";
import { Link, useLocation } from "react-router-dom";
import { HOME_PATH, LA_BELLA_MENU_PATH } from "../util/routes";
import { BlobLink, Roll, SliceMascot, SplitHeading } from "./Brand";
import { gsap, revealAll, useGsap } from "../animation/motion";
import "../styles/footer.css";

import ctaPhoto from "../img/brand/cta.webp";
import basil from "../img/brand/basil.webp";
import tomato from "../img/brand/tomato.webp";
import mushroom from "../img/brand/mushroom.webp";
import cherry from "../img/brand/cherry.webp";

// NOMNOM's own footer links
const LINKS = [
  { to: HOME_PATH, label: "Restaurants" },
  { to: "/about-us", label: "About" },
];

/**
 * Footer with a giant wordmark. NOMNOM uses it as is; La Bella Pizza passes
 * its own name and links and opens it with the pizzeria's call-to-action
 * (`pizza`).
 */
const Footer = ({
  pizza = false,
  wordmark = "NOMNOM",
  links = LINKS,
  tagline = "Good kitchens · Brought to your door · Est. 2025",
  note = `© ${new Date().getFullYear()} NomNom — All rights reserved`,
}) => {
  const root = useRef(null);
  const { pathname } = useLocation();
  // On the menu itself "Order now" would lead nowhere, so offer the way back
  const onPizzaMenu = pathname.startsWith(LA_BELLA_MENU_PATH);

  useGsap(() => {
    revealAll(root.current);

    // Wordmark letters slam in one by one
    gsap.from(".footer-wordmark span", {
      yPercent: 120,
      rotate: () => gsap.utils.random(-20, 20),
      duration: 1,
      ease: "back.out(1.5)",
      stagger: 0.07,
      scrollTrigger: { trigger: ".footer-wordmark", start: "top 95%" },
    });

    // Ingredients drop from above and bounce onto the letters
    gsap.from(".footer-drop", {
      y: () => -window.innerHeight * 0.9,
      rotate: () => gsap.utils.random(-220, 220),
      duration: 1.5,
      ease: "bounce.out",
      stagger: 0.14,
      delay: 0.35,
      scrollTrigger: { trigger: ".footer-wordmark", start: "top 90%" },
    });

    if (!pizza) return;

    gsap.from(".cta-photo", {
      clipPath: "inset(100% 0 0 0 round 40px)",
      duration: 1.2,
      ease: "power4.out",
      scrollTrigger: { trigger: ".cta", start: "top 70%" },
    });
    gsap.fromTo(
      ".cta-photo img",
      { yPercent: -8 },
      {
        yPercent: 8,
        ease: "none",
        scrollTrigger: { trigger: ".cta", scrub: true },
      },
    );
  }, root);

  return (
    <div ref={root}>
      {pizza && (
        <section className="cta bg-cream">
          <div className="cta-copy">
            <span className="sticker" data-pop="">
              Feel it
            </span>
            <SplitHeading
              text={"Taste the\ndifference"}
              className="display display--sm cta-title"
            />
            <p className="cta-text" data-rise="">
              Baked for the bold, built for the hungry. Dive into blistered
              crusts, stretchy mozzarella and toppings that actually taste like
              something.
            </p>
            <div data-rise="0.1">
              {onPizzaMenu ? (
                <BlobLink to={HOME_PATH}>More restaurants</BlobLink>
              ) : (
                <BlobLink to={LA_BELLA_MENU_PATH}>Order now</BlobLink>
              )}
            </div>
          </div>
          <div className="cta-mascot" data-pop="0.2">
            <SliceMascot className="float" />
          </div>
          <div className="cta-photo">
            <img src={ctaPhoto} alt="Friends sharing a pepperoni pizza" />
          </div>
        </section>
      )}

      <footer className="footer bg-cream">
        <div className="footer-top">
          <ul className="footer-links">
            {links.map((link) => (
              <li key={link.to}>
                <Link to={link.to} className="footer-link">
                  <Roll>{link.label}</Roll>
                </Link>
              </li>
            ))}
          </ul>
          <p className="footer-text">{note}</p>
        </div>
        <p className="footer-tagline">{tagline}</p>

        <div className="footer-wordmark-wrap">
          <p
            className={`footer-wordmark ${
              wordmark.length > 6 ? "footer-wordmark--long" : ""
            }`}
            aria-label={wordmark}
          >
            {[...wordmark].map((char, i) => (
              <span key={i} aria-hidden="true">
                {char === " " ? "\u00a0" : char}
              </span>
            ))}
          </p>
          <img className="footer-drop footer-drop--1" src={tomato} alt="" />
          <img className="footer-drop footer-drop--2" src={basil} alt="" />
          <img className="footer-drop footer-drop--3" src={mushroom} alt="" />
          <img className="footer-drop footer-drop--4" src={cherry} alt="" />
        </div>
      </footer>
    </div>
  );
};

Footer.propTypes = {
  pizza: PropTypes.bool,
  wordmark: PropTypes.string,
  links: PropTypes.arrayOf(
    PropTypes.shape({
      to: PropTypes.string.isRequired,
      label: PropTypes.string.isRequired,
    }),
  ),
  tagline: PropTypes.string,
  note: PropTypes.string,
};

export default Footer;
