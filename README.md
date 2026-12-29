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
- `lib/format.js` formats dates and picks the illustration by recipe title.
- `public/images/placeholders` has the illustrations.
