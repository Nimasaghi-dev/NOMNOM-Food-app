import React, { useEffect, useRef, useState } from "react";
import useFetch from "../hooks/useFetch";
import { BlobLink } from "./Brand";
import LoadingSpinner from "./LoadingSpinner";
import { gsap, ScrollTrigger, useGsap } from "../animation/motion";
import restaurantPhoto from "../img/brand/restaurant.webp";
import soonPhoto from "../img/brand/table.webp";

function AvailableRestaurants() {
  const [restaurants, setRestaurants] = useState([]);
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

  useGsap(
    () => {
      if (!ready) return;
      gsap.from(".restaurant-card", {
        y: 100,
        opacity: 0,
        rotate: (i) => (i % 2 ? 4 : -4),
        duration: 0.9,
        ease: "back.out(1.4)",
        stagger: 0.15,
        scrollTrigger: { trigger: root.current, start: "top 80%" },
      });
      ScrollTrigger.refresh();
    },
    root,
    [ready, restaurants.length],
  );

  let content;
  if (isLoading) {
    content = <LoadingSpinner />;
  } else if (error) {
    content = (
      <p className="restaurants-error">
        Could not load restaurants. Please try again later.
      </p>
    );
  } else {
    content = (
      <ul className="restaurants-list">
        {restaurants.map((restaurant) => (
          <li key={restaurant._id} className="restaurant-card">
            <div className="restaurant-card-photo">
              <img src={restaurantPhoto} alt={restaurant.name} />
              <span className="sticker restaurant-card-tag">
                {restaurant.cuisine} cuisine
              </span>
            </div>
            <div className="restaurant-card-body">
              <h3 className="restaurant-card-title">{restaurant.name}</h3>
              {/* Clicking the address opens it in Google Maps */}
              <a
                href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(restaurant.address)}`}
                target="_blank"
                rel="noopener noreferrer"
                className="restaurant-card-link"
              >
                {restaurant.address}
              </a>
              <a
                href={`tel:${restaurant.phone}`}
                className="restaurant-card-link"
              >
                {restaurant.phone}
              </a>
              <BlobLink to="/menu">Check the menu</BlobLink>
            </div>
          </li>
        ))}

        <li className="restaurant-card restaurant-card--soon">
          <div className="restaurant-card-photo">
            <img src={soonPhoto} alt="" />
          </div>
          <div className="restaurant-card-body">
            <h3 className="restaurant-card-title">Coming soon</h3>
            <p>More kitchens are firing up their ovens. Stay hungry.</p>
          </div>
        </li>
      </ul>
    );
  }

  return (
    <section className="restaurants bg-cream" ref={root}>
      <span className="sticker" data-pop="">
        Near you
      </span>
      <h2 className="display display--sm restaurants-title">
        Available Restaurants
      </h2>
      {content}
    </section>
  );
}

export default AvailableRestaurants;
