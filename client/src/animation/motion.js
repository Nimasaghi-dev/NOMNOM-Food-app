import { useLayoutEffect } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { MotionPathPlugin } from "gsap/MotionPathPlugin";

// ScrollTrigger needs a real browser (matchMedia); skip it in jsdom tests
if (typeof window !== "undefined" && typeof window.matchMedia === "function") {
  gsap.registerPlugin(ScrollTrigger, MotionPathPlugin);
}

/**
 * Animations only run in a real browser that has not asked for reduced
 * motion. In jsdom (tests) and for reduced-motion users every element simply
 * renders in its final state, because all "from" states are set by GSAP and
 * never by CSS.
 */
export const canAnimate = () =>
  typeof window !== "undefined" &&
  typeof window.matchMedia === "function" &&
  typeof window.ResizeObserver !== "undefined" &&
  !window.matchMedia("(prefers-reduced-motion: reduce)").matches;

// Shared smooth-scroll instance (set by <SmoothScroll />)
let lenis = null;
export const setLenis = (instance) => {
  lenis = instance;
};
export const getLenis = () => lenis;

export const lockScroll = (locked) => {
  if (typeof document === "undefined") return;
  document.body.style.overflow = locked ? "hidden" : "";
  if (lenis) {
    if (locked) lenis.stop();
    else lenis.start();
  }
};

/**
 * Runs a GSAP setup function scoped to `scopeRef` and reverts everything it
 * created on unmount (safe under React StrictMode double-invocation).
 */
export const useGsap = (setup, scopeRef, deps = []) => {
  useLayoutEffect(() => {
    if (!canAnimate() || !scopeRef.current) return undefined;
    const ctx = gsap.context(setup, scopeRef);
    return () => ctx.revert();
  }, deps);
};

/**
 * Standard scroll-in reveals, driven by data attributes so pages stay
 * declarative:
 *   [data-split]   headings split into chars → letters drop in
 *   [data-pop]     stickers / mascots → pop with overshoot
 *   [data-rise]    paragraphs, buttons, cards → fade up
 *   [data-wave]    wave dividers → squash/stretch while scrolling past
 *   [data-speed]   parallax (value = distance multiplier)
 */
export const revealAll = (root) => {
  const q = gsap.utils.selector(root);

  q("[data-split]").forEach((el) => {
    const chars = el.querySelectorAll(".split-char");
    if (!chars.length) return;
    gsap.from(chars, {
      yPercent: 110,
      rotate: () => gsap.utils.random(-14, 14),
      opacity: 0,
      duration: 0.75,
      ease: "back.out(1.7)",
      stagger: { each: 0.028, from: "start" },
      scrollTrigger: { trigger: el, start: "top 88%", once: true },
    });
  });

  q("[data-pop]").forEach((el) => {
    gsap.from(el, {
      scale: 0,
      rotate: -25,
      opacity: 0,
      duration: 0.8,
      ease: "back.out(2.2)",
      delay: parseFloat(el.dataset.pop) || 0,
      scrollTrigger: { trigger: el, start: "top 92%", once: true },
    });
  });

  q("[data-rise]").forEach((el) => {
    gsap.from(el, {
      y: 50,
      opacity: 0,
      duration: 0.9,
      ease: "power3.out",
      delay: parseFloat(el.dataset.rise) || 0,
      scrollTrigger: { trigger: el, start: "top 92%", once: true },
    });
  });

  q("[data-wave]").forEach((el) => {
    gsap.fromTo(
      el,
      { scaleY: 1.5 },
      {
        scaleY: 0.55,
        ease: "none",
        scrollTrigger: {
          trigger: el,
          start: "top bottom",
          end: "bottom top",
          scrub: 0.6,
        },
      },
    );
  });

  q("[data-speed]").forEach((el) => {
    const speed = parseFloat(el.dataset.speed) || 0;
    const spin = parseFloat(el.dataset.spin) || 0;
    gsap.fromTo(
      el,
      { y: () => speed * 160, rotate: -spin },
      {
        y: () => speed * -160,
        rotate: spin,
        ease: "none",
        scrollTrigger: {
          trigger: el.parentElement,
          start: "top bottom",
          end: "bottom top",
          scrub: 0.8,
          invalidateOnRefresh: true,
        },
      },
    );
  });
};

export { gsap, ScrollTrigger };
