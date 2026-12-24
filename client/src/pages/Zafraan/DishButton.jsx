import React from "react";
import PropTypes from "prop-types";

/** "Add to order" button that briefly confirms the dish was added. */
const DishButton = ({ item, isAdded, onAdd, compact = false }) => (
  <button
    type="button"
    className={`zf-add ${compact ? "zf-add--compact" : ""} ${
      isAdded ? "is-added" : ""
    }`}
    onClick={() => onAdd(item)}
    disabled={isAdded}
    aria-label={
      isAdded
        ? `${item.food_name} added to your order`
        : `Add ${item.food_name} to your order`
    }
  >
    <span aria-hidden="true">{isAdded ? "✓" : "+"}</span>
    {!compact && <span>{isAdded ? "Added" : "Add to order"}</span>}
  </button>
);

DishButton.propTypes = {
  item: PropTypes.shape({
    food_name: PropTypes.string.isRequired,
  }).isRequired,
  isAdded: PropTypes.bool.isRequired,
  onAdd: PropTypes.func.isRequired,
  compact: PropTypes.bool,
};

export default DishButton;
