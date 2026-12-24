// Lenis ships ESM only and needs a real browser; tests never smooth-scroll.
class Lenis {
  on() {}
  raf() {}
  start() {}
  stop() {}
  scrollTo() {}
  destroy() {}
}

module.exports = Lenis;
module.exports.default = Lenis;
