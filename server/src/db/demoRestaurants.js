import prisma from "./prisma.js";

// Slugs identify a restaurant in URLs (e.g. /restaurants/zafraan)
export const PIZZA_SLUG = "la-bella-pizza";
export const ZAFRAAN_SLUG = "zafraan";

const zafraan = {
  slug: ZAFRAAN_SLUG,
  name: "Zafraan",
  tagline: "Fire, spice & slow time",
  description:
    "A modern Indian kitchen in the heart of Amsterdam: clay-oven grills, slow-simmered curries and saffron-scented biryani.",
  address: "Herengracht 214, Amsterdam, Netherlands",
  phone: "+31 20 555 0142",
  email: "hello.zafraan@example.com",
  cuisine: "Indian",
};

// category: "small_plates" | "tandoor" | "curries" | "biryani" | "breads" | "desserts" | "drinks"
// tags: "V" vegetarian, "VG" vegan, "S" spicy, "SIG" house signature
const zafraanItems = [
  {
    imgId: 101,
    category: "small_plates",
    food_name: "Amritsari Samosa",
    description:
      "Hand-folded pastry, spiced potato and green pea, tamarind chutney.",
    price: 6.5,
    tags: ["VG"],
  },
  {
    imgId: 102,
    category: "small_plates",
    food_name: "Bhel Puri Chaat",
    description:
      "Puffed rice, crisp sev, pomegranate, mint and sweet tamarind.",
    price: 7,
    tags: ["VG"],
  },
  {
    imgId: 103,
    category: "small_plates",
    food_name: "Paneer Tikka Achari",
    description:
      "Cottage cheese in pickling spices, charred peppers and red onion.",
    price: 9.5,
    tags: ["V", "SIG"],
  },
  {
    imgId: 104,
    category: "small_plates",
    food_name: "Gilafi Seekh Kebab",
    description:
      "Minced lamb, ginger, green chilli and coriander from the clay oven.",
    price: 10.5,
    tags: ["S"],
  },
  {
    imgId: 105,
    category: "small_plates",
    food_name: "Hara Bhara Kebab",
    description: "Spinach, green pea and potato patties with mint chutney.",
    price: 8,
    tags: ["VG"],
  },
  {
    imgId: 106,
    category: "tandoor",
    food_name: "Tandoori Chicken",
    description:
      "Half chicken on the bone, yoghurt and Kashmiri chilli marinade.",
    price: 17.5,
    tags: [],
  },
  {
    imgId: 107,
    category: "tandoor",
    food_name: "Malai Chicken Tikka",
    description: "Cream, cardamom and white pepper, grilled over charcoal.",
    price: 16.5,
    tags: [],
  },
  {
    imgId: 108,
    category: "tandoor",
    food_name: "Zafraan Mixed Grill",
    description:
      "Chicken tikka, seekh kebab, lamb chop and king prawn, to share.",
    price: 28,
    tags: ["SIG"],
  },
  {
    imgId: 109,
    category: "tandoor",
    food_name: "Charred Lemon Tangri",
    description: "Drumsticks, burnt lemon, black salt and fresh coriander.",
    price: 15.5,
    tags: ["S"],
  },
  {
    imgId: 110,
    category: "curries",
    food_name: "Old Delhi Butter Chicken",
    description:
      "Charred chicken in tomato, butter, cream and dried fenugreek.",
    price: 18.5,
    tags: ["SIG"],
  },
  {
    imgId: 111,
    category: "curries",
    food_name: "Lamb Rogan Josh",
    description:
      "Slow-braised lamb shoulder, Kashmiri chilli and whole spices.",
    price: 21,
    tags: ["S"],
  },
  {
    imgId: 112,
    category: "curries",
    food_name: "Paneer Makhani",
    description: "Soft paneer in a silky tomato and cashew sauce.",
    price: 16,
    tags: ["V"],
  },
  {
    imgId: 113,
    category: "curries",
    food_name: "Palak Paneer",
    description: "Creamed spinach, garlic and cubes of fresh cottage cheese.",
    price: 15.5,
    tags: ["V"],
  },
  {
    imgId: 114,
    category: "curries",
    food_name: "Dal Tadka",
    description:
      "Yellow lentils tempered with cumin, garlic and smoked chilli.",
    price: 12.5,
    tags: ["VG"],
  },
  {
    imgId: 115,
    category: "curries",
    food_name: "Goan Prawn Curry",
    description: "King prawns, coconut, kokum and curry leaf.",
    price: 22.5,
    tags: ["S", "SIG"],
  },
  {
    imgId: 116,
    category: "curries",
    food_name: "Chicken Tikka Masala",
    description: "Tandoor-grilled chicken in a spiced onion and tomato gravy.",
    price: 18,
    tags: [],
  },
  {
    imgId: 117,
    category: "biryani",
    food_name: "Hyderabadi Lamb Biryani",
    description:
      "Saffron basmati layered with spiced lamb, sealed and slow-cooked.",
    price: 22,
    tags: ["SIG"],
  },
  {
    imgId: 118,
    category: "biryani",
    food_name: "Chicken Dum Biryani",
    description: "Fragrant basmati, caramelised onion and mint, with raita.",
    price: 19.5,
    tags: [],
  },
  {
    imgId: 119,
    category: "biryani",
    food_name: "Garden Vegetable Biryani",
    description: "Seasonal vegetables, saffron, rose water and fried onion.",
    price: 16.5,
    tags: ["V"],
  },
  {
    imgId: 120,
    category: "breads",
    food_name: "Butter Naan",
    description: "Leavened bread from the clay oven, brushed with butter.",
    price: 4,
    tags: ["V"],
  },
  {
    imgId: 121,
    category: "breads",
    food_name: "Garlic & Coriander Naan",
    description: "Roasted garlic, fresh coriander and sea salt.",
    price: 4.5,
    tags: ["V"],
  },
  {
    imgId: 122,
    category: "breads",
    food_name: "Laccha Paratha",
    description: "Flaky, layered whole-wheat bread.",
    price: 4.5,
    tags: ["VG"],
  },
  {
    imgId: 123,
    category: "desserts",
    food_name: "Gulab Jamun",
    description: "Warm milk dumplings in rose and cardamom syrup.",
    price: 8,
    tags: ["V"],
  },
  {
    imgId: 124,
    category: "desserts",
    food_name: "Saffron Phirni",
    description: "Chilled ground-rice pudding, saffron and pistachio.",
    price: 8.5,
    tags: ["V", "SIG"],
  },
  {
    imgId: 125,
    category: "desserts",
    food_name: "Motichoor Ladoo",
    description: "Tiny gram-flour pearls, ghee and melon seed.",
    price: 7.5,
    tags: ["V"],
  },
  {
    imgId: 126,
    category: "drinks",
    food_name: "Alphonso Mango Lassi",
    description: "Thick yoghurt, Alphonso mango and a pinch of cardamom.",
    price: 6,
    tags: ["V"],
  },
  {
    imgId: 127,
    category: "drinks",
    food_name: "Masala Chai",
    description: "Assam tea simmered with ginger, clove and cardamom.",
    price: 4.5,
    tags: ["V"],
  },
  {
    imgId: 128,
    category: "drinks",
    food_name: "Saffron Old Fashioned",
    description: "Bourbon, saffron syrup, orange bitters, smoked rosemary.",
    price: 13,
    tags: ["SIG"],
  },
  {
    imgId: 129,
    category: "drinks",
    food_name: "Rose & Hibiscus Sour",
    description: "Gin, hibiscus, rose water, lemon and a silky foam.",
    price: 12.5,
    tags: [],
  },
];

/**
 * Makes sure the demo restaurants exist with the fields the app relies on.
 * Safe to run on every start: it only fills in what is missing and never
 * touches users, orders or existing menu items.
 */
export const ensureDemoRestaurants = async () => {
  // Restaurants created before slugs existed: give the pizzeria its slug
  await prisma.restaurant.updateMany({
    where: { slug: null, email: "labella.pizza@example.com" },
    data: {
      slug: PIZZA_SLUG,
      tagline: "Wood fired, bold flavor",
      description:
        "Blistered crusts, stretchy mozzarella and toppings that taste like something.",
    },
  });

  const existing = await prisma.restaurant.findUnique({
    where: { slug: ZAFRAAN_SLUG },
  });
  if (existing) return false;

  const restaurant = await prisma.restaurant.create({ data: zafraan });
  await prisma.item.createMany({
    data: zafraanItems.map((item) => ({
      ...item,
      restaurantId: restaurant.id,
    })),
  });
  return true;
};
