import React, { useRef } from "react";
import { Link } from "react-router-dom";
import { revealAll, useGsap } from "../animation/motion";
import { HOME_PATH } from "../util/routes";

const NotFound = () => {
  const root = useRef(null);
  useGsap(() => revealAll(root.current), root);

  return (
    <div className="nn-notfound" ref={root}>
      <h1 className="nn-notfound-code" data-rise="">
        404
      </h1>
      <p className="nn-eyebrow" data-rise="0.05">
        Page not found
      </p>
      <p className="nn-script" data-rise="0.08">
        lost your appetite?
      </p>
      <p className="nn-italic" data-rise="0.1">
        The page you are looking for does not exist or has moved.
      </p>
      <div data-rise="0.15">
        <Link className="nn-btn nn-btn--light" to={HOME_PATH}>
          Back to the restaurants
        </Link>
      </div>
    </div>
  );
};

export default NotFound;
