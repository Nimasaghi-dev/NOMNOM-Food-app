import plate1 from "../../img/zafraan/plate-1.webp";
import plate2 from "../../img/zafraan/plate-2.webp";
import plate3 from "../../img/zafraan/plate-3.webp";
import plate4 from "../../img/zafraan/plate-4.webp";
import plate5 from "../../img/zafraan/plate-5.webp";
import plate6 from "../../img/zafraan/plate-6.webp";

export const ZAFRAAN_SLUG = "zafraan";
export const ZAFRAAN_PATH = `/restaurants/${ZAFRAAN_SLUG}`;

// Courses in the order they appear on the menu. `imgId` is the dish photo
// used as the cover of the course.
export const COURSES = [
  {
    id: "small_plates",
    title: "Small Plates",
    note: "to begin the evening",
    blurb: "Chaat, kebabs and crisp pastry to share.",
    imgId: 103,
  },
  {
    id: "tandoor",
    title: "From the Tandoor",
    note: "clay oven & charcoal",
    blurb: "Smoky, charred, straight from the fire.",
    imgId: 108,
  },
  {
    id: "curries",
    title: "Curries",
    note: "slow-simmered",
    blurb: "Rich gravies built over hours, not minutes.",
    imgId: 110,
  },
  {
    id: "biryani",
    title: "Biryani",
    note: "sealed & slow-cooked",
    blurb: "Saffron basmati, layered and steamed.",
    imgId: 117,
  },
  {
    id: "breads",
    title: "Breads",
    note: "baked to order",
    blurb: "Blistered naan and flaky paratha.",
    imgId: 121,
  },
  {
    id: "desserts",
    title: "Desserts",
    note: "a sweet ending",
    blurb: "Rose, cardamom, pistachio, saffron.",
    imgId: 124,
  },
  {
    id: "drinks",
    title: "Drinks",
    note: "something to toast with",
    blurb: "Lassi, chai and spiced cocktails.",
    imgId: 128,
  },
];

export const TAGS = {
  V: "Vegetarian",
  VG: "Vegan",
  S: "Spicy",
};

export const PLATES = [
  { src: plate4, name: "Old Delhi Butter Chicken" },
  { src: plate6, name: "Palak Paneer" },
  { src: plate3, name: "Goan Prawn Curry" },
  { src: plate2, name: "Dal Tadka" },
  { src: plate5, name: "Chef's Tasting Plate" },
  { src: plate1, name: "Lamb Rogan Josh" },
];

export const RIBBON = [
  "Saffron",
  "Smoke",
  "Cardamom",
  "Charcoal",
  "Rose",
  "Clay oven",
  "Slow time",
  "Gathering",
];

export const STATS = [
  { value: 29, label: "Dishes on the menu" },
  { value: 48, suffix: "h", label: "Marinade on the grills" },
  { value: 14, label: "Spices ground each morning" },
  { value: 1, label: "Clay oven, always lit" },
];

export const KITCHEN_NOTES = [
  {
    text: "We grind our spices every morning. What you smell at the door was whole seed a few hours ago.",
    by: "The spice room",
  },
  {
    text: "A biryani is sealed with dough and left alone. The patience is the recipe.",
    by: "The rice station",
  },
  {
    text: "The tandoor runs close to four hundred degrees. Ninety seconds is all a naan needs.",
    by: "The clay oven",
  },
  {
    text: "Our butter chicken sauce simmers for six hours before it ever meets the chicken.",
    by: "The curry pass",
  },
];

/** Label for a dish in a signature card, e.g. "From the Tandoor". */
export const courseTitle = (id) =>
  COURSES.find((course) => course.id === id)?.title || "";
