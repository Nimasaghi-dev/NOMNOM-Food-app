import React from "react";
import CartItem from "../../components/CartItem";
import { groupCartItems, useCart } from "../../context/CartContext";
import { toast } from "react-toastify";
import { useNavigate } from "react-router-dom";

import PropTypes from "prop-types";

const OrderCart = ({ isCartOpen, toggleCart }) => {
  const { cartItems, addToCart, removeFromCart } = useCart();
  const navigate = useNavigate();

  const cartText = (items) => {
    if (items === 0) {
      return "Your cart is empty! Do you want to add something?";
    }

    if (items === 1) {
      return "You have 1 item in the cart";
    }

    return `You have ${items} items in the cart`;
  };

  const totalAmount = cartItems
    .reduce((total, item) => total + item.price, 0)
    .toFixed(2);

  const handleCheckout = () => {
    if (cartItems.length === 0) {
      toast.error("Please add items to cart first");
      return;
    }
    navigate("/checkout");
  };

  return (
    <aside
      className={`cart-sidebar ${isCartOpen ? "open" : ""}`}
      aria-hidden={!isCartOpen}
      aria-label="Order cart"
      data-lenis-prevent
    >
      <div className="order-cart-header">
        <button
          onClick={toggleCart}
          className="close-button"
          aria-label="Close cart"
          type="button"
        >
          &times;
        </button>
        <h2 className="order-title">Your order</h2>
        <p className="order-text">{cartText(cartItems.length)}</p>
      </div>
      <ul className="order-cart-list">
        {groupCartItems(cartItems).map(({ key, item, ids }) => (
          <CartItem
            key={key}
            item={item}
            quantity={ids.length}
            onAdd={() => addToCart(item)}
            onRemove={() => removeFromCart(ids[ids.length - 1])}
          />
        ))}
      </ul>
      <div className="order-cart-footer">
        <p className="order-cart-footer-text">
          Total
          <span className="order-cart-footer-price">€{totalAmount}</span>
        </p>
        <button
          onClick={handleCheckout}
          className="blob-btn order-cart-footer-btn"
          type="button"
        >
          Checkout
        </button>
      </div>
    </aside>
  );
};

export default OrderCart;

OrderCart.propTypes = {
  isCartOpen: PropTypes.bool.isRequired,
  toggleCart: PropTypes.func.isRequired,
};
