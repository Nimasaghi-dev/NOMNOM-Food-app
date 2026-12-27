import PropTypes from "prop-types";
import React from "react";
import { foodImage } from "../util/foodImage";

/** One dish in the cart, with its quantity and buttons to change it. */
const CartItem = ({ item, quantity, onAdd, onRemove }) => {
  const src = foodImage(item.imgId);

  return (
    <li className="cart-item">
      {src && <img src={src} alt="" className="cart-item-img" />}
      <div className="cart-item-text-wrap">
        <h4 className="cart-item-name">{item.food_name}</h4>
        <p className="cart-item-price">€{(item.price * quantity).toFixed(2)}</p>
      </div>
      <div className="cart-item-qty">
        <button
          onClick={onRemove}
          className="cart-item-btn"
          aria-label={`Remove one ${item.food_name}`}
          type="button"
        >
          &minus;
        </button>
        <span
          className="cart-item-qty-count"
          aria-label={`Quantity: ${quantity}`}
        >
          {quantity}
        </span>
        <button
          onClick={onAdd}
          className="cart-item-btn"
          aria-label={`Add one more ${item.food_name}`}
          type="button"
        >
          +
        </button>
      </div>
    </li>
  );
};

CartItem.propTypes = {
  item: PropTypes.shape({
    id: PropTypes.number.isRequired,
    food_name: PropTypes.string.isRequired,
    price: PropTypes.number.isRequired,
    imgId: PropTypes.number.isRequired,
  }).isRequired,
  quantity: PropTypes.number.isRequired,
  onAdd: PropTypes.func.isRequired,
  onRemove: PropTypes.func.isRequired,
};

export default CartItem;
