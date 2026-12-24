import React, { useRef } from "react";
import {
  BlobLink,
  CupMascot,
  SliceMascot,
  SplitHeading,
  Wave,
} from "../components/Brand";
import { gsap, revealAll, useGsap } from "../animation/motion";
import "../styles/pages.css";

import oven from "../img/brand/oven.webp";
import table from "../img/brand/table.webp";
import scooter from "../img/brand/scooter.webp";

const STORY = [
  {
    title: "Food brings people together",
    text: "At NomNom, we believe food is more than just sustenance - it is a way to bring people together, create memories, and explore new cultures. That is why we have made it our mission to connect you with the best local restaurants, offering diverse cuisines and fresh flavors, all at your fingertips.",
    img: table,
    alt: "Friends sharing pizza and snacks around a table",
  },
  {
    title: "Seamless from first click",
    text: "Our app is designed to make your food journey seamless and enjoyable. Whether you are craving a hearty pizza, exotic sushi, or comforting homemade dishes, we bring the menu to you with a simple, user-friendly interface. Browse restaurants, explore menus, and place your order effortlessly.",
    img: oven,
    alt: "Pizza sliding into a wood-fired oven",
  },
  {
    title: "Fresh, hot and on time",
    text: "We care about your time and satisfaction. That is why we partner only with trusted restaurants and ensure reliable delivery options to make sure your order arrives fresh, hot, and on time. From your first click to the last bite, we strive to exceed your expectations.",
    img: scooter,
    alt: "Delivery rider on a scooter",
  },
];

const AboutUs = () => {
  const root = useRef(null);

  useGsap(() => {
    revealAll(root.current);
    gsap.utils.toArray(".story-photo").forEach((photo) => {
      gsap.from(photo, {
        clipPath: "inset(100% 0 0 0 round 28px)",
        duration: 1.1,
        ease: "power4.out",
        scrollTrigger: { trigger: photo, start: "top 85%" },
      });
      gsap.fromTo(
        photo.querySelector("img"),
        { yPercent: -8 },
        {
          yPercent: 8,
          ease: "none",
          scrollTrigger: { trigger: photo, scrub: true },
        },
      );
    });
  }, root);

  return (
    <div className="page about-us bg-red" ref={root}>
      <section className="about-hero">
        <div className="about-mascot about-mascot--left" data-pop="0.3">
          <CupMascot className="float" />
        </div>
        <div className="about-mascot about-mascot--right" data-pop="0.45">
          <SliceMascot className="float float--slow" />
        </div>
        <span className="sticker sticker--amber sticker--on-red" data-pop="">
          What&apos;s inside
        </span>
        <SplitHeading
          as="h1"
          text="About us"
          className="display display--cream about-title"
        />
        <p className="about-lead" data-rise="">
          Simple things done right. We don&apos;t have a long list of promises.
          We have a short one — and we&apos;re obsessive about every single item
          on it.
        </p>
      </section>

      <section className="story">
        {STORY.map((block, i) => (
          <article className="story-block" key={block.title}>
            <div className="story-photo">
              <img src={block.img} alt={block.alt} loading="lazy" />
            </div>
            <div className="story-copy">
              <span className="story-number" data-pop="">
                0{i + 1}
              </span>
              <SplitHeading
                as="h2"
                text={block.title}
                className="display display--cream story-title"
              />
              <p data-rise="">{block.text}</p>
            </div>
          </article>
        ))}
      </section>

      <section className="about-outro">
        <p className="about-outro-text" data-rise="">
          Join our growing community of food lovers and discover how NomNom is
          redefining the way you enjoy dining. With us, your next favorite meal
          is just a tap away.
        </p>
        <div data-rise="0.1">
          <BlobLink to="/" variant="ghost">
            Find a restaurant
          </BlobLink>
        </div>
        <Wave fill="var(--cream)" />
      </section>
    </div>
  );
};

export default AboutUs;
