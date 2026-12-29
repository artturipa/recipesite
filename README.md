# lihaajaperunaa.net

Next.js site for the recipes in [artturipa/recipes](https://github.com/artturipa/recipes). Netlify builds it on every push to either repository. See the recipes repository for how to add a recipe.

## Run locally

```sh
npm ci
npm run preview   # recipes from ../recipes, including uncommitted changes
npm run dev       # recipes from GitHub
```

Open http://localhost:3000. With `npm run preview`, reload the page to see an edited recipe.

- `GITHUB_API_KEY` is optional locally. It raises the GitHub API rate limit.
- `npm run build` writes the finished site to `out/` as static files. There is no server code.
- Netlify Image CDN resizes the images on the live site. Locally the original images are used.

## Structure

- `lib/recipes.js` reads the recipes at build time and resolves image links. A broken image link does not break the page: the build logs a `[recipes]` warning and the site shows another image or an illustration.
- `lib/parse-recipe.js` reads the metadata from front matter or `meta.json`.
- `lib/recipe-data.js` finds the ingredients and steps for search engines (schema.org Recipe). It needs the headings `Kaupasta mukaan` and `Valmistus`. The build logs a warning if they are missing.
- `lib/site.js` has the site name, the GoatCounter code (visitor statistics) and the Google Search Console code.
- `components/CookingMode.js` is the full-screen view with large text and tick boxes. It keeps the screen on.
- `scripts/sitemap.mjs` writes `sitemap.xml` and `robots.txt` after the build.
- `lib/format.js` formats dates and picks the illustration by recipe title.
- `public/images/placeholders` has the illustrations. The JPG versions are for search engines and link previews.
