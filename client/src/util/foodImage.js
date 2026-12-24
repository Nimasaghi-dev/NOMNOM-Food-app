// Resolves a menu item's `imgId` (from the API) to its bundled photo.
let images = null;

const loadImages = () => {
  const map = {};
  try {
    // webpack-only API; unavailable in Jest, where we simply return no image
    const context = require.context("../img", false, /\.jpg$/);
    context.keys().forEach((key) => {
      const mod = context(key);
      map[key] = mod.default || mod;
    });
  } catch (error) {
    // no bundled images available in this environment
  }
  return map;
};

export const foodImage = (imgId) => {
  if (!images) images = loadImages();
  return images[`./${imgId}.jpg`] || null;
};
