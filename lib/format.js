// "2025-12-06" -> "6.12.2025". No Date or locale use, so server and browser always agree.
export function formatDate(iso) {
  const [year, month, day] = iso.split("-").map(Number);
  return `${day}.${month}.${year}`;
}

const PLACEHOLDERS = [
  [/laatikko|vuoka|gratiini|lasagne/i, "vuoka"],
  [/pasta|spagetti|gnocc|nuudeli/i, "pasta"],
  [/kana|broileri/i, "kana"],
];

// Illustration for recipes without a photo, picked by the recipe title.
export function placeholderFor(title) {
  const match = PLACEHOLDERS.find(([pattern]) => pattern.test(title));
  return `/images/placeholders/${match ? match[1] : "ruoka"}.svg`;
}
