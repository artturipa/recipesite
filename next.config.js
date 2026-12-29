module.exports = {
  // Every page is static. The build writes plain files to out/, so no server functions are needed.
  output: "export",
  // Do not let `next dev` write an AGENTS.md file.
  agentRules: false,
  // One worker reads the recipes once. Every worker would otherwise make its own GitHub API requests.
  experimental: { cpus: 1, agentUpgrade: false },
  env: {
    // Netlify sets NETLIFY=true in its builds.
    USE_NETLIFY_IMAGES: process.env.NETLIFY ? "1" : "",
  },
  images: {
    loader: "custom",
    loaderFile: "./lib/image-loader.js",
  },
};
