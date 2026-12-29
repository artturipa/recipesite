// Hosts that Netlify Image CDN may read. Keep in step with remote_images in netlify.toml.
const OPTIMIZED = /^(\/(?!images\/)|https:\/\/(raw\.githubusercontent|images\.unsplash)\.com\/)/;

export const canOptimize = (src) => OPTIMIZED.test(src);

// On Netlify, Netlify Image CDN resizes the images.
// Locally the original image is used. The width is there only because next/image expects it.
export default function imageLoader({ src, width, quality }) {
  return process.env.USE_NETLIFY_IMAGES
    ? `/.netlify/images?url=${encodeURIComponent(src)}&w=${width}&q=${quality || 75}`
    : `${src}?w=${width}`;
}
