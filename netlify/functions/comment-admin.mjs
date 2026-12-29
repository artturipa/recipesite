// Only for the workflows of artturipa/recipe-inbox.
// GET /api/comments/admin?since=milliseconds: new comments of all recipes.
// DELETE /api/comments/admin?id=...: removes a comment.
import { json, listSince, openStore, removeComment } from "../lib/comments.mjs";
import { isInbox } from "../lib/github-auth.mjs";

export default async function handler(req, context) {
  if (!(await isInbox(req))) return json({ error: "Ei oikeutta." }, 401);
  const params = new URL(req.url).searchParams;
  const store = openStore(context);
  if (req.method === "DELETE") {
    const removed = await removeComment(store, params.get("id") ?? "");
    return removed ? json({ removed: true }) : json({ error: "Tunniste ei kelpaa." }, 400);
  }
  return json({ comments: await listSince(store, Number(params.get("since")) || 0) });
}

export const config = { path: "/api/comments/admin", method: ["GET", "DELETE"] };
