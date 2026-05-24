import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { resolve, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { evaluateGuess, isWinning, normalizeGuess } from "../src/logic.js";
import { TARGET_WORDS } from "../src/words.js";

const __dirname = dirname(fileURLToPath(import.meta.url));
const WORD_LIST_PATH = resolve(__dirname, "../data/SAOL13_AND_14_5bokstaver_sv.txt");

function run() {
  // --- Logic tests ---
  assert.equal(normalizeGuess("ma mm a!"), "MAMMA", "normalizeGuess should keep letters");

  const fullMatch = evaluateGuess("MAMMA", "MAMMA");
  assert.deepEqual(fullMatch, ["correct", "correct", "correct", "correct", "correct"]);
  assert.equal(isWinning(fullMatch), true, "isWinning should detect all-correct rows");

  const repeatedLetterHandling = evaluateGuess("MASSA", "MAMMA");
  assert.deepEqual(
    repeatedLetterHandling,
    ["correct", "correct", "absent", "absent", "correct"],
    "letter accounting should follow Wordle rules"
  );

  // --- Word list coverage test ---
  let wordListContent;
  try {
    wordListContent = readFileSync(WORD_LIST_PATH, "utf-8");
  } catch {
    console.error(
      `SKIP: Kan inte läsa ordlistan (${WORD_LIST_PATH}). ` +
      "Kör: grep -E '^[A-Za-zÅÄÖåäö]{5}$' data/SAOL13_AND_14.txt > data/SAOL13_AND_14_5bokstaver_sv.txt"
    );
    console.log("Övriga tester godkända (ordlistekontroll hoppades över).");
    return;
  }

  const allowedWords = new Set(
    wordListContent
      .split(/\r?\n/)
      .map((line) => normalizeGuess(line.trim()))
      .filter((w) => w.length === 5)
  );

  const missingWords = TARGET_WORDS.filter((word) => !allowedWords.has(word));

  assert.deepEqual(
    missingWords,
    [],
    `Följande ord i TARGET_WORDS saknas i ordlistan:\n  ${missingWords.join(", ")}`
  );

  console.log(`Alla ${TARGET_WORDS.length} målord finns i ordlistan. ✓`);
  console.log("Alla tester godkända.");
}

run();

