// POST /api/comments: saves a comment, which is on the page at once.
import { addComment, json, openStore, readComment } from "../lib/comments.mjs";

export default async function handler(req, context) {
  const { origin, host } = new URL(req.url);
  const sender = req.headers.get("origin");
  if (sender && URL.canParse(sender) && new URL(sender).host !== host)
    return json({ error: "Kommentin voi lähettää vain reseptin sivulta." }, 403);

  const input = await req.json().catch(() => null);
  const { comment, error } = readComment(input);
  if (error) return json({ error }, 400);

  const slug = String(input.recipe ?? "");
  const page = `${origin}/blog/${encodeURIComponent(slug)}`;
  if (!slug || slug.length > 100 || !(await fetch(page, { method: "HEAD" })).ok)
    return json({ error: "Reseptiä ei löytynyt." }, 404);

  const saved = await addComment(openStore(context), slug, comment);
  if (!saved) return json({ error: "Kommentteja on tullut tänään paljon. Yritä huomenna." }, 429);
  return json({ comment: saved }, 201);
}

export const config = {
  path: "/api/comments",
  method: "POST",
  rateLimit: { windowLimit: 5, windowSize: 180, aggregateBy: ["ip", "domain"] },
};
