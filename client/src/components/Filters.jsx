import React, { useRef } from "react";
import { NavLink, Outlet, useParams } from "react-router-dom";
import { SplitHeading } from "./Brand";
import { gsap, useGsap } from "../animation/motion";
import { LA_BELLA_MENU_PATH } from "../util/routes";

const FILTERS = ["All", "Starters", "Pizzas", "Desserts", "Drinks"];

// Section headline changes with the active category
const HEADINGS = {
  all: { label: "The goods", title: "Everything\non the menu" },
  starters: { label: "Warm up", title: "Small bites\nbig flavor" },
  pizzas: { label: "The best", title: "Our finest\npizza picks" },
  desserts: { label: "Treat yourself", title: "Sweet\nendings" },
  drinks: { label: "Wash it down", title: "Sips &\ncoolers" },
};

const Filters = () => {
  const { filter } = useParams();
  const heading = HEADINGS[filter] || HEADINGS.all;
  const head = useRef(null);

  // Replay the headline animation whenever the category changes
  useGsap(
    () => {
      gsap.from(".menu-title .split-char", {
        yPercent: 110,
        rotate: () => gsap.utils.random(-14, 14),
        opacity: 0,
        duration: 0.7,
        ease: "back.out(1.7)",
        stagger: 0.025,
        scrollTrigger: { trigger: head.current, start: "top 90%" },
      });
      gsap.from(".menu-label", {
        scale: 0,
        rotate: -25,
        duration: 0.7,
        ease: "back.out(2.2)",
        scrollTrigger: { trigger: head.current, start: "top 90%" },
      });
    },
    head,
    [filter],
  );

  return (
    <>
      <div className="menu-head" ref={head}>
        <span className="sticker sticker--amber menu-label">
          {heading.label}
        </span>
        <SplitHeading
          text={heading.title}
          className="display display--sm menu-title"
          animate={false}
          key={heading.title}
        />
      </div>

      <ul className="filters-list">
        {FILTERS.map((name) => (
          <li key={name} className="filters-item">
            <NavLink
              to={
                name === "All"
                  ? LA_BELLA_MENU_PATH
                  : `${LA_BELLA_MENU_PATH}/${name.toLowerCase()}`
              }
              end={name === "All"}
              preventScrollReset
              className={({ isActive }) =>
                isActive ? "filter-button active" : "filter-button"
              }
            >
              {name}
            </NavLink>
          </li>
        ))}
      </ul>
      <Outlet />
    </>
  );
};

export default Filters;
