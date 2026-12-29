// GET /api/comments?recipe=slug: the comments of one recipe, oldest first.
import { json, listForRecipe, openStore } from "../lib/comments.mjs";

export default async function handler(req, context) {
  const slug = new URL(req.url).searchParams.get("recipe");
  if (!slug || slug.length > 100) return json({ error: "Resepti puuttuu." }, 400);
  return json({ comments: await listForRecipe(openStore(context), slug) });
}

export const config = { path: "/api/comments", method: "GET" };
