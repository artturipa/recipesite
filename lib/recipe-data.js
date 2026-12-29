// Finds the ingredients, the steps and the servings in the Markdown, and describes the recipe
// for search engines (https://developers.google.com/search/docs/appearance/structured-data/recipe).
import { lexer } from "marked";
import { AUTHORS, SITE_URL } from "./site";

const INGREDIENTS = /kaupasta|ainekset|ostoslista/i;
const STEPS = /valmist|ohje/i;
const NUMBERS = {
  yhdelle: 1, kahdelle: 2, kolmelle: 3, neljälle: 4, viidelle: 5, kuudelle: 6,
  seitsemälle: 7, kahdeksalle: 8, yhdeksälle: 9, kymmenelle: 10,
};

function plain(tokens = []) {
  return tokens
    .map((t) => {
      if (t.type === "list" || t.type === "image") return "";
      return t.tokens ? plain(t.tokens) : t.text ?? "";
    })
    .join("")
    .replace(/\s+/g, " ")
    .trim();
}

// The items of a list. An item that has its own list is only a heading for it.
const leaves = (list) =>
  list.items.flatMap((item) => {
    const inner = item.tokens.filter((t) => t.type === "list");
    return inner.length ? inner.flatMap(leaves) : [plain(item.tokens)];
  });

export function readContent(markdown) {
  const result = { ingredients: [], steps: [], servings: null };
  let section = null;
  let depth = 0;
  for (const token of lexer(markdown)) {
    if (token.type === "heading") {
      const next = INGREDIENTS.test(token.text) ? "ingredients" : STEPS.test(token.text) ? "steps" : null;
      if (next || token.depth <= depth) {
        section = next;
        depth = token.depth;
      }
      if (next === "ingredients") {
        const note = token.text.match(/\(([^)]*)\)/)?.[1] ?? "";
        const word = Object.keys(NUMBERS).find((x) => note.includes(x));
        result.servings = word ? NUMBERS[word] : Number(note.match(/\d+/)?.[0]) || null;
      }
    } else if (section && token.type === "list") {
      result[section].push(...leaves(token).filter(Boolean));
    }
  }
  return result;
}

// Short descriptions get the main ingredients after them: "Hyvä herkku! Ainekset: ..."
export function metaDescription(recipe, { ingredients }) {
  const names = ingredients.map((x) => x.replace(/\([^)]*\)/g, "").replace(/^\+\s*/, "").replace(/\s+/g, " ").trim());
  let text = recipe.description.trim();
  if (text && !/[.!?)]$/.test(text)) text += ".";
  let list = "";
  for (const name of names) {
    const longer = list ? `${list}, ${name}` : name;
    if (`${text} Ainekset: ${longer}.`.length > 155) break;
    list = longer;
  }
  return list ? `${text} Ainekset: ${list}.`.trim() : text;
}

export function toJsonLd(recipe, { ingredients, steps, servings }, { description, image }) {
  if (!ingredients.length || !steps.length) return null;
  return {
    "@context": "https://schema.org",
    "@type": "Recipe",
    name: recipe.title,
    description,
    image: [image],
    author: AUTHORS.map((name) => ({ "@type": "Person", name })),
    inLanguage: "fi",
    mainEntityOfPage: `${SITE_URL}/blog/${encodeURIComponent(recipe.slug)}`,
    ...(recipe.date && { datePublished: recipe.date }),
    ...(recipe.categories.length && { recipeCategory: recipe.categories.join(", ") }),
    ...(servings && { recipeYield: `${servings}` }),
    recipeIngredient: ingredients,
    recipeInstructions: steps.map((text) => ({ "@type": "HowToStep", text })),
  };
}
