import React from "react";
import { useNavigate } from "react-router-dom";

const BackButton = () => {
  const navigate = useNavigate();
  return (
    <button
      onClick={() => navigate(-1)}
      className="back-button"
      aria-label="Go back"
      type="button"
    >
      <span aria-hidden="true">&larr;</span>
    </button>
  );
};

export default BackButton;
