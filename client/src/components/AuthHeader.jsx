import React from "react";
import PropTypes from "prop-types";

/** Crimson side panel with the headline, shared by Log in and Sign up. */
const AuthHeader = ({ label, title, accent, text }) => {
  return (
    <header className="nn-auth-side">
      <p className="nn-eyebrow" data-rise="">
        {label}
      </p>
      <h1 className="nn-h1" data-rise="0.05">
        {title} {accent && <em>{accent}</em>}
      </h1>
      {text && (
        <p className="nn-italic" data-rise="0.1">
          {text}
        </p>
      )}
    </header>
  );
};

AuthHeader.propTypes = {
  label: PropTypes.string.isRequired,
  title: PropTypes.string.isRequired,
  accent: PropTypes.string,
  text: PropTypes.string,
};

export default AuthHeader;
