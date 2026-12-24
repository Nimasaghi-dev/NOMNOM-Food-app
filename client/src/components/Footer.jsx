import React, { useRef } from "react";
import { Link } from "react-router-dom";
import { BlobLink, Roll, SliceMascot, SplitHeading } from "./Brand";
import { gsap, revealAll, useGsap } from "../animation/motion";
import "../styles/footer.css";

import ctaPhoto from "../img/brand/cta.webp";
import basil from "../img/brand/basil.webp";
import tomato from "../img/brand/tomato.webp";
import mushroom from "../img/brand/mushroom.webp";
import cherry from "../img/brand/cherry.webp";

const LINKS = [
  { to: "/", label: "Home" },
  { to: "/menu", label: "Menu" },
  { to: "/home", label: "Restaurants" },
  { to: "/about-us", label: "About" },
];

/**
 * Closing call-to-action + footer with the giant wordmark. Shared by every
 * marketing-style page.
 */
const Footer = () => {
  const root = useRef(null);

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
            <BlobLink to="/menu">Order now</BlobLink>
          </div>
        </div>
        <div className="cta-mascot" data-pop="0.2">
          <SliceMascot className="float" />
        </div>
        <div className="cta-photo">
          <img src={ctaPhoto} alt="Friends sharing a pepperoni pizza" />
        </div>
      </section>

      <footer className="footer bg-cream">
        <div className="footer-top">
          <ul className="footer-links">
            {LINKS.map((link) => (
              <li key={link.to}>
                <Link to={link.to} className="footer-link">
                  <Roll>{link.label}</Roll>
                </Link>
              </li>
            ))}
          </ul>
          <p className="footer-text">
            &copy; {new Date().getFullYear()} NomNom — All rights reserved
          </p>
        </div>
        <p className="footer-tagline">
          Blistered crusts · Stretchy cheese · Est. 2025
        </p>

        <div className="footer-wordmark-wrap">
          <p className="footer-wordmark" aria-label="NomNom">
            {[..."NOMNOM"].map((char, i) => (
              <span key={i} aria-hidden="true">
                {char}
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

export default Footer;
