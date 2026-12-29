// Rules and storage of the reader comments. Each comment is one entry in Netlify Blobs.
import { getStore } from "@netlify/blobs";
import { randomUUID } from "node:crypto";

export const MAX_NAME = 40;
export const MAX_TEXT = 1000;
// Stops a flood that gets past the other checks. Counts all recipes together.
export const MAX_PER_DAY = 40;

const DAY = 24 * 60 * 60 * 1000;
const ID = /^[^/]{1,300}\/\d{13}-[0-9a-f]{8}$/;

// This repository is public. For a question that only friends can answer, set the accepted
// answers in the Netlify environment variable COMMENT_ANSWERS, separated by commas.
const ANSWERS = (process.env.COMMENT_ANSWERS || "perunaa,peruna,perunat,perunoita").split(",");

// Previews share the storage of the live site, so they get a store of their own.
export function openStore(context) {
  const live = context.deploy?.context === "production";
  return getStore({ name: live ? "comments" : "comments-preview", consistency: "strong" });
}

// Removes invisible and control characters that could hide or reorder text.
function clean(value) {
  return String(value ?? "")
    .normalize("NFKC")
    .replace(/\r\n?/g, "\n")
    .replace(/[^\P{C}\n\u200d]/gu, "")
    .replace(/[^\S\n]+/g, " ")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}

const LINK =
  /:\/\/|www\.|<\/?[a-z]|\[(url|link)|\S@\S+\.\S|[\w-]\.(com|net|org|info|biz|io|ru|cn|xyz|top|shop|store|online|site|club|link|app|dev|fi|se|eu|de|uk)(?![\p{L}\p{N}])|[\w-]\.[a-z]{2,}\/\S/iu;

const simplify = (value) => clean(value).toLowerCase().replace(/[^\p{L}\p{N}]+/gu, " ").trim();

function answerIsRight(answer) {
  const given = simplify(answer).replace(/^lihaa ja /, "");
  return ANSWERS.some((right) => simplify(right) === given && given);
}

// Returns { comment } or { error }, a message for the reader.
export function readComment(input) {
  const name = clean(input?.name).replace(/\n+/g, " ");
  const text = clean(input?.text);
  // The page hides this field from people, so only a bot fills it in.
  if (input?.extra) return { error: "Kommenttia ei voitu lähettää." };
  if (!name || !text) return { error: "Kirjoita nimi ja kommentti." };
  if (name.length > MAX_NAME) return { error: `Nimessä voi olla enintään ${MAX_NAME} merkkiä.` };
  if (text.length > MAX_TEXT)
    return { error: `Kommentissa voi olla enintään ${MAX_TEXT} merkkiä.` };
  if (LINK.test(name) || LINK.test(text))
    return { error: "Kommentissa ei voi olla linkkejä eikä sähköpostiosoitteita." };
  if (!answerIsRight(input.answer)) return { error: "Vastaus kysymykseen ei ole oikein." };
  return { comment: { name, text } };
}

const timeOf = (id) => Number(id.slice(id.lastIndexOf("/") + 1).split("-")[0]);
const folder = (slug) => `${encodeURIComponent(slug)}/`;

async function readAll(store, ids) {
  const items = await Promise.all(
    ids.map(async (id) => {
      const comment = await store.get(id, { type: "json" });
      return comment && { id, at: new Date(timeOf(id)).toISOString(), ...comment };
    })
  );
  return items.filter(Boolean).sort((a, b) => timeOf(a.id) - timeOf(b.id));
}

export async function listForRecipe(store, slug) {
  const { blobs } = await store.list({ prefix: folder(slug) });
  return readAll(store, blobs.map((blob) => blob.key));
}

export async function listSince(store, since) {
  const { blobs } = await store.list();
  const items = await readAll(
    store,
    blobs.map((blob) => blob.key).filter((id) => ID.test(id) && timeOf(id) > since)
  );
  return items.map((item) => ({ ...item, slug: decodeURIComponent(item.id.split("/")[0]) }));
}

// Returns the saved comment, or null when the daily limit is full.
export async function addComment(store, slug, comment, now = Date.now()) {
  const { blobs } = await store.list();
  if (blobs.filter((blob) => timeOf(blob.key) > now - DAY).length >= MAX_PER_DAY) return null;
  const id = `${folder(slug)}${now}-${randomUUID().slice(0, 8)}`;
  await store.setJSON(id, comment);
  return { id, at: new Date(now).toISOString(), ...comment };
}

export async function removeComment(store, id) {
  if (!ID.test(id)) return false;
  await store.delete(id);
  return true;
}

export const json = (body, status = 200) =>
  Response.json(body, { status, headers: { "Cache-Control": "no-store" } });
