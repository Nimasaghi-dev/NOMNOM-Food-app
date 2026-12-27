//  creating context to managing cart globally in the app
import PropTypes from "prop-types";
import React, { createContext, useContext, useEffect, useState } from "react";

const CartContext = createContext();

export const useCart = () => useContext(CartContext);

/**
 * The cart holds one entry per portion. This groups the entries of the same
 * dish, in the order they were first added: [{ key, item, ids }], where
 * ids.length is the quantity.
 */
export const groupCartItems = (cartItems) => {
  const groups = new Map();
  cartItems.forEach((item) => {
    const key = item._id || item.food_name;
    if (!groups.has(key)) groups.set(key, { key, item, ids: [] });
    groups.get(key).ids.push(item.id);
  });
  return [...groups.values()];
};

export const CartProvider = ({ children }) => {
  const [cartItems, setCartItems] = useState(() => {
    // Load cart from local storage on initialization
    const savedCart = localStorage.getItem("cartItems");
    return savedCart ? JSON.parse(savedCart) : [];
  });

  // Add an item to the cart
  const addToCart = (item) => {
    setCartItems((prevItems) => {
      // Ensure a unique id, also for portions added within the same millisecond
      const id = Math.max(
        Date.now(),
        ...prevItems.map((entry) => entry.id + 1),
      );
      const updatedCart = [...prevItems, { ...item, id }];
      localStorage.setItem("cartItems", JSON.stringify(updatedCart)); // Update local storage
      return updatedCart;
    });
  };

  // Remove an item from the cart
  const removeFromCart = (id) => {
    setCartItems((prevItems) => {
      const updatedCart = prevItems.filter((item) => item.id !== id); // Filter out the item with the matching id
      localStorage.setItem("cartItems", JSON.stringify(updatedCart)); // Update local storage
      return updatedCart;
    });
  };

  // Empty the cart (used after an order has been placed)
  const clearCart = () => setCartItems([]);

  useEffect(() => {
    // Persist cart in local storage whenever it changes
    localStorage.setItem("cartItems", JSON.stringify(cartItems));
  }, [cartItems]);

  return (
    <CartContext.Provider
      value={{ cartItems, addToCart, removeFromCart, clearCart }}
    >
      {children}
    </CartContext.Provider>
  );
};

CartProvider.propTypes = {
  children: PropTypes.node.isRequired,
};
