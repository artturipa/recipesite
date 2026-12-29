module.exports = {
  env: {
    // Netlify sets NETLIFY=true in its builds.
    USE_NETLIFY_IMAGES: process.env.NETLIFY ? "1" : "",
  },
  images: {
    // Used locally. Keep in step with remote_images in netlify.toml.
    domains: ["raw.githubusercontent.com", "images.unsplash.com"],
  },
};
