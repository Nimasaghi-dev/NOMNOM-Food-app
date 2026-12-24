import React from "react";
import PropTypes from "prop-types";
import { foodImage } from "../util/foodImage";

const Item = ({ item }) => {
  const { food_name, price, description, imgId } = item;
  const src = foodImage(imgId);

  return (
    <div className="dish-body">
      <div className="dish-art">
        <div className="dish-checker" aria-hidden="true" />
        {src && (
          <img src={src} alt={food_name} className="dish-img" loading="lazy" />
        )}
      </div>
      <div className="dish-info">
        <h3 className="dish-name">{food_name}</h3>
        <p className="dish-price">€{Number(price).toFixed(2)}</p>
      </div>
      <p className="dish-desc">{description}</p>
    </div>
  );
};

Item.propTypes = {
  item: PropTypes.shape({
    food_name: PropTypes.string.isRequired,
    description: PropTypes.string.isRequired,
    price: PropTypes.number.isRequired,
    imgId: PropTypes.number.isRequired,
  }).isRequired,
};

export default Item;
