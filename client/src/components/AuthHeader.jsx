import React from "react";
import PropTypes from "prop-types";
import { CupMascot, SliceMascot, SplitHeading } from "./Brand";

/** Sticker label + big headline + mascots shared by Log in and Sign up. */
const AuthHeader = ({ text, label, title }) => {
  return (
    <header className="auth-header">
      <div className="auth-mascot auth-mascot--left" data-pop="0.3">
        <CupMascot className="float" />
      </div>
      <div className="auth-mascot auth-mascot--right" data-pop="0.45">
        <SliceMascot className="float float--slow" />
      </div>
      <span className="sticker sticker--amber sticker--on-red" data-pop="">
        {label || text}
      </span>
      <SplitHeading
        as="h1"
        text={title || text}
        className="display display--cream auth-title"
      />
    </header>
  );
};

AuthHeader.propTypes = {
  text: PropTypes.string.isRequired,
  label: PropTypes.string,
  title: PropTypes.string,
};

export default AuthHeader;
