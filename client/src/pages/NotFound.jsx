import React, { useRef } from "react";
import { BlobLink, SliceMascot, SplitHeading } from "../components/Brand";
import { revealAll, useGsap } from "../animation/motion";
import "../styles/pages.css";

const NotFound = () => {
  const root = useRef(null);
  useGsap(() => revealAll(root.current), root);

  return (
    <div className="page not-found bg-red" ref={root}>
      <div className="not-found-mascot" data-pop="0.3">
        <SliceMascot className="float" />
      </div>
      <SplitHeading as="h1" text="404" className="display not-found-code" />
      <p className="sticker sticker--amber sticker--on-red not-found-title">
        Page Not Found
      </p>
      <p className="not-found-text" data-rise="">
        The page you are looking for does not exist or has moved.
      </p>
      <div data-rise="0.1">
        <BlobLink to="/" variant="ghost">
          Back to start
        </BlobLink>
      </div>
    </div>
  );
};

export default NotFound;
