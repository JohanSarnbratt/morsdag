// Ordlista med möjliga målord – ett per dag väljs baserat på dagens datum.
// Alla ord måste vara exakt 5 bokstäver.
export const TARGET_WORDS = [
  "MAMMA",   // 5
  "LYCKA",   // 5
  "BEBIS",   // 5
  "KRAMA",   // 5
  "TRYGG",   // 5
  "ÄLDRE",   // 5
  "SNÄLL",   // 5
  "POJKE",   // 5
  "LITEN",   // 5
  "FAMLA",   // 5
  "SKRYT",   // 5
  "FRÖJD",   // 5 – poetic word for joy (note: 5 letters)
  "DANSA",   // 5
  "PUSTA",   // 5
  "TROSA",   // 5
  "NALLE",
  "BLÖJA",
  "VAGGA",
  "MJÖLK",
  "POTTA",
];

/**
 * Returns a stable word for the given date.
 * Uses the number of days since a fixed epoch so the same word
 * is shown to everyone on the same calendar day.
 */
export function getWordForDate(date = new Date()) {
  const epoch = new Date("2026-01-01T00:00:00Z");
  const msPerDay = 86_400_000;
  const dayIndex = Math.floor((date - epoch) / msPerDay);
  return TARGET_WORDS[((dayIndex % TARGET_WORDS.length) + TARGET_WORDS.length) % TARGET_WORDS.length];
}


