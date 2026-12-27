import React, { useEffect, useRef, useState } from "react";
import PropTypes from "prop-types";
import { Link, useOutletContext } from "react-router-dom";
import {
  gsap,
  revealAll,
  ScrollTrigger,
  useGsap,
} from "../../animation/motion";
import { foodImage } from "../../util/foodImage";
import DishButton from "./DishButton";
import {
  COURSES,
  courseTitle,
  KITCHEN_NOTES,
  PLATES,
  RIBBON,
  STATS,
  ZAFRAAN_PATH,
} from "./content";

import heroPhoto from "../../img/zafraan/hero.webp";
import storyPhoto from "../../img/zafraan/story.webp";
import feastPhoto from "../../img/zafraan/feast.webp";
import roomPhoto1 from "../../img/zafraan/room-1.webp";
import roomPhoto2 from "../../img/zafraan/room-2.webp";
import roomPhoto3 from "../../img/zafraan/room-3.webp";

const MENU_PATH = `${ZAFRAAN_PATH}/menu`;

/** Small gold label with a rule in front, used above every heading. */
const Eyebrow = ({ children, centered = false }) => (
  <p className={`zf-eyebrow zf-eyebrow--rule ${centered ? "is-centered" : ""}`}>
    {children}
  </p>
);

Eyebrow.propTypes = {
  children: PropTypes.node.isRequired,
  centered: PropTypes.bool,
};

const ZafraanHome = () => {
  const { items, addedId, onAdd } = useOutletContext();
  const root = useRef(null);
  const [note, setNote] = useState(0);

  // The dishes the kitchen is known for, straight from the menu data
  const signatures = items
    .filter((item) => item.tags?.includes("SIG"))
    .slice(0, 6);

  // Rotate the notes from the kitchen
  useEffect(() => {
    const timer = setInterval(
      () => setNote((current) => (current + 1) % KITCHEN_NOTES.length),
      5200,
    );
    return () => clearInterval(timer);
  }, []);

  useGsap(() => {
    const booted = document.documentElement.dataset.booted === "true";

    gsap
      .timeline({ delay: booted ? 0.1 : 1.4 })
      .from(".zf-hero-img", { scale: 1.2, duration: 2.6, ease: "power2.out" })
      .from(
        ".zf-hero-title span",
        {
          yPercent: 115,
          duration: 1.2,
          ease: "power4.out",
          stagger: 0.07,
        },
        0.2,
      )
      .from(
        "[data-hero]",
        { y: 28, opacity: 0, duration: 0.9, ease: "power3.out", stagger: 0.12 },
        0.8,
      );

    gsap.to(".zf-hero-img", {
      yPercent: 14,
      ease: "none",
      scrollTrigger: {
        trigger: ".zf-hero",
        start: "top top",
        end: "bottom top",
        scrub: true,
      },
    });

    // The row of plates drifts to the left as the page scrolls past. It waits
    // on the first plate until the whole row is on screen, and reaches the
    // last plate before the row slides under the header.
    const platesSection = root.current.querySelector(".zf-plates");
    const platesTrack = platesSection.querySelector(".zf-plates-track");

    // How far the row must travel for its last plate to come fully into view
    const platesTravel = () =>
      Math.max(0, platesTrack.scrollWidth - platesSection.clientWidth);
    const headerHeight = () => {
      const header = document.querySelector(".zf-header");
      return header ? header.offsetHeight : 0;
    };
    // True when the row fits between the header and the bottom of the screen
    // with some scrolling to spare; otherwise it drifts for its whole pass.
    const platesFit = () =>
      window.innerHeight - headerHeight() - platesTrack.offsetHeight > 80;

    gsap.fromTo(
      platesTrack,
      { x: 0 },
      {
        x: () => -platesTravel(),
        ease: "none",
        scrollTrigger: {
          trigger: platesTrack,
          start: () => (platesFit() ? "bottom bottom" : "top bottom"),
          end: () => (platesFit() ? `top ${headerHeight()}px` : "bottom top"),
          scrub: 0.8,
          invalidateOnRefresh: true,
        },
      },
    );
    gsap.utils.toArray(".zf-plate img").forEach((plate, i) => {
      gsap.fromTo(
        plate,
        { rotate: i % 2 ? 30 : -30 },
        {
          rotate: i % 2 ? -30 : 30,
          ease: "none",
          scrollTrigger: {
            trigger: ".zf-plates",
            start: "top bottom",
            end: "bottom top",
            scrub: 1,
          },
        },
      );
    });

    gsap.fromTo(
      ".zf-feast-img",
      { yPercent: -12 },
      {
        yPercent: 12,
        ease: "none",
        scrollTrigger: {
          trigger: ".zf-feast",
          start: "top bottom",
          end: "bottom top",
          scrub: true,
        },
      },
    );

    // Numbers count up the first time they scroll into view
    gsap.utils.toArray(".zf-stat-num").forEach((el) => {
      const counter = { value: 0 };
      gsap.to(counter, {
        value: Number(el.dataset.value),
        duration: 1.8,
        ease: "power2.out",
        onUpdate: () => {
          el.textContent = Math.round(counter.value);
        },
        scrollTrigger: { trigger: el, start: "top 92%", once: true },
      });
    });

    gsap.from(".zf-course", {
      y: 40,
      opacity: 0,
      duration: 0.9,
      ease: "power3.out",
      stagger: 0.08,
      scrollTrigger: { trigger: ".zf-courses", start: "top 82%", once: true },
    });

    revealAll(root.current);
  }, root);

  // Signature cards arrive with the menu data, so they animate separately
  useGsap(
    () => {
      if (!signatures.length) return;
      gsap.from(".zf-sig-card", {
        y: 60,
        opacity: 0,
        duration: 1,
        ease: "power3.out",
        stagger: 0.1,
        scrollTrigger: {
          trigger: ".zf-sig-grid",
          start: "top 85%",
          once: true,
        },
      });
      ScrollTrigger.refresh();
    },
    root,
    [signatures.length],
  );

  return (
    <div ref={root}>
      {/* ── Hero ─────────────────────────────────────────────── */}
      <section className="zf-hero">
        <div className="zf-hero-media">
          <img
            className="zf-hero-img"
            src={heroPhoto}
            alt="Candle-lit dining room with dark wood and warm lamps"
          />
        </div>
        <div className="zf-hero-inner">
          <p className="zf-eyebrow zf-eyebrow--rule is-centered" data-hero="">
            A modern Indian kitchen
          </p>
          <h1 className="zf-hero-title" aria-label="Zafraan">
            {[..."Zafraan"].map((char, i) => (
              <span key={i} aria-hidden="true">
                {char}
              </span>
            ))}
          </h1>
          <p className="zf-hero-text" data-hero="">
            Clay-oven grills, slow-simmered curries and saffron-scented biryani,
            cooked with patience and brought to your door.
          </p>
          <div className="zf-hero-actions" data-hero="">
            <Link className="zf-btn zf-btn--ghost zf-btn--lg" to={MENU_PATH}>
              View menu
            </Link>
            <Link
              className="zf-btn zf-btn--gold zf-btn--lg"
              to={`${MENU_PATH}#curries`}
            >
              Order tonight <span aria-hidden="true">→</span>
            </Link>
          </div>
        </div>
        <p className="zf-hero-scroll" data-hero="">
          Begin the evening
        </p>
      </section>

      {/* ── Story ────────────────────────────────────────────── */}
      <section className="zf-section zf-story">
        <div className="zf-story-photo" data-rise="">
          <img src={storyPhoto} alt="Tables set for dinner at Zafraan" />
        </div>
        <div className="zf-story-copy">
          <div data-rise="">
            <Eyebrow>What is Zafraan?</Eyebrow>
            <h2 className="zf-heading">
              The word for <em>saffron.</em>
            </h2>
          </div>
          <p className="zf-lead" data-rise="0.05">
            Saffron cannot be hurried. Each thread is picked by hand at dawn,
            and a single gram holds the work of a hundred and fifty flowers. We
            cook the same way.
          </p>
          <p className="zf-lead" data-rise="0.1">
            Spices are ground each morning, marinades rest for two days and the
            clay oven is never allowed to go cold. Nothing on this menu is fast,
            and all of it is worth the wait.
          </p>
          <blockquote className="zf-quote" data-rise="0.15">
            <p>
              Good food is a matter of time: the time you give it, and the time
              you spend around it.
            </p>
            <cite>— The Zafraan kitchen</cite>
          </blockquote>
        </div>
      </section>

      {/* ── Plates ───────────────────────────────────────────── */}
      <section className="zf-plates">
        <div className="zf-section zf-plates-head" data-rise="">
          <Eyebrow centered>The masterpieces</Eyebrow>
          <h2 className="zf-heading zf-heading--center">
            Plates worth <em>slowing down for.</em>
          </h2>
        </div>
        <ul className="zf-plates-track">
          {PLATES.map((plate) => (
            <li className="zf-plate" key={plate.name}>
              <img src={plate.src} alt={plate.name} />
              <p>{plate.name}</p>
            </li>
          ))}
        </ul>
        <div className="zf-center" data-rise="">
          <Link className="zf-btn zf-btn--ghost zf-btn--lg" to={MENU_PATH}>
            See the full menu <span aria-hidden="true">→</span>
          </Link>
        </div>
      </section>

      {/* ── Gold ribbon ──────────────────────────────────────── */}
      <div className="zf-ribbon" aria-hidden="true">
        <div className="zf-ribbon-track">
          {[...RIBBON, ...RIBBON, ...RIBBON].map((word, i) => (
            <span key={i}>
              {word}
              <i>✦</i>
            </span>
          ))}
        </div>
      </div>

      {/* ── Courses ──────────────────────────────────────────── */}
      <section className="zf-section">
        <div data-rise="">
          <Eyebrow>The cuisine</Eyebrow>
          <h2 className="zf-heading">
            Explore the menu, <em>course by course.</em>
          </h2>
          <p className="zf-lead zf-lead--narrow">
            From smoky tandoor grills to slow curries, biryani and fresh bread,
            every course tells its own part of the story.
          </p>
        </div>
        <ul className="zf-courses">
          {COURSES.map((course) => (
            <li className="zf-course" key={course.id}>
              <Link to={`${MENU_PATH}#${course.id}`}>
                <span className="zf-course-photo">
                  <img src={foodImage(course.imgId)} alt="" />
                </span>
                <span className="zf-course-title">{course.title}</span>
                <span className="zf-course-text">{course.blurb}</span>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      {/* ── Feast band ───────────────────────────────────────── */}
      <section className="zf-feast">
        <img className="zf-feast-img" src={feastPhoto} alt="" />
        <div className="zf-feast-inner" data-rise="">
          <Eyebrow centered>From our kitchen</Eyebrow>
          <h2 className="zf-heading zf-heading--center">
            A table worth <em>gathering around.</em>
          </h2>
          <p className="zf-lead">
            Grills, curries, biryani and bread still warm from the oven, packed
            with care and delivered across Amsterdam.
          </p>
        </div>
      </section>

      {/* ── Signatures ───────────────────────────────────────── */}
      <section className="zf-section">
        <div className="zf-split-head" data-rise="">
          <div>
            <Eyebrow>The signatures</Eyebrow>
            <h2 className="zf-heading">
              Dishes with <em>a story to tell.</em>
            </h2>
          </div>
          <p className="zf-lead zf-lead--narrow">
            The plates our guests come back for. Add one straight to your order.
          </p>
        </div>

        <ul className="zf-sig-grid">
          {signatures.map((item) => (
            <li className="zf-sig-card" key={item._id}>
              <img src={foodImage(item.imgId)} alt="" />
              <span className="zf-chip">{courseTitle(item.category)}</span>
              <div className="zf-sig-body">
                <h3>{item.food_name}</h3>
                <p>{item.description}</p>
                <div className="zf-sig-foot">
                  <span className="zf-price">€{item.price.toFixed(2)}</span>
                  <DishButton
                    item={item}
                    isAdded={addedId === item._id}
                    onAdd={onAdd}
                  />
                </div>
              </div>
            </li>
          ))}
        </ul>

        <div className="zf-center" data-rise="">
          <Link className="zf-btn zf-btn--gold zf-btn--lg" to={MENU_PATH}>
            Explore the full menu <span aria-hidden="true">→</span>
          </Link>
        </div>
      </section>

      {/* ── Numbers ──────────────────────────────────────────── */}
      <section className="zf-section zf-stats-wrap">
        <div data-rise="">
          <Eyebrow centered>The craft in numbers</Eyebrow>
          <h2 className="zf-heading zf-heading--center">
            Patience, <em>measured.</em>
          </h2>
        </div>
        <ul className="zf-stats">
          {STATS.map((stat) => (
            <li key={stat.label} data-rise="">
              <p className="zf-stat-value">
                <span className="zf-stat-num" data-value={stat.value}>
                  {stat.value}
                </span>
                {stat.suffix}
              </p>
              <p className="zf-stat-label">{stat.label}</p>
            </li>
          ))}
        </ul>
      </section>

      {/* ── The room ─────────────────────────────────────────── */}
      <section className="zf-section zf-room">
        <div className="zf-room-copy">
          <div data-rise="">
            <Eyebrow>The room</Eyebrow>
            <h2 className="zf-heading">
              Low light, <em>long evenings.</em>
            </h2>
          </div>
          <p className="zf-lead" data-rise="0.05">
            Dark wood, brass lamps and the glow of the oven at the back of the
            room. Zafraan was built for evenings that run late.
          </p>
          <p className="zf-lead" data-rise="0.1">
            Can&apos;t make it in? The same kitchen cooks every order that
            leaves our door.
          </p>
          <div data-rise="0.15">
            <Link className="zf-btn zf-btn--gold zf-btn--lg" to={MENU_PATH}>
              Order for tonight <span aria-hidden="true">→</span>
            </Link>
          </div>
        </div>
        <div className="zf-room-grid">
          <figure className="zf-room-tall" data-rise="">
            <img src={roomPhoto1} alt="A table laid for dinner" />
            <figcaption>The dining room</figcaption>
          </figure>
          <figure data-rise="0.1">
            <img src={roomPhoto2} alt="A stirred cocktail on the bar" />
            <figcaption>Signature serves</figcaption>
          </figure>
          <figure data-rise="0.2">
            <img src={roomPhoto3} alt="A rose and hibiscus sour" />
            <figcaption>The bar</figcaption>
          </figure>
        </div>
      </section>

      {/* ── Notes from the kitchen ───────────────────────────── */}
      <section className="zf-notes" aria-label="Notes from the kitchen">
        <div className="zf-notes-inner" data-rise="">
          <Eyebrow centered>Notes from the kitchen</Eyebrow>
          <div className="zf-notes-stage" aria-live="polite">
            {KITCHEN_NOTES.map((item, i) => (
              <blockquote
                key={item.by}
                className={`zf-note ${i === note ? "is-active" : ""}`}
                aria-hidden={i !== note}
              >
                <p>{item.text}</p>
                <cite>{item.by}</cite>
              </blockquote>
            ))}
          </div>
          <div className="zf-dots">
            {KITCHEN_NOTES.map((item, i) => (
              <button
                key={item.by}
                type="button"
                className={i === note ? "is-active" : ""}
                onClick={() => setNote(i)}
                aria-label={`Show note ${i + 1}`}
              />
            ))}
          </div>
        </div>
      </section>
    </div>
  );
};

export default ZafraanHome;
