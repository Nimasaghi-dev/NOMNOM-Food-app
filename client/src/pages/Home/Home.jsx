import React, { useRef } from "react";
import AvailableRestaurants from "../../components/AvailableRestaurants";
import { CupMascot, SplitHeading, Wave } from "../../components/Brand";
import { revealAll, useGsap } from "../../animation/motion";
import TEST_ID from "./Home.testid";
import "../../styles/pages.css";

const Home = () => {
  const root = useRef(null);
  useGsap(() => revealAll(root.current), root);

  return (
    <div data-testid={TEST_ID.container} className="page home" ref={root}>
      <section className="home-hero bg-yellow">
        <span className="sticker sticker--amber" data-pop="">
          Hello!
        </span>
        <SplitHeading
          as="h1"
          text={"Who's cooking\ntonight?"}
          className="display display--white display--sm"
        />
        <p className="home-hero-text" data-rise="">
          Explore top restaurants near you and get your favorite meals delivered
          straight to your door.
        </p>
        <div className="home-hero-mascot" data-pop="0.2">
          <CupMascot className="float" />
        </div>
        <Wave fill="var(--cream)" />
      </section>
      <AvailableRestaurants />
    </div>
  );
};

export default Home;
