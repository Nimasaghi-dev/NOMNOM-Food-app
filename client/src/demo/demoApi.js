// Answers the app's API routes from bundled sample data, so the static demo
// needs no backend. Responses have the same shape as the real API's.
import fixtures from "./fixtures.json";

const PIZZA_SLUG = "la-bella-pizza";

// Same route names as server/src/routes/menu.js
const MENU_FILTERS = {
  starters: "starter",
  pizzas: "main_dish",
  desserts: "desserts",
  drinks: "drinks",
};

const byImgId = (a, b) => a.imgId - b.imgId;

const findRestaurant = (slug) =>
  fixtures.restaurants.find((restaurant) => restaurant.slug === slug);

const itemsOf = (restaurant) =>
  fixtures.items
    .filter((item) => item.restaurantId === restaurant.id)
    .sort(byImgId);

const notFound = (message) => ({ success: false, message });

export const demoRequest = async (route, options = {}) => {
  const method = (options.method || "GET").toUpperCase();
  const [path, query = ""] = route.split("?");
  const params = new URLSearchParams(query);
  const [section, ...rest] = path.split("/").filter(Boolean);

  if (method === "GET" && section === "restaurants") {
    if (rest.length === 0) {
      return { success: true, result: fixtures.restaurants };
    }
    if (rest.length === 2 && rest[1] === "menu") {
      const restaurant = findRestaurant(rest[0]);
      if (!restaurant) return notFound("Restaurant not found");
      return {
        success: true,
        result: { restaurant, items: itemsOf(restaurant) },
      };
    }
  }

  if (method === "GET" && section === "menu" && rest.length <= 1) {
    const restaurant = findRestaurant(params.get("restaurant") || PIZZA_SLUG);
    const category = rest[0] ? MENU_FILTERS[rest[0]] : null;
    if (!restaurant || (rest[0] && !category))
      return notFound("Menu not found");

    const page = parseInt(params.get("page")) || 1;
    const limit = parseInt(params.get("limit")) || 6;
    const items = itemsOf(restaurant).filter(
      (item) => !category || item.category === category,
    );
    return {
      success: true,
      result: items.slice((page - 1) * limit, page * limit),
      totalPages: Math.ceil(items.length / limit),
      currentPage: page,
    };
  }

  // A demo order is accepted on the spot: nothing is sent or stored anywhere
  if (method === "POST" && section === "order" && rest.length === 0) {
    return { success: true, demo: true };
  }

  return notFound(
    "This is a static demo: accounts and orders are switched off.",
  );
};
