import { useEffect, useRef } from "react";
import { useLocation } from "react-router-dom";
import { LA_BELLA_MENU_PATH } from "../util/routes";
import Lenis from "lenis";
import { canAnimate, gsap, ScrollTrigger, setLenis, getLenis } from "./motion";

/**
 * Sets up Lenis smooth scrolling (synced with GSAP's ticker so ScrollTrigger
 * stays in step) and resets the scroll position on every route change.
 */
const SmoothScroll = () => {
  const { pathname } = useLocation();

  useEffect(() => {
    if (!canAnimate()) return undefined;

    const lenis = new Lenis({ lerp: 0.1, anchors: true });
    setLenis(lenis);
    lenis.on("scroll", ScrollTrigger.update);

    const tick = (time) => lenis.raf(time * 1000);
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);

    // Images and web fonts change layout after first paint
    const refresh = () => ScrollTrigger.refresh();
    window.addEventListener("load", refresh);
    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(refresh).catch(() => {});
    }

    return () => {
      window.removeEventListener("load", refresh);
      gsap.ticker.remove(tick);
      lenis.destroy();
      setLenis(null);
    };
  }, []);

  const previousPath = useRef(pathname);

  useEffect(() => {
    // Switching between menu categories should not jump back to the top
    const withinMenu =
      previousPath.current.startsWith(LA_BELLA_MENU_PATH) &&
      pathname.startsWith(LA_BELLA_MENU_PATH);
    const changed = previousPath.current !== pathname;
    previousPath.current = pathname;
    if (changed && withinMenu) return;

    const lenis = getLenis();
    if (lenis) {
      lenis.scrollTo(0, { immediate: true, force: true });
    } else if (typeof window !== "undefined" && canAnimate()) {
      window.scrollTo(0, 0);
    }
  }, [pathname]);

  return null;
};

export default SmoothScroll;
