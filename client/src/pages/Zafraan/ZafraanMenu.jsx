import React, { useEffect, useRef, useState } from "react";
import { Link, useLocation, useOutletContext } from "react-router-dom";
import { getLenis, gsap, ScrollTrigger, useGsap } from "../../animation/motion";
import { foodImage } from "../../util/foodImage";
import DishButton from "./DishButton";
import { COURSES, TAGS, ZAFRAAN_PATH } from "./content";

import heroPhoto from "../../img/zafraan/menu-hero.webp";

// Space taken by the fixed header and the sticky course bar
const SCROLL_OFFSET = -150;

const scrollToCourse = (id) => {
  const section = document.getElementById(id);
  if (!section) return;
  const lenis = getLenis();
  if (lenis) {
    lenis.scrollTo(section, { offset: SCROLL_OFFSET });
  } else {
    const top =
      section.getBoundingClientRect().top + window.scrollY + SCROLL_OFFSET;
    window.scrollTo({ top, behavior: "smooth" });
  }
};

const ZafraanMenu = () => {
  const { items, isLoading, error, addedId, onAdd } = useOutletContext();
  const { hash } = useLocation();
  const root = useRef(null);
  const [activeCourse, setActiveCourse] = useState(COURSES[0].id);

  const courses = COURSES.map((course) => ({
    ...course,
    dishes: items.filter((item) => item.category === course.id),
  })).filter((course) => course.dishes.length > 0);

  // Arriving with a #course link (from the home page) jumps to that course
  useEffect(() => {
    if (!items.length || !hash) return undefined;
    const timer = setTimeout(() => scrollToCourse(hash.slice(1)), 500);
    return () => clearTimeout(timer);
  }, [items.length, hash]);

  // Highlight the course that is currently on screen in the sticky bar
  useEffect(() => {
    if (!items.length || typeof IntersectionObserver === "undefined") {
      return undefined;
    }
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) setActiveCourse(entry.target.id);
        });
      },
      { rootMargin: "-35% 0px -60% 0px" },
    );
    document
      .querySelectorAll(".zf-menu-section")
      .forEach((section) => observer.observe(section));
    return () => observer.disconnect();
  }, [items.length]);

  useGsap(() => {
    const booted = document.documentElement.dataset.booted === "true";
    gsap
      .timeline({ delay: booted ? 0.1 : 1.4 })
      .from(".zf-menu-hero-img", {
        scale: 1.18,
        duration: 2.4,
        ease: "power2.out",
      })
      .from(
        "[data-hero]",
        { y: 30, opacity: 0, duration: 0.9, ease: "power3.out", stagger: 0.1 },
        0.3,
      );

    gsap.to(".zf-menu-hero-img", {
      yPercent: 16,
      ease: "none",
      scrollTrigger: {
        trigger: ".zf-menu-hero",
        start: "top top",
        end: "bottom top",
        scrub: true,
      },
    });
  }, root);

  // Dishes rise in course by course once the menu has loaded
  useGsap(
    () => {
      if (!items.length) return;
      gsap.utils.toArray(".zf-menu-section").forEach((section) => {
        gsap.from(section.querySelector(".zf-menu-head"), {
          y: 40,
          opacity: 0,
          duration: 0.9,
          ease: "power3.out",
          scrollTrigger: { trigger: section, start: "top 85%", once: true },
        });
        gsap.from(section.querySelectorAll(".zf-row"), {
          y: 30,
          opacity: 0,
          duration: 0.7,
          ease: "power3.out",
          stagger: 0.05,
          scrollTrigger: { trigger: section, start: "top 75%", once: true },
        });
      });
      ScrollTrigger.refresh();
    },
    root,
    [items.length],
  );

  let content;
  if (error) {
    content = (
      <p className="zf-status" role="alert">
        We could not load the menu right now. Please try again in a moment.
      </p>
    );
  } else if (isLoading || !items.length) {
    content = <p className="zf-status">Setting the table…</p>;
  } else {
    content = courses.map((course) => (
      <section className="zf-menu-section" id={course.id} key={course.id}>
        <div className="zf-menu-head">
          <span className="zf-menu-thumb">
            <img src={foodImage(course.imgId)} alt="" />
          </span>
          <h2>{course.title}</h2>
          <span className="zf-menu-rule" aria-hidden="true" />
          <span className="zf-menu-note">{course.note}</span>
        </div>

        <ul className="zf-rows">
          {course.dishes.map((item) => (
            <li className="zf-row" key={item._id}>
              <div className="zf-row-main">
                <h3>
                  {item.food_name}
                  {item.tags
                    ?.filter((tag) => TAGS[tag])
                    .map((tag) => (
                      <abbr key={tag} className="zf-tag" title={TAGS[tag]}>
                        {tag}
                      </abbr>
                    ))}
                </h3>
                <p>{item.description}</p>
              </div>
              <span className="zf-price">€{item.price.toFixed(2)}</span>
              <DishButton
                item={item}
                isAdded={addedId === item._id}
                onAdd={onAdd}
                compact
              />
            </li>
          ))}
        </ul>
      </section>
    ));
  }

  return (
    <div ref={root}>
      <section className="zf-menu-hero">
        <div className="zf-hero-media">
          <img
            className="zf-menu-hero-img"
            src={heroPhoto}
            alt="Whole and ground spices on a dark slate"
          />
        </div>
        <div className="zf-menu-hero-inner">
          <p className="zf-crumbs" data-hero="">
            <Link to={ZAFRAAN_PATH}>Zafraan</Link>
            <span aria-hidden="true">/</span>
            The menu
          </p>
          <p className="zf-eyebrow zf-eyebrow--rule" data-hero="">
            Delivered · Collected
          </p>
          <h1 className="zf-menu-title" data-hero="">
            The Menu
          </h1>
          <p className="zf-hero-text zf-hero-text--left" data-hero="">
            Every dish a story of origin, spice and craft. Choose your courses
            and we will bring the evening to you.
          </p>
        </div>
      </section>

      <nav className="zf-coursebar" aria-label="Menu courses">
        <ul>
          {courses.map((course) => (
            <li key={course.id}>
              <button
                type="button"
                className={activeCourse === course.id ? "is-active" : ""}
                onClick={() => scrollToCourse(course.id)}
              >
                {course.title}
              </button>
            </li>
          ))}
        </ul>
      </nav>

      <div className="zf-section zf-menu-body">
        <p className="zf-legend">
          {Object.entries(TAGS).map(([tag, label]) => (
            <span key={tag}>
              <abbr className="zf-tag" title={label}>
                {tag}
              </abbr>
              {label}
            </span>
          ))}
        </p>
        {content}
      </div>
    </div>
  );
};

export default ZafraanMenu;
