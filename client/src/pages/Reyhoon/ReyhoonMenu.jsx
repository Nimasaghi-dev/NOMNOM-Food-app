import React, { useEffect, useRef, useState } from "react";
import { useLocation, useOutletContext } from "react-router-dom";
import { revealAll, useGsap } from "../../animation/motion";
import { foodImage } from "../../util/foodImage";
import { COURSES } from "./content";

const ALL = "all";

const ReyhoonMenu = () => {
  const { items, isLoading, error, addedId, onAdd } = useOutletContext();
  const { hash } = useLocation();
  const root = useRef(null);
  const [course, setCourse] = useState(ALL);

  // Arriving with a #course link (from the home page) opens that course
  useEffect(() => {
    const id = hash.slice(1);
    if (COURSES.some((entry) => entry.id === id)) setCourse(id);
  }, [hash]);

  useGsap(() => revealAll(root.current), root, [items.length, course]);

  const courses = COURSES.map((entry) => ({
    ...entry,
    dishes: items.filter((item) => item.category === entry.id),
  })).filter(
    (entry) =>
      entry.dishes.length > 0 && (course === ALL || course === entry.id),
  );

  let content;
  if (error) {
    content = (
      <p className="rh-status" role="alert">
        We could not load the menu right now. Please try again in a moment.
      </p>
    );
  } else if (isLoading || !items.length) {
    content = <p className="rh-status">Laying the sofreh…</p>;
  } else {
    content = courses.map((entry) => (
      <section className="rh-course" id={entry.id} key={entry.id}>
        <div className="rh-course-head">
          <p className="rh-eyebrow">{entry.label}</p>
          <h2 className="rh-h2">{entry.title}</h2>
          <p className="rh-italic">{entry.note}</p>
        </div>

        <ul className="rh-dishes">
          {entry.dishes.map((item, i) => {
            const isAdded = addedId === item._id;
            return (
              <li className="rh-dish" key={item._id} data-rise={(i % 4) * 0.06}>
                <span className="rh-dish-ring">
                  <img
                    src={foodImage(item.imgId)}
                    alt={item.food_name}
                    loading="lazy"
                  />
                  {item.tags?.includes("SIG") && (
                    <span className="rh-dish-sig">House favourite</span>
                  )}
                </span>
                <h3>
                  {item.food_name}
                  {item.tags?.includes("V") && (
                    <abbr className="rh-veg" title="Vegetarian">
                      V
                    </abbr>
                  )}
                </h3>
                <p>{item.description}</p>
                <div className="rh-dish-foot">
                  <span className="rh-price">€{item.price.toFixed(2)}</span>
                  <button
                    type="button"
                    className={`rh-btn rh-add ${isAdded ? "is-added" : ""}`}
                    onClick={() => onAdd(item)}
                    disabled={isAdded}
                    aria-label={
                      isAdded
                        ? `${item.food_name} added to your order`
                        : `Add ${item.food_name} to your order`
                    }
                  >
                    {isAdded ? "Added ✓" : "Add +"}
                  </button>
                </div>
              </li>
            );
          })}
        </ul>
      </section>
    ));
  }

  return (
    <div ref={root}>
      <section className="rh-menu-top">
        <p className="rh-eyebrow">Delivered · Collected</p>
        <h1 className="rh-h1">
          the <em>menu</em>
        </h1>
        <p>
          Iranian dishes and drinks only, cooked the long way. Choose a course,
          add what you fancy, and we will bring the sofreh to you.
        </p>
      </section>

      <div className="rh-menu-bar">
        <div className="rh-chips" role="group" aria-label="Menu courses">
          {[{ id: ALL, title: "all" }, ...COURSES].map((entry) => (
            <button
              type="button"
              key={entry.id}
              className={`rh-chip ${course === entry.id ? "is-active" : ""}`}
              aria-pressed={course === entry.id}
              onClick={() => setCourse(entry.id)}
            >
              {entry.title}
            </button>
          ))}
        </div>
      </div>

      <div className="rh-menu-body">{content}</div>
    </div>
  );
};

export default ReyhoonMenu;
