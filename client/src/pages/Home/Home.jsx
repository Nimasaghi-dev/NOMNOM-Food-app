import React, { useRef, useState } from "react";
import { Link } from "react-router-dom";
import AvailableRestaurants from "../../components/AvailableRestaurants";
import {
  gsap,
  revealAll,
  ScrollTrigger,
  useGsap,
} from "../../animation/motion";
import { foodImage } from "../../util/foodImage";
import { LA_BELLA_MENU_PATH, restaurantMenuPath } from "../../util/routes";
import { scrollToId } from "../../util/scrollTo";
import { HOURS, openStatus } from "../NomNom/hours";
import TEST_ID from "./Home.testid";

import tablePhoto from "../../img/brand/table.webp";
import restaurantPhoto from "../../img/brand/restaurant.webp";
import feastPhoto from "../../img/brand/feast.webp";
import scooterPhoto from "../../img/brand/scooter.webp";
import zafraanPhoto from "../../img/zafraan/card.webp";
import reyhoonPhoto from "../../img/reyhoon/table.webp";

const ZAFRAAN_MENU = restaurantMenuPath("zafraan");
const REYHOON_MENU = restaurantMenuPath("reyhoon");

// Dishes floating over the big word in the hero: where, how big, and how
// far each one drifts with the pointer
const FLOATS = [
  { imgId: 11, left: "38%", top: "40%", size: "24vw", depth: 14 },
  { imgId: 110, left: "6%", top: "44%", size: "11vw", depth: 34 },
  { imgId: 205, left: "70%", top: "52%", size: "12vw", depth: 28 },
  { imgId: 213, left: "22%", top: "20%", size: "8vw", depth: 46 },
  { imgId: 218, left: "82%", top: "18%", size: "7vw", depth: 52 },
  { imgId: 103, left: "58%", top: "22%", size: "6.5vw", depth: 40 },
  { imgId: 12, left: "24%", top: "62%", size: "7.5vw", depth: 24 },
];

const BIG_WORDS = ["Pizza", "Curry", "Kabab", "Nom nom"];
const SMALL_WORDS = [
  "One order, one kitchen",
  "Always hot",
  "A little of everything",
  "A lot of good",
  "One more bite and we go",
];

const STEPS = [
  {
    title: "Pick a kitchen",
    text: "Every restaurant has its own page and its own menu.",
    tag: "Who's cooking?",
    img: restaurantPhoto,
  },
  {
    title: "Fill your order",
    text: "Add what you fancy. One order, one kitchen.",
    tag: "And that. And that.",
    img: feastPhoto,
  },
  {
    title: "Pay your way",
    text: "Card, PayPal or cash at the door.",
    tag: "Easy.",
    img: zafraanPhoto,
  },
  {
    title: "Follow it home",
    text: "Watch the clock count down to your door.",
    tag: "Ding dong!",
    img: scooterPhoto,
  },
];

const NAMES = [
  [
    ["Margherita", `${LA_BELLA_MENU_PATH}/pizzas`],
    ["Butter Chicken", ZAFRAAN_MENU],
    ["Kabab Koobideh", REYHOON_MENU],
    ["Pepperoni", `${LA_BELLA_MENU_PATH}/pizzas`],
    ["Masala Chai", ZAFRAAN_MENU],
    ["Tahchin", REYHOON_MENU],
  ],
  [
    ["Ghormeh Sabzi", REYHOON_MENU],
    ["Paneer Tikka", ZAFRAAN_MENU],
    ["Fried Calamari", LA_BELLA_MENU_PATH],
    ["Fesenjan", REYHOON_MENU],
    ["Tandoori Chicken", ZAFRAAN_MENU],
    ["Doogh", REYHOON_MENU],
  ],
  [
    ["Mango Lassi", ZAFRAAN_MENU],
    ["Joojeh Kabab", REYHOON_MENU],
    ["Samosa", ZAFRAAN_MENU],
    ["Bastani", REYHOON_MENU],
    ["Mixed Grill", ZAFRAAN_MENU],
    ["Zereshk Polo", REYHOON_MENU],
  ],
];

const BADGES = [
  ["3", "Kitchens and counting"],
  ["€", "Card, PayPal or cash"],
  ["45′", "Live order tracking"],
  ["1×", "One order, one kitchen"],
];

// Lists are repeated once so the marquee can loop without a gap
const twice = (list) => [...list, ...list];

const Home = () => {
  const root = useRef(null);
  const how = useRef(null);
  const [step, setStep] = useState(0);
  const [pinned, setPinned] = useState(false);

  const status = openStatus();
  const today = new Date().getDay();

  useGsap(() => {
    revealAll(root.current);

    // Hero: letters drop in, dishes pop, then drift with the pointer
    gsap.from(".nn-hero-word span", {
      yPercent: 120,
      rotate: 12,
      duration: 1.1,
      ease: "back.out(1.6)",
      stagger: 0.07,
      delay: 0.3,
    });
    gsap.from(".nn-hero .nn-float", {
      scale: 0,
      duration: 0.9,
      ease: "back.out(1.8)",
      stagger: 0.08,
      delay: 0.8,
    });

    const floats = gsap.utils.toArray(".nn-hero .nn-float").map((el) => ({
      depth: Number(el.dataset.depth),
      x: gsap.quickTo(el, "x", { duration: 0.9, ease: "power3.out" }),
      y: gsap.quickTo(el, "y", { duration: 0.9, ease: "power3.out" }),
    }));
    const hero = root.current.querySelector(".nn-hero");
    const onMove = (event) => {
      const dx = event.clientX / window.innerWidth - 0.5;
      const dy = event.clientY / window.innerHeight - 0.5;
      floats.forEach((float) => {
        float.x(dx * float.depth * -2);
        float.y(dy * float.depth * -2);
      });
    };
    hero.addEventListener("pointermove", onMove);

    gsap.to(".nn-hero-stage", {
      yPercent: 18,
      ease: "none",
      scrollTrigger: {
        trigger: hero,
        start: "top top",
        end: "bottom top",
        scrub: true,
      },
    });

    // The big word behind the restaurant cards slides past as you scroll
    gsap.to(".nn-kitchens-ghost", {
      xPercent: -35,
      ease: "none",
      scrollTrigger: { trigger: ".nn-kitchens", scrub: true },
    });

    // How it works: the section stays put while the steps play out
    const media = gsap.matchMedia();
    media.add("(min-width: 821px)", () => {
      setPinned(true);
      ScrollTrigger.create({
        trigger: how.current,
        start: "top top",
        end: "+=1700",
        pin: true,
        scrub: true,
        onUpdate: (self) => {
          gsap.set(".nn-how-bar span", { scaleX: self.progress });
          setStep(
            Math.min(
              STEPS.length - 1,
              Math.floor(self.progress * STEPS.length),
            ),
          );
        },
      });
      return () => setPinned(false);
    });

    return () => hero.removeEventListener("pointermove", onMove);
  }, root);

  return (
    <div data-testid={TEST_ID.container} ref={root}>
      <section className="nn-hero">
        <span className="nn-hero-ghost" aria-hidden="true">
          nom
        </span>
        <ul className="nn-hero-tags">
          <li>Food delivery</li>
          <li>By NomNom</li>
          <li>Amsterdam · NL</li>
        </ul>

        <div className="nn-hero-stage" aria-hidden="true">
          <p className="nn-hero-word">
            {[..."NomNom"].map((char, i) => (
              <span key={i}>{char}</span>
            ))}
          </p>
          {FLOATS.map((float, i) => (
            <span
              className="nn-float"
              key={float.imgId}
              data-depth={float.depth}
              style={{
                left: float.left,
                top: float.top,
                "--size": float.size,
                "--delay": `${i * -0.9}s`,
              }}
            >
              <span>
                <img src={foodImage(float.imgId)} alt="" />
              </span>
            </span>
          ))}
          <span className="nn-hero-flag">Nom!</span>
        </div>

        <div className="nn-hero-foot">
          <h1 className="nn-hero-lead">
            Every good kitchen in Amsterdam, one table away.
          </h1>
          <button
            type="button"
            className="nn-hero-cta"
            onClick={() => scrollToId("restaurants")}
          >
            <small>Mon – Thu 11:00 · Fri & Sat until 23:30</small>
            <strong>Hungry? Let&apos;s go!</strong>
            <span>{status.text}</span>
          </button>
        </div>
      </section>

      <div className="nn-bands" aria-hidden="true">
        <div className="nn-band nn-band--big">
          <ul>
            {twice(BIG_WORDS).map((word, i) => (
              <li key={i}>{word}</li>
            ))}
          </ul>
        </div>
        <div className="nn-band nn-band--small">
          <ul>
            {twice([...SMALL_WORDS, ...SMALL_WORDS]).map((word, i) => (
              <li key={i}>{word}</li>
            ))}
          </ul>
        </div>
      </div>

      <section className="nn-def">
        <figure className="nn-def-photo nn-def-photo--a" data-rise="">
          <img src={foodImage(11)} alt="A wood-fired pizza" loading="lazy" />
        </figure>
        <div className="nn-def-card" data-rise="0.05">
          <h2 className="nn-h2">NomNom</h2>
          <p className="nn-def-phon">
            [nom-nom] noun · <em>almost a real word</em>
          </p>
          <p className="nn-def-text">
            The place you open to <em>“just have a look”</em>, before adding a
            starter, then a main, then something to share, and finally a dessert
            you did not plan on. Known to cause a sudden rise in appetite, a lot
            of <em>“go on, one more”</em>, and dinners that turn up at your door
            still hot.
          </p>
          <p className="nn-def-syn">
            <strong>Synonyms:</strong> <em>delicious trap</em>, a table full of
            friends, sudden hunger
          </p>
          <p className="nn-script">one more bite and we go</p>
        </div>
        <figure className="nn-def-photo nn-def-photo--b" data-rise="0.1">
          <img
            src={tablePhoto}
            alt="Friends sharing food around a table"
            loading="lazy"
          />
        </figure>
      </section>

      <section
        className={`nn-how nn-wave ${pinned ? "" : "is-static"}`}
        id="how-it-works"
        ref={how}
      >
        <div className="nn-how-copy">
          <div>
            <p className="nn-eyebrow">Tap · Tap · Eat</p>
            <h2 className="nn-h2">
              Ordering,
              <br />
              it&apos;s simple.
            </h2>
          </div>

          <ol className="nn-how-list">
            {STEPS.map((item, i) => (
              <li key={item.title} className={i === step ? "is-active" : ""}>
                <span>0{i + 1}</span>
                <h3>{item.title}</h3>
                <p>{item.text}</p>
              </li>
            ))}
          </ol>
        </div>

        <div className="nn-how-stage" aria-hidden="true">
          {STEPS.map((item, i) => {
            let state = "";
            if (i === step) state = "is-active";
            else if (i < step) state = "is-past";
            return (
              <figure key={item.title} className={state}>
                <img src={item.img} alt="" loading="lazy" />
                <figcaption>{item.tag}</figcaption>
              </figure>
            );
          })}
        </div>

        <div className="nn-how-bar" aria-hidden="true">
          <span />
        </div>
      </section>

      <AvailableRestaurants />

      <section className="nn-names nn-wave" style={{ "--wave": "#b21236" }}>
        <div className="nn-names-head">
          <p className="nn-eyebrow" data-rise="">
            No boring menus here.
          </p>
          <h2 className="nn-h2" data-rise="0.05">
            Three kitchens,
            <br />
            one piece of advice:
          </h2>
        </div>

        <div className="nn-names-rows">
          {NAMES.map((row, i) => (
            <div className="nn-names-row" key={i}>
              <ul>
                {twice(row).map(([name, to], j) => (
                  <li key={j} aria-hidden={j >= row.length}>
                    <Link to={to} tabIndex={j >= row.length ? -1 : undefined}>
                      {name}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <p className="nn-names-foot">
          <strong>Try them all!</strong>
          <span>The menus are waiting inside each restaurant.</span>
        </p>
      </section>

      <section className="nn-hours nn-wave">
        <div>
          <p className="nn-eyebrow" data-rise="">
            The kitchens are open
          </p>
          <h2 className="nn-h2" data-rise="0.05">
            Hours
          </h2>
          <ul className="nn-hours-list">
            {HOURS.map((slot, i) => (
              <li
                key={slot.label}
                className={slot.days.includes(today) ? "is-today" : ""}
                data-rise={i * 0.06}
              >
                <small>{slot.label}</small>
                <strong>
                  {slot.open} → {slot.close}
                </strong>
              </li>
            ))}
          </ul>
        </div>
        <div className="nn-hours-art" data-rise="0.1">
          <p className="nn-script">a taste for the good stuff</p>
          <span
            className="nn-float"
            style={{ left: "-10%", bottom: "-4%", "--delay": "-1s" }}
          >
            <span>
              <img src={foodImage(126)} alt="" loading="lazy" />
            </span>
          </span>
          <span
            className="nn-float"
            style={{ right: "-8%", top: "-2%", "--delay": "-3s" }}
          >
            <span>
              <img src={foodImage(224)} alt="" loading="lazy" />
            </span>
          </span>
        </div>
      </section>

      <section className="nn-place nn-wave">
        <div>
          <p className="nn-eyebrow" data-rise="">
            NomNom delivers across
          </p>
          <h2 className="nn-h2" data-rise="0.05">
            Amster
            <wbr />
            dam
          </h2>
          <p className="nn-place-address" data-rise="0.1">
            Every canal, every corner.
            <br />
            {status.text}
          </p>
          <div className="nn-place-pills" data-rise="0.15">
            <button
              type="button"
              className="nn-btn nn-btn--light"
              onClick={() => scrollToId("restaurants")}
            >
              Browse restaurants
            </button>
            <a className="nn-btn nn-btn--ghost-light" href="tel:+31205550100">
              020 555 0100
            </a>
            <a
              className="nn-btn nn-btn--ghost-light"
              href="mailto:hello@nomnom.example"
            >
              hello@nomnom.example
            </a>
          </div>
          <ul className="nn-badges" data-rise="0.2">
            {BADGES.map(([mark, label]) => (
              <li key={label}>
                <span aria-hidden="true">{mark}</span>
                {label}
              </li>
            ))}
          </ul>
        </div>
        <figure className="nn-place-photo" data-rise="0.1">
          <img
            src={reyhoonPhoto}
            alt="A table covered with small plates"
            loading="lazy"
          />
          <figcaption>Right here!</figcaption>
        </figure>
      </section>
    </div>
  );
};

export default Home;
