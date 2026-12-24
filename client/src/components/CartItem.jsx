import PropTypes from "prop-types";
import React from "react";
import { foodImage } from "../util/foodImage";

const CartItem = ({ item, onRemove }) => {
  const src = foodImage(item.imgId);

  return (
    <li className="cart-item">
      {src && <img src={src} alt="" className="cart-item-img" />}
      <div className="cart-item-text-wrap">
        <h4 className="cart-item-name">{item.food_name}</h4>
        <p className="cart-item-price">€{item.price.toFixed(2)}</p>
      </div>
      <button
        onClick={() => onRemove(item.id)}
        className="cart-item-btn"
        aria-label={`Remove ${item.food_name}`}
        type="button"
      >
        &times;
      </button>
    </li>
  );
};

CartItem.propTypes = {
  item: PropTypes.shape({
    id: PropTypes.number.isRequired,
    food_name: PropTypes.string.isRequired,
    price: PropTypes.number.isRequired,
    quantity: PropTypes.number,
    imgId: PropTypes.number.isRequired,
  }).isRequired,
  onRemove: PropTypes.func.isRequired,
};

export default CartItem;
