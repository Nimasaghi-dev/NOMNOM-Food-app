import React, { useRef } from "react";
import {
  BlobLink,
  CupMascot,
  Eyes,
  SliceMascot,
  SplitHeading,
  Wave,
} from "../components/Brand";
import { gsap, revealAll, useGsap } from "../animation/motion";
import { LA_BELLA_MENU_PATH } from "../util/routes";
import "../styles/landing.css";

import pizzaHero from "../img/brand/pizza-hero.webp";
import pizzaPepperoni from "../img/brand/pizza-pepperoni.webp";
import trio1 from "../img/brand/trio-1.webp";
import trio2 from "../img/brand/trio-2.webp";
import trio3 from "../img/brand/trio-3.webp";
import feast from "../img/brand/feast.webp";
import basil from "../img/brand/basil.webp";
import tomato from "../img/brand/tomato.webp";
import mushroom from "../img/brand/mushroom.webp";
import cherry from "../img/brand/cherry.webp";
import spot1 from "../img/brand/spot-1.webp";
import spot2 from "../img/brand/spot-2.webp";
import spot3 from "../img/brand/spot-3.webp";
import spot4 from "../img/brand/spot-4.webp";
import spot5 from "../img/brand/spot-5.webp";

const ROUTE_PATH =
  "M 640 -40 C 900 50 1340 230 1290 470 C 1245 690 700 640 420 690 C 120 745 -50 900 80 1090 C 200 1270 900 1150 1180 1250 C 1450 1345 1420 1570 1150 1650 C 880 1730 300 1650 160 1830 C 60 1960 300 2090 760 2070";

/**
 * How much the pizza's distance along the path counts next to its height
 * when placing it for a scroll position. 0 pins it exactly to the scroll
 * line, but then it shoots across the nearly flat stretches of the route;
 * a little slack lets it drift up to about a sixth of the screen from that
 * line and cross those stretches at a readable speed.
 */
const ROUTE_SLACK = 0.35;
const ROUTE_SAMPLES = 600;

/**
 * Builds an ease that maps "how far down the drawing the scroll line is"
 * (0–1 of `viewHeight`) to "how far along `path` the pizza is" (0–1).
 */
const makeRouteEase = (path, viewHeight) => {
  const total = path.getTotalLength();
  const first = path.getPointAtLength(0).y;
  // Height reached so far (never going back up) plus a share of the distance
  // travelled: a measure that always grows along the path.
  const measure = [];
  let deepest = first;
  for (let i = 0; i <= ROUTE_SAMPLES; i += 1) {
    const length = (total * i) / ROUTE_SAMPLES;
    deepest = Math.max(deepest, path.getPointAtLength(length).y);
    measure.push(deepest - first + ROUTE_SLACK * length);
  }
  const drop = deepest - first;
  const last = measure[ROUTE_SAMPLES];

  return (progress) => {
    const depth = (progress * viewHeight - first) / drop;
    const target = Math.min(Math.max(depth, 0), 1) * last;
    let low = 0;
    let high = ROUTE_SAMPLES;
    while (high - low > 1) {
      const mid = (low + high) >> 1;
      if (measure[mid] <= target) low = mid;
      else high = mid;
    }
    const span = measure[high] - measure[low];
    const within = span > 0 ? (target - measure[low]) / span : 0;
    return (low + within) / ROUTE_SAMPLES;
  };
};

const SPOTS = [
  { name: "Jordaan", img: spot1, alt: "Woman biting into a pepperoni slice" },
  { name: "De Pijp", img: spot5, alt: "Lifting a slice from a fresh pizza" },
  { name: "Oost", img: spot3, alt: "Woman eating pizza in a camper van" },
  { name: "Noord", img: spot2, alt: "Woman enjoying a slice outdoors" },
  { name: "Zuid", img: spot4, alt: "Friends sharing pizza on the couch" },
];

const StartPage = () => {
  const root = useRef(null);

  useGsap(() => {
    const el = root.current;
    const booted = document.documentElement.dataset.booted === "true";

    /* ── Hero intro ─────────────────────────────────────────────────── */
    const intro = gsap.timeline({
      delay: booted ? 0.15 : 1.35,
      defaults: { ease: "back.out(1.6)" },
    });
    intro
      .from(".hero-title .split-char", {
        yPercent: -130,
        rotate: () => gsap.utils.random(-18, 18),
        opacity: 0,
        duration: 0.9,
        stagger: 0.05,
      })
      .from(
        ".hero-pizza",
        { scale: 0, rotate: -200, duration: 1.3, ease: "back.out(1.2)" },
        0.25,
      )
      .from(
        ".hero-wordmark span",
        { yPercent: 140, scaleY: 0.4, duration: 0.8, stagger: 0.05 },
        0.7,
      )
      .from(
        ".hero-badge",
        { scale: 0, rotate: 40, duration: 0.7, stagger: 0.15 },
        1.1,
      )
      .from(".hero-eyes", { scale: 0, duration: 0.5 }, 1.2)
      .from(
        ".hero-copy, .hero-eyebrow",
        { y: 30, opacity: 0, duration: 0.7, stagger: 0.1, ease: "power3.out" },
        1.2,
      );

    /* ── Hero while scrolling away ──────────────────────────────────── */
    const heroScrub = {
      trigger: ".hero",
      start: "top top",
      end: "bottom top",
      scrub: 0.7,
    };
    gsap.to(".hero-pizza-spin", {
      rotate: 160,
      ease: "none",
      scrollTrigger: heroScrub,
    });
    gsap.to(".hero-stage", {
      yPercent: 18,
      scale: 1.12,
      ease: "none",
      scrollTrigger: heroScrub,
    });
    gsap.to(".hero-title", {
      yPercent: -22,
      ease: "none",
      scrollTrigger: heroScrub,
    });
    gsap.to(".hero-badge--1", {
      y: -140,
      rotate: -30,
      ease: "none",
      scrollTrigger: heroScrub,
    });
    gsap.to(".hero-badge--2", {
      y: -220,
      rotate: 34,
      ease: "none",
      scrollTrigger: heroScrub,
    });

    // Badges drift gently with the pointer
    const moveX = gsap.quickTo(".hero-badges", "x", { duration: 0.8 });
    const moveY = gsap.quickTo(".hero-badges", "y", { duration: 0.8 });
    const onMove = (e) => {
      moveX((e.clientX / window.innerWidth - 0.5) * -34);
      moveY((e.clientY / window.innerHeight - 0.5) * -24);
    };
    window.addEventListener("pointermove", onMove, { passive: true });

    /* ── Photo trio fans out ────────────────────────────────────────── */
    gsap.from(".trio-card", {
      xPercent: (i) => [105, 0, -105][i],
      rotate: 0,
      y: 120,
      scale: 0.8,
      ease: "none",
      scrollTrigger: {
        trigger: ".trio",
        start: "top 95%",
        end: "top 35%",
        scrub: 0.8,
      },
    });

    /* ── Red section: the big pizza grows and turns ─────────────────── */
    gsap.fromTo(
      ".feel-pizza",
      { scale: 0.45, yPercent: 20 },
      {
        scale: 1,
        yPercent: 0,
        ease: "none",
        scrollTrigger: {
          trigger: ".feel-stage",
          start: "top bottom",
          end: "center center",
          scrub: 0.8,
        },
      },
    );
    gsap.to(".feel-pizza img", {
      rotate: 200,
      ease: "none",
      scrollTrigger: {
        trigger: ".feel",
        start: "top bottom",
        end: "bottom top",
        scrub: 0.8,
      },
    });
    gsap.from(".feel-facts li", {
      x: (i, target) => (target.closest(".feel-facts--right") ? 80 : -80),
      opacity: 0,
      duration: 0.7,
      stagger: 0.1,
      ease: "power3.out",
      scrollTrigger: { trigger: ".feel-facts", start: "top 85%" },
    });

    /* ── Full-bleed photo parallax ──────────────────────────────────── */
    gsap.fromTo(
      ".feast img",
      { yPercent: -12, scale: 1.15 },
      {
        yPercent: 12,
        scale: 1,
        ease: "none",
        scrollTrigger: { trigger: ".feast", scrub: true },
      },
    );

    /* ── Delivery route: pizza rolls along the dashed path ──────────── */
    const mm = gsap.matchMedia();
    mm.add("(min-width: 801px)", () => {
      // The scroll range is "the middle of the screen travels from the top
      // of the drawing to its bottom", so scroll progress is a height in the
      // drawing. `routeEase` turns that height into a distance along the
      // path, which keeps the pizza level with the middle of the screen
      // instead of racing ahead on the long sideways sweeps.
      const routeEase = makeRouteEase(
        el.querySelector(".route-line"),
        el.querySelector(".route-svg").viewBox.baseVal.height,
      );
      const routeScrub = {
        trigger: ".route-svg",
        start: "top 50%",
        end: "bottom 50%",
        scrub: 0.4,
      };
      gsap.to(".route-roller", {
        motionPath: { path: ".route-line", alignOrigin: [0.5, 0.5] },
        ease: routeEase,
        scrollTrigger: routeScrub,
      });
      gsap.to(".route-roller image", {
        rotate: 1500,
        svgOrigin: "0 0",
        ease: routeEase,
        scrollTrigger: routeScrub,
      });
      gsap.fromTo(
        ".route-reveal",
        { strokeDashoffset: 1 },
        { strokeDashoffset: 0, ease: routeEase, scrollTrigger: routeScrub },
      );
    });

    gsap.utils.toArray(".spot").forEach((spot, i) => {
      gsap.from(spot, {
        scale: 0.3,
        opacity: 0,
        rotate: i % 2 ? 20 : -20,
        duration: 0.9,
        ease: "back.out(1.8)",
        scrollTrigger: { trigger: spot, start: "top 88%" },
      });
    });

    revealAll(el);

    return () => window.removeEventListener("pointermove", onMove);
  }, root);

  return (
    <div className="page landing" ref={root}>
      {/* ── Hero ───────────────────────────────────────────────────── */}
      <section className="hero bg-cream">
        <SplitHeading
          as="h1"
          text="The Pizza"
          className="display hero-title"
          animate={false}
        />

        <div className="hero-stage">
          <div className="hero-pizza">
            <div className="hero-pizza-idle">
              <img
                className="hero-pizza-spin"
                src={pizzaHero}
                alt="Wood-fired margherita pizza with fresh basil"
                fetchPriority="high"
              />
            </div>
            <Eyes className="hero-eyes" />
          </div>
          <p className="hero-wordmark" aria-hidden="true">
            {[..."LA BELLA"].map((char, i) => (
              <span key={i}>{char}</span>
            ))}
          </p>
        </div>

        <div className="hero-badges" aria-hidden="true">
          <span className="sticker sticker--amber sticker--lg hero-badge hero-badge--1">
            Wood
            <br />
            fired
          </span>
          <span className="sticker sticker--amber sticker--lg hero-badge hero-badge--2">
            Bold
            <br />
            flavor
          </span>
        </div>

        <p className="hero-copy hero-copy--left">
          Your favorite food, just a tap away. Blistered in a roaring oven and
          at your door while the cheese still stretches.
        </p>
        <p className="hero-copy hero-copy--right">
          Slow-proofed dough, San Marzano tomatoes and fresh basil — crafted to
          satisfy your cravings, slice after slice.
        </p>
      </section>

      {/* ── Intro ──────────────────────────────────────────────────── */}
      <section className="intro bg-cream">
        <span className="sticker" data-pop="">
          Crowd fave
        </span>
        <SplitHeading text={"Hot cheesy\nfully loaded"} className="display" />
        <p className="intro-text" data-rise="">
          La Bella brings the neighbourhood pizzeria to your couch. Honest
          ingredients, a blazing oven and zero shortcuts — fully loaded, hot,
          and crafted fresh.
        </p>
        <div data-rise="0.1">
          <BlobLink to={LA_BELLA_MENU_PATH}>Order now</BlobLink>
        </div>

        <div className="trio">
          <div className="trio-mascot" data-pop="0.2">
            <SliceMascot className="float" />
          </div>
          <figure className="trio-card trio-card--1">
            <img src={trio1} alt="Cheese pull from a pepperoni pizza" />
          </figure>
          <figure className="trio-card trio-card--2">
            <img src={trio2} alt="Pizzas and wine on a restaurant table" />
          </figure>
          <figure className="trio-card trio-card--3">
            <img src={trio3} alt="Hand holding a slice of pizza" />
          </figure>
        </div>
        <Wave fill="var(--red)" />
      </section>

      {/* ── Experience (red) ───────────────────────────────────────── */}
      <section className="feel bg-red">
        <div className="feel-mascot feel-mascot--left" data-speed="0.5">
          <div data-pop="">
            <CupMascot className="float" />
          </div>
        </div>
        <div className="feel-mascot feel-mascot--right" data-speed="0.9">
          <div data-pop="0.15">
            <SliceMascot className="float float--slow" />
          </div>
        </div>

        <span className="sticker sticker--on-red" data-pop="">
          Experience
        </span>
        <SplitHeading
          text={"Food that\nfeels good"}
          className="display display--cream"
        />

        <div className="feel-stage">
          <div className="feel-pizza">
            <img src={pizzaPepperoni} alt="Pepperoni pizza seen from above" />
            <Eyes className="feel-eyes" />
            <span
              className="sticker sticker--amber sticker--lg feel-badge"
              data-pop="0.3"
            >
              Bold
              <br />
              flavour
            </span>
          </div>
          <ul className="feel-facts feel-facts--left">
            <li>48h slow dough</li>
            <li>Wood-fired oven</li>
            <li>Fresh ingredients</li>
          </ul>
          <ul className="feel-facts feel-facts--right">
            <li>100% real cheese</li>
            <li>Zero shortcuts</li>
            <li>True taste</li>
          </ul>
        </div>
      </section>

      {/* ── Full-bleed photo ───────────────────────────────────────── */}
      <section className="feast" aria-label="Friends sharing pizza">
        <img src={feast} alt="Friends sharing a pizza at a restaurant table" />
        <Wave fill="var(--red)" position="top" />
        <Wave fill="var(--cream)" />
      </section>

      {/* ── Ingredients ────────────────────────────────────────────── */}
      <section className="layers bg-cream">
        <span className="sticker" data-pop="">
          Pure quality
        </span>
        <div className="layers-stack">
          <SplitHeading
            text={"Every slice\npacked with\nsignature\nflavor"}
            className="display"
          />
          <img
            className="layers-item layers-item--basil"
            src={basil}
            alt=""
            data-speed="1.3"
            data-spin="24"
          />
          <img
            className="layers-item layers-item--tomato"
            src={tomato}
            alt=""
            data-speed="0.7"
            data-spin="-40"
          />
          <img
            className="layers-item layers-item--mushroom"
            src={mushroom}
            alt=""
            data-speed="1.8"
            data-spin="-18"
          />
          <img
            className="layers-item layers-item--cherry"
            src={cherry}
            alt=""
            data-speed="1.1"
            data-spin="30"
          />
        </div>
        <Wave fill="var(--yellow)" flip />
      </section>

      {/* ── Delivery route (yellow) ────────────────────────────────── */}
      <section className="route bg-yellow">
        <div className="route-head">
          <span className="sticker sticker--amber" data-pop="">
            Delivery
          </span>
          <SplitHeading
            text={"Hot pizza that\ntravels to you"}
            className="display display--white display--sm"
          />
          <p className="route-text" data-rise="">
            Freshly boxed and rushed across town. From our oven to any corner of
            Amsterdam, we make sure every slice lands hot, crisp and dangerously
            cheesy.
          </p>
        </div>

        <div className="route-map">
          <svg
            className="route-svg"
            viewBox="0 0 1440 2100"
            aria-hidden="true"
            focusable="false"
          >
            <defs>
              <mask
                id="route-mask"
                maskUnits="userSpaceOnUse"
                x="-100"
                y="-100"
                width="1640"
                height="2300"
              >
                <path
                  className="route-reveal"
                  d={ROUTE_PATH}
                  fill="none"
                  stroke="#fff"
                  strokeWidth="26"
                  pathLength="1"
                  strokeDasharray="1"
                />
              </mask>
            </defs>
            <path
              d={ROUTE_PATH}
              fill="none"
              stroke="rgba(242,169,0,0.35)"
              strokeWidth="10"
              strokeLinecap="round"
              strokeDasharray="42 30"
            />
            <path
              className="route-line"
              d={ROUTE_PATH}
              fill="none"
              stroke="var(--amber)"
              strokeWidth="10"
              strokeLinecap="round"
              strokeDasharray="42 30"
              mask="url(#route-mask)"
            />
            <g className="route-roller">
              <image
                href={pizzaPepperoni}
                x="-85"
                y="-85"
                width="170"
                height="170"
              />
            </g>
          </svg>

          {SPOTS.map((spot, i) => (
            <figure className={`spot spot--${i + 1}`} key={spot.name}>
              <figcaption className="sticker spot-name">{spot.name}</figcaption>
              <img src={spot.img} alt={spot.alt} loading="lazy" />
            </figure>
          ))}
        </div>
        <Wave fill="var(--cream)" />
      </section>
    </div>
  );
};

export default StartPage;
