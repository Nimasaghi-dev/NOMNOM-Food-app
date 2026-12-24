import React, { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import useFetch from "../hooks/useFetch";
import LoadingSpinner from "./LoadingSpinner";
import { gsap, ScrollTrigger, useGsap } from "../animation/motion";
import { restaurantMenuPath, restaurantPath } from "../util/routes";
import pizzaPhoto from "../img/brand/restaurant.webp";
import zafraanPhoto from "../img/zafraan/card.webp";
import reyhoonPhoto from "../img/reyhoon/card.webp";

const PHOTOS = { zafraan: zafraanPhoto, reyhoon: reyhoonPhoto };

function AvailableRestaurants() {
  const [restaurants, setRestaurants] = useState([]);
  // Cuisine picked in the filter chips ("all" shows every restaurant)
  const [cuisine, setCuisine] = useState("all");
  const root = useRef(null);

  const onSuccess = (data) => {
    setRestaurants(data.result);
  };

  const { isLoading, error, performFetch } = useFetch(
    "/restaurants",
    onSuccess,
  );

  // Fetch restaurants once when the component first renders
  useEffect(() => {
    performFetch();
  }, []);

  const ready = !isLoading && !error;
  const cuisines = [...new Set(restaurants.map((r) => r.cuisine))].filter(
    Boolean,
  );
  const shown = restaurants.filter(
    (r) => cuisine === "all" || r.cuisine === cuisine,
  );

  useGsap(
    () => {
      if (!ready) return;
      gsap.from(".nn-rest", {
        y: 50,
        opacity: 0,
        duration: 0.9,
        ease: "power3.out",
        stagger: 0.12,
        scrollTrigger: { trigger: root.current, start: "top 75%" },
      });
      ScrollTrigger.refresh();
    },
    root,
    [ready, shown.length, cuisine],
  );

  let content;
  if (isLoading) {
    content = <LoadingSpinner />;
  } else if (error) {
    content = (
      <p className="nn-empty">
        Could not load restaurants. Please try again later.
      </p>
    );
  } else {
    content = (
      <ul className="nn-rests">
        {shown.map((restaurant, index) => (
          <li key={restaurant._id} className="nn-rest">
            <Link
              className="nn-rest-photo"
              to={restaurantPath(restaurant.slug)}
              aria-label={`Visit ${restaurant.name}`}
            >
              <img
                src={PHOTOS[restaurant.slug] || pizzaPhoto}
                alt=""
                loading="lazy"
              />
              <span className="nn-rest-num" aria-hidden="true">
                0{index + 1}
              </span>
              <span className="nn-rest-name" aria-hidden="true">
                {restaurant.name}
              </span>
            </Link>
            <p className="nn-eyebrow">{restaurant.cuisine} cuisine</p>
            <h3>{restaurant.tagline || restaurant.name}</h3>
            <div className="nn-rest-meta">
              {/* Clicking the address opens it in Google Maps */}
              <a
                href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(restaurant.address)}`}
                target="_blank"
                rel="noopener noreferrer"
              >
                {restaurant.address}
              </a>
              <a href={`tel:${restaurant.phone}`}>{restaurant.phone}</a>
            </div>
            <div className="nn-rest-actions">
              <Link
                className="nn-btn nn-btn--solid"
                to={restaurantPath(restaurant.slug)}
              >
                Visit restaurant
              </Link>
              <Link className="nn-btn" to={restaurantMenuPath(restaurant.slug)}>
                See the menu
              </Link>
            </div>
          </li>
        ))}

        {cuisine === "all" && (
          <li className="nn-rest nn-rest--soon">
            <span className="nn-rest-photo" aria-hidden="true">
              soon…
            </span>
            <p className="nn-eyebrow">Coming soon</p>
            <h3>More kitchens on their way</h3>
          </li>
        )}
      </ul>
    );
  }

  return (
    <section
      className="nn-section nn-kitchens nn-wave"
      id="restaurants"
      ref={root}
    >
      <span className="nn-kitchens-ghost" aria-hidden="true">
        Kitchens
      </span>

      <div className="nn-head">
        <p className="nn-eyebrow">Who is cooking tonight?</p>
        <h2 className="nn-h2">
          Pick your
          <br />
          kitchen.
        </h2>
      </div>

      <p className="nn-roundel" aria-hidden="true">
        <strong>Come hungry!</strong>
        <span>Leave happy.</span>
      </p>

      {ready && cuisines.length > 1 && (
        <div className="nn-chips" role="group" aria-label="Filter by cuisine">
          {["all", ...cuisines].map((name) => (
            <button
              key={name}
              type="button"
              className={`nn-chip ${cuisine === name ? "is-active" : ""}`}
              aria-pressed={cuisine === name}
              onClick={() => setCuisine(name)}
            >
              {name}
            </button>
          ))}
        </div>
      )}

      {content}
    </section>
  );
}

export default AvailableRestaurants;
