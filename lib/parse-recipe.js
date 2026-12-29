// Splits optional front matter ("---" block with "key: value" lines) from the Markdown.
function splitFrontMatter(markdown) {
  const text = markdown.replace(/^\uFEFF/, "").replace(/\r\n/g, "\n");
  const match = text.match(/^---\n([\s\S]*?)\n---(?:\n|$)/);
  if (!match) return { data: {}, content: text };

  const data = {};
  for (const line of match[1].split("\n")) {
    const pair = line.match(/^\s*([A-Za-z]+)\s*:\s*(.*?)\s*$/);
    if (pair) data[pair[1]] = pair[2].replace(/^(["'])(.*)\1$/, "$2");
  }
  return { data, content: text.slice(match[0].length) };
}

function normaliseDate(value) {
  const match = String(value || "").match(/^(\d{4})-(\d{1,2})-0*(\d{1,2})$/);
  if (!match) return null;
  const [, year, month, day] = match;
  const iso = `${year}-${month.padStart(2, "0")}-${day.padStart(2, "0")}`;
  const parsed = new Date(iso);
  const valid = !isNaN(parsed) && parsed.toISOString().startsWith(iso);
  return valid ? iso : null;
}

// Metadata comes from front matter, from meta.json (older recipes), or both.
// Front matter wins.
export function parseRecipe({ markdown, metaJson, slug }) {
  const { data, content } = splitFrontMatter(markdown);
  const meta = { ...(metaJson ? JSON.parse(metaJson) : {}), ...data };
  const fallbackTitle = slug.replace(/[_-]+/g, " ");

  return {
    title:
      meta.title || fallbackTitle[0].toUpperCase() + fallbackTitle.slice(1),
    description: meta.description || "",
    categories: String(meta.categories || "")
      .split(",")
      .map((x) => x.trim())
      .filter(Boolean),
    date: normaliseDate(meta.publishDate),
    published: !/^(no|false|ei)$/i.test(String(meta.published ?? "yes").trim()),
    coverPic: meta.coverPic || null,
    content,
  };
}
