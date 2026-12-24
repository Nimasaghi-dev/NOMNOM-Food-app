import React, { useRef } from "react";
import { Link } from "react-router-dom";
import { revealAll, useGsap } from "../animation/motion";
import { HOME_PATH } from "../util/routes";

import table from "../img/brand/table.webp";
import kitchen from "../img/zafraan/story.webp";
import scooter from "../img/brand/scooter.webp";

const STORY = [
  {
    title: "food brings people together",
    text: "At NomNom, we believe food is more than just sustenance - it is a way to bring people together, create memories, and explore new cultures. That is why we have made it our mission to connect you with the best local restaurants, offering diverse cuisines and fresh flavors, all at your fingertips.",
    img: table,
    alt: "Friends sharing food around a table",
  },
  {
    title: "seamless from the first click",
    text: "NomNom is designed to make your food journey seamless and enjoyable. Whether you are craving a hearty pizza, a slow-cooked curry, or something new, every restaurant keeps its own page and its own menu. Browse, step inside, and place your order effortlessly.",
    img: kitchen,
    alt: "A warmly lit restaurant dining room",
  },
  {
    title: "fresh, hot and on time",
    text: "We care about your time and satisfaction. That is why we partner only with trusted restaurants and ensure reliable delivery options to make sure your order arrives fresh, hot, and on time. From your first click to the last bite, we strive to exceed your expectations.",
    img: scooter,
    alt: "Delivery rider on a scooter",
  },
];

const AboutUs = () => {
  const root = useRef(null);
  useGsap(() => revealAll(root.current), root);

  return (
    <div ref={root}>
      <section className="nn-page-head">
        <p className="nn-eyebrow" data-rise="">
          What is inside
        </p>
        <h1 className="nn-h1" data-rise="0.05">
          about us
        </h1>
        <p className="nn-italic" data-rise="0.1">
          Simple things done right. We don&apos;t have a long list of promises.
          We have a short one — and we&apos;re obsessive about every single item
          on it.
        </p>
      </section>

      <section className="nn-story">
        {STORY.map((block, i) => (
          <article className="nn-story-block" key={block.title}>
            <div className="nn-story-photo" data-rise="">
              <img src={block.img} alt={block.alt} loading="lazy" />
            </div>
            <div className="nn-story-copy">
              <span className="nn-story-num" data-rise="">
                0{i + 1}
              </span>
              <h2 className="nn-h2" data-rise="0.05">
                {block.title}
              </h2>
              <p className="nn-text" data-rise="0.1">
                {block.text}
              </p>
            </div>
          </article>
        ))}
      </section>

      <section className="nn-outro nn-wave">
        <p className="nn-italic" data-rise="">
          Join our growing community of food lovers. With NomNom, your next
          favourite meal is just a tap away.
        </p>
        <div data-rise="0.1">
          <Link className="nn-btn nn-btn--solid" to={HOME_PATH}>
            Find a restaurant
          </Link>
        </div>
      </section>
    </div>
  );
};

export default AboutUs;
