export const REYHOON_SLUG = "reyhoon";
export const REYHOON_PATH = `/restaurants/${REYHOON_SLUG}`;
export const REYHOON_MENU_PATH = `${REYHOON_PATH}/menu`;

// Courses in the order they appear on the menu
export const COURSES = [
  {
    id: "mazeh",
    title: "mazeh",
    label: "To begin",
    note: "Small plates for the middle of the table.",
  },
  {
    id: "kabab",
    title: "kabab",
    label: "From the charcoal",
    note: "Grilled to order, served with saffron rice and grilled tomato.",
  },
  {
    id: "khoresh",
    title: "khoresh",
    label: "Slow stews",
    note: "Simmered for hours and served with steamed rice.",
  },
  {
    id: "polo",
    title: "polo",
    label: "Rice dishes",
    note: "Long-grain rice, steamed the Persian way.",
  },
  {
    id: "shirini",
    title: "shirini",
    label: "Sweets",
    note: "Saffron, rose water and pistachio.",
  },
  {
    id: "nooshidani",
    title: "nooshidani",
    label: "Drinks",
    note: "Cold sharbats, doogh and tea from the samovar.",
  },
];

// Dishes shown on the home page, by the photo id the API gives them
export const SIGNATURES = [
  { imgId: 205, course: "kabab" },
  { imgId: 209, course: "khoresh" },
  { imgId: 213, course: "polo" },
  { imgId: 218, course: "shirini" },
];

export const HOURS = [
  ["Tuesday to Thursday", "17:00 – 22:30"],
  ["Friday & Saturday", "12:00 – 23:30"],
  ["Sunday", "12:00 – 22:00"],
];
