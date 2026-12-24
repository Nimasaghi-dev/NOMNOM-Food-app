import { useCart } from "../context/CartContext";

/**
 * Adds a dish to the cart while keeping an order to a single restaurant.
 * If the cart already holds dishes from another restaurant the visitor is
 * asked whether to start a new order. Returns true when the dish was added.
 */
const useAddToCart = () => {
  const { cartItems, addToCart, clearCart } = useCart();

  return (item) => {
    const fromOtherRestaurant = cartItems.some(
      (cartItem) =>
        cartItem.restaurantId &&
        item.restaurantId &&
        cartItem.restaurantId !== item.restaurantId,
    );

    if (fromOtherRestaurant) {
      const startNewOrder = window.confirm(
        "Your cart has dishes from another restaurant. Start a new order with this one instead?",
      );
      if (!startNewOrder) return false;
      clearCart();
    }

    addToCart(item);
    return true;
  };
};

export default useAddToCart;
