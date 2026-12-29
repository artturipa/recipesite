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
- `npm run build` writes the finished site to `out/` as static files. The only server code is the comments in `netlify/functions`.
- Netlify Image CDN resizes the images on the live site. Locally the original images are used.

## Structure

- `lib/recipes.js` reads the recipes at build time and resolves image links. A broken image link does not break the page: the build logs a `[recipes]` warning and the site shows another image or an illustration.
- `lib/parse-recipe.js` reads the metadata from front matter or `meta.json`.
- `lib/recipe-data.js` finds the ingredients and steps for search engines (schema.org Recipe). It needs the headings `Kaupasta mukaan` and `Valmistus`. The build logs a warning if they are missing.
- `lib/site.js` has the site name, the GoatCounter code (visitor statistics) and the Google Search Console code.
- `components/CookingMode.js` is the full-screen view with large text and tick boxes. It keeps the screen on.
- `scripts/sitemap.mjs` writes `sitemap.xml` and `robots.txt` after the build.
- `components/Comments.js` shows the comments and the form. `netlify/functions` saves and lists them, and `netlify/lib/comments.mjs` has the rules.
- `pages/tietosuoja.js` is the privacy notice. Update it if the site starts to collect something new.
- `lib/format.js` formats dates and picks the illustration by recipe title.
- `public/images/placeholders` has the illustrations. The JPG versions are for search engines and link previews.

## Comments

A comment is on the page as soon as it is sent. Comments are stored in Netlify Blobs, so they do not start a new build. Previews have their own store. Locally the form shows, but sending needs Netlify.

Against spam: a hidden field, a question, no links or email addresses, 1,000 characters, 5 comments in 3 minutes from one address and 40 comments a day in total.

- **Change the question:** edit `COMMENT_QUESTION` in `lib/site.js` and the answers in `netlify/lib/comments.mjs`. This repository is public, so put secret answers in the Netlify environment variable `COMMENT_ANSWERS` (separated by commas).
- **Summary and removal:** the private `artturipa/recipe-inbox` repository sends a daily summary and removes comments. It calls `/api/comments/admin` with a GitHub Actions identity token, which `netlify/lib/github-auth.mjs` checks.

`npm test` runs the tests of the rules, the storage and the token check.
