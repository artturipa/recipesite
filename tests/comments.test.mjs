import test from "node:test";
import assert from "node:assert/strict";
import { SignJWT, createLocalJWKSet, exportJWK, generateKeyPair } from "jose";
import {
  MAX_PER_DAY,
  addComment,
  listForRecipe,
  listSince,
  readComment,
  removeComment,
} from "../netlify/lib/comments.mjs";
import { isInbox } from "../netlify/lib/github-auth.mjs";

const ok = { name: "Maija", text: "Hyvää oli!", answer: "perunaa" };

function memoryStore() {
  const data = new Map();
  return {
    get: async (key) => (data.has(key) ? JSON.parse(data.get(key)) : null),
    setJSON: async (key, value) => void data.set(key, JSON.stringify(value)),
    delete: async (key) => void data.delete(key),
    list: async ({ prefix = "" } = {}) => ({
      blobs: [...data.keys()].filter((key) => key.startsWith(prefix)).map((key) => ({ key })),
    }),
  };
}

test("accepts ordinary comments", () => {
  for (const text of [
    "Hyvää oli!",
    "Tein 1.5 dl kermalla.Toimi hyvin, 5/5 :)",
    "Lapsi söi kaiken.Kiitos!",
    "Uuni 200 astetta, n.30 min. Suola/pippuri ok <3",
    "Perhe 👨‍👩‍👧 tykkäsi 🥔",
    "Eka rivi\n\nToka rivi",
  ])
    assert.equal(readComment({ ...ok, text }).comment?.text, text, text);
});

test("accepts the answer in different forms", () => {
  for (const answer of ["Perunaa", " perunaa! ", "Lihaa ja perunaa", "peruna"])
    assert.ok(readComment({ ...ok, answer }).comment, answer);
  for (const answer of ["", " ", "!", "lihaa", "lihaa ja", undefined, { a: 1 }])
    assert.match(readComment({ ...ok, answer }).error, /Vastaus/, String(answer));
});

test("refuses links, bots and wrong sizes", () => {
  for (const text of [
    "katso https://x.y",
    "www.spam.fi",
    "osta halpa-kauppa.com nyt",
    "spam．com",
    "sp\u200bam.c\u200bom",
    "bit.ly/abc",
    "<a href=x>",
    "[url=x]",
    "kirjoita a@b.fi",
  ])
    assert.match(readComment({ ...ok, text }).error, /linkkejä/, text);
  assert.match(readComment({ ...ok, name: "spam.com" }).error, /linkkejä/);
  assert.ok(readComment({ ...ok, extra: "x" }).error);
  assert.ok(readComment({ ...ok, name: "\u200b " }).error);
  assert.ok(readComment({ ...ok, name: "a".repeat(41) }).error);
  assert.ok(readComment({ ...ok, text: "a".repeat(1001) }).error);
  for (const input of [null, undefined, "x", 5, []]) assert.ok(readComment(input).error);
});

test("stores, lists and removes", async () => {
  const store = memoryStore();
  const now = Date.now();
  const first = await addComment(store, "keitto", { name: "A", text: "1" }, now - 2000);
  await addComment(store, "keitto", { name: "B", text: "2" }, now - 1000);
  await addComment(store, "keitto_2", { name: "C", text: "3" }, now);
  await addComment(store, "äiti/x", { name: "D", text: "4" }, now + 1);
  assert.deepEqual((await listForRecipe(store, "keitto")).map((c) => c.name), ["A", "B"]);
  assert.deepEqual((await listForRecipe(store, "äiti/x")).map((c) => c.name), ["D"]);
  assert.deepEqual((await listSince(store, now - 2000)).map((c) => c.slug), [
    "keitto",
    "keitto_2",
    "äiti/x",
  ]);
  assert.equal(await removeComment(store, "keitto/"), false);
  assert.equal(await removeComment(store, first.id), true);
  assert.deepEqual((await listForRecipe(store, "keitto")).map((c) => c.name), ["B"]);
});

test("stops at the daily limit and opens again the next day", async () => {
  const store = memoryStore();
  const now = Date.now();
  for (let i = 0; i < MAX_PER_DAY; i++) assert.ok(await addComment(store, "a", ok, now));
  assert.equal(await addComment(store, "b", ok, now), null);
  assert.ok(await addComment(store, "b", ok, now + 25 * 60 * 60 * 1000));
});

test("only the private repository gets in", async () => {
  const { publicKey, privateKey } = await generateKeyPair("RS256");
  const other = await generateKeyPair("RS256");
  const keys = createLocalJWKSet({ keys: [{ ...(await exportJWK(publicKey)), alg: "RS256", kid: "k" }] });
  const claims = {
    repository: "artturipa/recipe-inbox",
    repository_owner_id: "38935952",
    ref: "refs/heads/main",
  };
  const check = async (change = {}, { aud = "https://www.lihaajaperunaa.net", iss, exp, key } = {}) => {
    const token = await new SignJWT({ ...claims, ...change })
      .setProtectedHeader({ alg: "RS256", kid: "k" })
      .setIssuer(iss ?? "https://token.actions.githubusercontent.com")
      .setAudience(aud)
      .setExpirationTime(exp ?? "5m")
      .sign(key ?? privateKey);
    return isInbox(new Request("https://x", { headers: { authorization: `Bearer ${token}` } }), keys);
  };
  assert.equal(await check(), true);
  assert.equal(await check({ repository: "someone/recipe-inbox" }), false);
  assert.equal(await check({ repository_owner_id: "1" }), false);
  assert.equal(await check({ ref: "refs/heads/x" }), false);
  assert.equal(await check({}, { aud: "https://github.com/artturipa" }), false);
  assert.equal(await check({}, { iss: "https://evil" }), false);
  assert.equal(await check({}, { exp: Math.floor(Date.now() / 1000) - 60 }), false);
  assert.equal(await check({}, { key: other.privateKey }), false);
  assert.equal(await isInbox(new Request("https://x"), keys), false);
});
