import React, { useRef } from "react";
import { Link, useOutletContext } from "react-router-dom";
import { revealAll, useGsap } from "../../animation/motion";
import { foodImage } from "../../util/foodImage";
import { scrollToId } from "../../util/scrollTo";
import { REYHOON_MENU_PATH, SIGNATURES } from "./content";

import heroPhoto from "../../img/reyhoon/hero.webp";
import heroRing from "../../img/reyhoon/tea.webp";
import house from "../../img/reyhoon/house.webp";
import table from "../../img/reyhoon/table.webp";
import samovar from "../../img/reyhoon/samovar.webp";

const STORY = [
  {
    title: "named after a herb",
    text: "Reyhoon is how Tehran says reyhan: the purple basil that arrives with every Persian meal, on a plate of fresh herbs, radish and feta. It is the first thing on the table and the last thing left on it, and it is how we think about cooking — fresh, generous and never fussy.",
    img: table,
    alt: "A Persian table with saffron rice, herbs and small plates",
  },
  {
    title: "a house with an open door",
    text: "In Iran a guest is never an interruption. Our recipes come from family kitchens in Tehran, Shiraz and the Caspian north: stews that take an afternoon, rice steamed until the bottom turns to golden tahdig, and kababs that only ever meet real charcoal.",
    img: house,
    alt: "The courtyard of a traditional Persian house",
  },
  {
    title: "and always, tea",
    text: "No Persian meal ends without chai. Ours is brewed dark in the samovar and poured into small glasses, with saffron rock sugar on the side. Stay as long as you like — or let us send the whole sofreh to your door.",
    img: samovar,
    alt: "A brass samovar with a teapot and small tea glasses",
  },
];

const STEPS = [
  {
    title: "mazeh first",
    label: "To begin",
    text: "Start with smoked aubergine, fresh herbs and warm bread in the middle of the table.",
  },
  {
    title: "then the fire",
    label: "The main",
    text: "Charcoal kababs or a slow khoresh, always with saffron rice. Take both and share.",
  },
  {
    title: "finish with chai",
    label: "To end",
    text: "Saffron ice cream, a glass of tea, and no one looking at the clock.",
  },
];

const ReyhoonHome = () => {
  const root = useRef(null);
  const { items } = useOutletContext();
  useGsap(() => revealAll(root.current), root, [items.length]);

  const signatures = SIGNATURES.map((pick) => ({
    ...pick,
    item: items.find((item) => item.imgId === pick.imgId),
  })).filter((pick) => pick.item);

  return (
    <div ref={root}>
      <section className="rh-hero">
        <div className="rh-hero-copy">
          <p className="rh-eyebrow" data-rise="">
            Persian kitchen · Amsterdam
          </p>
          <h1 className="rh-h1" data-rise="0.05">
            saffron, charcoal <em>&amp; fresh herbs.</em>
          </h1>
          <p data-rise="0.1">
            Iranian cooking the long way: kababs over real charcoal, stews that
            take all afternoon, and rice with a golden crust. Nothing else on
            the menu.
          </p>
          <div className="rh-hero-actions" data-rise="0.15">
            <Link className="rh-btn rh-btn--light" to={REYHOON_MENU_PATH}>
              See the menu
            </Link>
            <button
              type="button"
              className="rh-btn rh-btn--ghost-light"
              onClick={() => scrollToId("story")}
            >
              Our kitchen
            </button>
          </div>
        </div>

        <div className="rh-hero-art" data-rise="0.1">
          <div className="rh-hero-photo">
            <img
              src={heroPhoto}
              alt="Saffron chicken with barberry rice on a Persian table"
            />
          </div>
          <div className="rh-hero-ring">
            <img src={heroRing} alt="A glass of Persian tea" />
          </div>
        </div>
      </section>

      {signatures.length > 0 && (
        <section className="rh-section rh-picks">
          <div className="rh-head rh-head--split">
            <div>
              <p className="rh-eyebrow" data-rise="">
                From our kitchen
              </p>
              <h2 className="rh-h2" data-rise="0.05">
                house favourites
              </h2>
            </div>
            <p className="rh-italic" data-rise="0.1">
              Four dishes people come back for. Tap a plate to find it on the
              menu.
            </p>
          </div>

          <ul className="rh-picks-row">
            {signatures.map(({ item, course }, i) => (
              <li key={item._id} data-rise={i * 0.06}>
                <Link className="rh-pick" to={`${REYHOON_MENU_PATH}#${course}`}>
                  <span className="rh-pick-ring">
                    <img src={foodImage(item.imgId)} alt="" loading="lazy" />
                  </span>
                  <h3>{item.food_name}</h3>
                  <span className="rh-italic">{item.description}</span>
                  <span className="rh-eyebrow">€{item.price.toFixed(2)}</span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}

      <section className="rh-story" id="story">
        {STORY.map((block, i) => (
          <article className="rh-story-block" key={block.title}>
            <div className="rh-story-photo" data-rise="">
              <img src={block.img} alt={block.alt} loading="lazy" />
            </div>
            <div className="rh-story-copy">
              <span className="rh-story-num" data-rise="">
                0{i + 1}
              </span>
              <h2 className="rh-h2" data-rise="0.05">
                {block.title}
              </h2>
              <p className="rh-text" data-rise="0.1">
                {block.text}
              </p>
            </div>
          </article>
        ))}
      </section>

      <section className="rh-section">
        <div className="rh-head">
          <p className="rh-eyebrow" data-rise="">
            How to eat here
          </p>
          <h2 className="rh-h2" data-rise="0.05">
            the persian table, <em>in three parts</em>
          </h2>
        </div>

        <ol className="rh-steps">
          {STEPS.map((step, i) => (
            <li className="rh-step" key={step.title} data-rise={i * 0.08}>
              <div className="rh-step-head">
                <h3>{step.title}</h3>
                <span className="rh-eyebrow">{step.label}</span>
              </div>
              <span className="rh-step-num" aria-hidden="true">
                {i + 1}
              </span>
              <p>{step.text}</p>
            </li>
          ))}
        </ol>
      </section>

      <section className="rh-outro">
        <p className="rh-italic" data-rise="">
          Nooshe jan — may it nourish your soul. Dinner from Reyhoon is a few
          taps away.
        </p>
        <div data-rise="0.1">
          <Link className="rh-btn rh-btn--solid" to={REYHOON_MENU_PATH}>
            Order from the menu
          </Link>
        </div>
      </section>
    </div>
  );
};

export default ReyhoonHome;
