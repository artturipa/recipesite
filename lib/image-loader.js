// On Netlify, Netlify Image CDN resizes the images. Allowed hosts are in netlify.toml.
// Locally the original image is used. The width is there only because next/image expects it.
export default function imageLoader({ src, width, quality }) {
  return process.env.USE_NETLIFY_IMAGES
    ? `/.netlify/images?url=${encodeURIComponent(src)}&w=${width}&q=${quality || 75}`
    : `${src}?w=${width}`;
}
