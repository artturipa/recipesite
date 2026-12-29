// Writes sitemap.xml and robots.txt for the pages that the build made. Runs after "next build".
import fs from "node:fs";

const SITE_URL = "https://www.lihaajaperunaa.net";
const recipes = fs
  .readdirSync("out/blog")
  .filter((file) => file.endsWith(".html"))
  .map((file) => `/blog/${encodeURIComponent(file.slice(0, -5))}`)
  .sort();
const urls = ["/", ...recipes, "/tietosuoja"].map((path) => `  <url><loc>${SITE_URL}${path}</loc></url>`);

fs.writeFileSync(
  "out/sitemap.xml",
  `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.join("\n")}\n</urlset>\n`
);
fs.writeFileSync("out/robots.txt", `User-agent: *\nAllow: /\n\nSitemap: ${SITE_URL}/sitemap.xml\n`);
console.log(`sitemap.xml: ${urls.length} pages`);
