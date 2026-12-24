import React, { useRef } from "react";
import Filters from "../../components/Filters";
import { SmileyBadge, SplitHeading, Wave } from "../../components/Brand";
import "../../styles/menu.css";
import { gsap, revealAll, useGsap } from "../../animation/motion";

import heroPhoto from "../../img/brand/menu-hero.webp";

const Menu = () => {
  const root = useRef(null);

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
    </div>
  );
};

export default Menu;
