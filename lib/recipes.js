// Build-time access to the recipes repository. Only use from getStaticProps / getStaticPaths.
import fs from "fs";
import path from "path";
import axios from "axios";
import { parseRecipe } from "./parse-recipe";

const REPO = "artturipa/recipes";
const BRANCH = "master";
const RAW_ROOT = `https://raw.githubusercontent.com/${REPO}/`;
const IMAGE = /\.(jpe?g|png|webp|gif|avif)$/i;

const encodePath = (p) => p.split("/").map(encodeURIComponent).join("/");

// Reads the recipes from GitHub. Files are read by commit SHA, because raw.githubusercontent.com
// caches branch URLs for minutes and a build started by a push could get the old content.
async function githubSource() {
  const key = process.env.GITHUB_API_KEY;
  const headers = key ? { Authorization: `Bearer ${key}` } : {};
  const api = `https://api.github.com/repos/${REPO}`;

  const { data: commit } = await axios.get(`${api}/commits/${BRANCH}`, {
    headers,
  });
  const { data } = await axios.get(
    `${api}/git/trees/${commit.sha}?recursive=1`,
    { headers }
  );
  const base = `${RAW_ROOT}${commit.sha}/`;

  return {
    files: data.tree.filter((x) => x.type === "blob").map((x) => x.path),
    read: async (file) =>
      (
        await axios.get(base + encodePath(file), {
          responseType: "text",
          transformResponse: (body) => body,
        })
      ).data,
    imageUrl: (file) => base + encodePath(file),
  };
}

// Reads the recipes from a local folder (RECIPES_DIR), so they can be previewed before a commit.
function localSource(dir) {
  const files = fs
    .readdirSync(dir, { withFileTypes: true })
    .filter((x) => x.isDirectory() && !/^[._]/.test(x.name))
    .flatMap((x) =>
      fs.readdirSync(path.join(dir, x.name)).map((f) => `${x.name}/${f}`)
    );

  return {
    files,
    read: async (file) => fs.readFileSync(path.join(dir, file), "utf8"),
    imageUrl: (file) => {
      const target = path.join(process.cwd(), "public", "_local", file);
      fs.mkdirSync(path.dirname(target), { recursive: true });
      fs.copyFileSync(path.join(dir, file), target);
      return "/_local/" + encodePath(file);
    },
  };
}

// Turns an image reference into a path in the recipes repository, or null for an external URL.
function toRepoPath(ref, folder) {
  if (ref.startsWith(RAW_ROOT)) {
    // Drop the branch name: <branch>/<folder>/<file>
    return decodeURIComponent(ref.slice(RAW_ROOT.length))
      .split("/")
      .slice(1)
      .join("/");
  }
  if (/^[a-z]+:/i.test(ref)) return null;
  return path.posix.join(folder, decodeURIComponent(ref));
}

async function isReachable(url) {
  try {
    const res = await axios.head(url, { timeout: 10000 });
    return /^image\//.test(res.headers["content-type"] || "");
  } catch (e) {
    return false;
  }
}

async function resolveImage(ref, folder, source) {
  const file = toRepoPath(ref, folder);
  if (file === null) return (await isReachable(ref)) ? ref : null;
  return source.files.includes(file) ? source.imageUrl(file) : null;
}

async function loadRecipe(slug, source) {
  const inFolder = source.files.filter((f) => f.startsWith(`${slug}/`));
  const metaFile = `${slug}/meta.json`;
  const recipe = parseRecipe({
    markdown: await source.read(`${slug}/blog.md`),
    metaJson: inFolder.includes(metaFile) ? await source.read(metaFile) : null,
    slug,
  });
  if (!recipe.published) return null;

  const warn = (msg) => console.warn(`[recipes] ${slug}: ${msg}`);
  if (!recipe.date) warn("publishDate is missing or not YYYY-MM-DD");

  // Images in the text: resolve relative paths, drop the ones that do not exist.
  const bodyImages = [];
  let content = recipe.content;
  for (const [tag, alt, ref] of content.matchAll(
    /!\[([^\]]*)\]\(\s*([^)\s]+)[^)]*\)/g
  )) {
    const url = await resolveImage(ref, slug, source);
    if (url) bodyImages.push(url);
    else warn(`image not found: ${ref}`);
    content = content.replace(tag, () => (url ? `![${alt}](${url})` : ""));
  }

  let cover = null;
  if (recipe.coverPic) {
    cover = await resolveImage(recipe.coverPic, slug, source);
    if (!cover) warn(`cover image not found: ${recipe.coverPic}`);
  }
  if (!cover) {
    // Prefer a file named "cover", then any image that the text does not already show.
    const images = inFolder.filter((f) => IMAGE.test(f));
    const file =
      images.find((f) => /cover/i.test(path.posix.basename(f))) ||
      images.find((f) => !bodyImages.includes(source.imageUrl(f)));
    if (file) cover = source.imageUrl(file);
  }

  return {
    slug,
    title: recipe.title,
    description: recipe.description,
    categories: recipe.categories,
    date: recipe.date,
    cover,
    content,
  };
}

async function loadAll() {
  const source = process.env.RECIPES_DIR
    ? localSource(path.resolve(process.env.RECIPES_DIR))
    : await githubSource();

  const slugs = source.files
    .filter((f) => /^[^/._][^/]*\/blog\.md$/.test(f))
    .map((f) => f.split("/")[0]);

  const recipes = await Promise.all(
    slugs.map((slug) =>
      loadRecipe(slug, source).catch((e) => {
        // A network error must fail the build. Otherwise recipes would vanish from the site.
        if (e.isAxiosError) throw e;
        console.error(`[recipes] ${slug}: skipped, ${e.message}`);
        return null;
      })
    )
  );

  return recipes
    .filter(Boolean)
    .sort(
      (a, b) =>
        (b.date || "").localeCompare(a.date || "") ||
        a.title.localeCompare(b.title, "fi")
    );
}

let cache;

export function getRecipes() {
  // In development always read again, so edits show up on reload.
  if (process.env.NODE_ENV === "development") return loadAll();
  if (!cache) cache = loadAll();
  return cache;
}
