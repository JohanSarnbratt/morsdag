export const WORD_LENGTH = 5;

export function normalizeGuess(input) {
  return input
    .toUpperCase()
    .replace(/[^A-Z\u00c5\u00c4\u00d6]/g, "")
    .slice(0, WORD_LENGTH);
}

export function evaluateGuess(guess, target) {
  const statuses = new Array(WORD_LENGTH).fill("absent");
  const targetChars = target.split("");
  const guessChars = guess.split("");

  // First pass: exact matches.
  for (let i = 0; i < WORD_LENGTH; i += 1) {
    if (guessChars[i] === targetChars[i]) {
      statuses[i] = "correct";
      targetChars[i] = null;
      guessChars[i] = null;
    }
  }

  // Second pass: letter exists in another slot.
  for (let i = 0; i < WORD_LENGTH; i += 1) {
    if (!guessChars[i]) {
      continue;
    }

    const index = targetChars.indexOf(guessChars[i]);
    if (index !== -1) {
      statuses[i] = "present";
      targetChars[index] = null;
    }
  }

  return statuses;
}

export function isWinning(statuses) {
  return statuses.every((status) => status === "correct");
}

