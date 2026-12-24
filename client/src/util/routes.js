/**
 * Where things live. NOMNOM itself is the restaurant list at "/"; every
 * restaurant has its own page and menu under /restaurants/<slug>.
 */
export const HOME_PATH = "/";

export const restaurantPath = (slug) => `/restaurants/${slug}`;
export const restaurantMenuPath = (slug) => `${restaurantPath(slug)}/menu`;

export const LA_BELLA_PATH = restaurantPath("la-bella-pizza");
export const LA_BELLA_MENU_PATH = restaurantMenuPath("la-bella-pizza");
