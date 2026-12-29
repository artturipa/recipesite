// On Netlify, images go through Netlify Image CDN. The image function of the old Next.js plugin
// does not run on Node 24. Locally this is undefined, so next/image uses its own optimizer.
export const imageLoader = process.env.USE_NETLIFY_IMAGES
  ? ({ src, width, quality }) =>
      `/.netlify/images?url=${encodeURIComponent(src)}&w=${width}&q=${
        quality || 75
      }`
  : undefined;
