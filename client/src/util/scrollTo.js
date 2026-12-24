import { getLenis } from "../animation/motion";

/** Smoothly scrolls to the element with this id. False when it is not on the page. */
export const scrollToId = (id, offset = -90) => {
  const target = document.getElementById(id);
  if (!target) return false;
  const lenis = getLenis();
  if (lenis) lenis.scrollTo(target, { offset });
  else target.scrollIntoView({ behavior: "smooth" });
  return true;
};
