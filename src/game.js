import { WORD_LENGTH, evaluateGuess, isWinning, normalizeGuess } from "./logic.js";
import { getWordForDate } from "./words.js";

const TARGET_WORD = getWordForDate();
const WORD_LIST_PATH = "data/SAOL13_AND_14_5bokstaver_sv.txt";

// localStorage key for today's saved state.
function todayKey() {
  const d = new Date();
  return `morsdag-${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`;
}

function saveState(guesses, statuses, over) {
  try {
    localStorage.setItem(todayKey(), JSON.stringify({ guesses, statuses, over }));
  } catch (_) { /* private browsing silently fails */ }
}

function loadState() {
  try {
    const raw = localStorage.getItem(todayKey());
    return raw ? JSON.parse(raw) : null;
  } catch (_) {
    return null;
  }
}
const MAX_GUESSES = 6;
const KEY_ROWS = [
  ["Q", "W", "E", "R", "T", "Y", "U", "I", "O", "P", "Å"],
  ["A", "S", "D", "F", "G", "H", "J", "K", "L", "Ö", "Ä"],
  ["ENTER", "Z", "X", "C", "V", "B", "N", "M", "BACKSPACE"]
];
const STATUS_PRIORITY = { absent: 0, present: 1, correct: 2 };

const board = document.getElementById("board");
const keyboard = document.getElementById("keyboard");
const message = document.getElementById("message");
const endDialog = document.getElementById("end-dialog");
const endDialogTitle = document.getElementById("end-dialog-title");
const endDialogText = document.getElementById("end-dialog-text");
const closeDialogButton = document.getElementById("close-dialog");

let row = 0;
let currentGuess = "";
let isOver = false;
const tileGrid = [];
const keyStatuses = new Map();
let allowedWords = new Set([TARGET_WORD]);
let hasWordList = false;

async function loadAllowedWords() {
  try {
    const response = await fetch(WORD_LIST_PATH, { cache: "no-store" });
    if (!response.ok) {
      allowedWords = new Set([TARGET_WORD]);
      hasWordList = false;
      return;
    }

    const fileContent = await response.text();
    const words = new Set();
    for (const line of fileContent.split(/\r?\n/)) {
      const normalized = normalizeGuess(line.trim());
      if (normalized.length === WORD_LENGTH) {
        words.add(normalized);
      }
    }

    words.add(TARGET_WORD);
    allowedWords = words;
    hasWordList = true;
  } catch (error) {
    // Keep a minimal fallback so the game still runs if the dictionary file is missing.
    allowedWords = new Set([TARGET_WORD]);
    hasWordList = false;
  }
}

function buildBoard() {
  board.innerHTML = "";
  tileGrid.length = 0;

  for (let r = 0; r < MAX_GUESSES; r += 1) {
    const rowElement = document.createElement("div");
    rowElement.className = "row";

    const tiles = [];
    for (let c = 0; c < WORD_LENGTH; c += 1) {
      const tile = document.createElement("div");
      tile.className = "tile";
      rowElement.append(tile);
      tiles.push(tile);
    }

    board.append(rowElement);
    tileGrid.push(tiles);
  }
}

function keyLabel(key) {
  if (key === "ENTER") return "Enter";
  if (key === "BACKSPACE") return "Radera";
  return key;
}

function buildKeyboard() {
  keyboard.innerHTML = "";

  for (const rowKeys of KEY_ROWS) {
    const rowElement = document.createElement("div");
    rowElement.className = "keyboard-row";

    for (const key of rowKeys) {
      const button = document.createElement("button");
      button.type = "button";
      button.className = "key";
      if (key === "ENTER" || key === "BACKSPACE") {
        button.classList.add("wide");
      }

      button.textContent = keyLabel(key);
      button.dataset.key = key;
      button.addEventListener("click", () => handleKey(key));
      rowElement.append(button);
    }

    keyboard.append(rowElement);
  }
}

function setMessage(text) {
  message.textContent = text;
}

function closeEndDialog() {
  if (!endDialog) {
    return;
  }

  if (typeof endDialog.close === "function" && endDialog.open) {
    endDialog.close();
  }

  endDialog.classList.remove("is-open");
  endDialog.removeAttribute("open");
}

function showEndDialog(title, text) {
  if (!endDialog || !endDialogTitle || !endDialogText) {
    return;
  }

  endDialogTitle.textContent = title;
  endDialogText.textContent = text;

  if (typeof endDialog.showModal === "function") {
    try {
      if (!endDialog.open) {
        endDialog.showModal();
      }
      return;
    } catch (error) {
      // Fallback for environments where modal dialogs are restricted.
    }
  }

  endDialog.setAttribute("open", "");
  endDialog.classList.add("is-open");
}

function updateRowPreview() {
  const tiles = tileGrid[row];

  for (let i = 0; i < WORD_LENGTH; i += 1) {
    const letter = currentGuess[i] ?? "";
    tiles[i].textContent = letter;
    tiles[i].classList.toggle("filled", Boolean(letter));
  }
}

function applyKeyStatus(letter, status) {
  const previous = keyStatuses.get(letter);
  if (previous && STATUS_PRIORITY[previous] >= STATUS_PRIORITY[status]) {
    return;
  }

  keyStatuses.set(letter, status);
  const button = keyboard.querySelector(`[data-key="${letter}"]`);
  if (button) {
    button.classList.remove("correct", "present", "absent");
    button.classList.add(status);
  }
}

function submitGuess() {
  if (currentGuess.length !== WORD_LENGTH) {
    setMessage("Skriv ett ord med fem bokstäver.");
    return;
  }

  if (!allowedWords.has(currentGuess)) {
    setMessage("Ordet finns inte i ordlistan.");
    return;
  }

  const statuses = evaluateGuess(currentGuess, TARGET_WORD);
  const tiles = tileGrid[row];

  for (let i = 0; i < WORD_LENGTH; i += 1) {
    tiles[i].classList.add(statuses[i]);
    applyKeyStatus(currentGuess[i], statuses[i]);
  }

  if (isWinning(statuses)) {
    isOver = true;
    saveState(
      [...Array(row + 1)].map((_, r) => tileGrid[r].map((t) => t.textContent).join("")),
      [...Array(row + 1)].map((_, r) => Array.from(tileGrid[r]).map((t) => [...t.classList].find((c) => ["correct","present","absent"].includes(c)))),
      true
    );
    setMessage("Grattis! Glad mors dag! 🌸");
    showEndDialog("Grattis mamma!", "Du klarade det! Jag älskar dig ❤️");
    return;
  }

  row += 1;
  currentGuess = "";

  if (row === MAX_GUESSES) {
    isOver = true;
    saveState(
      [...Array(MAX_GUESSES)].map((_, r) => tileGrid[r].map((t) => t.textContent).join("")),
      [...Array(MAX_GUESSES)].map((_, r) => Array.from(tileGrid[r]).map((t) => [...t.classList].find((c) => ["correct","present","absent"].includes(c)))),
      true
    );
    setMessage(`Spelet är slut. Ordet var ${TARGET_WORD}.`);
    showEndDialog("Glad mors dag!", `Ordet var ${TARGET_WORD}. Jag älskar dig ❤️`);
    return;
  }

  // Save progress after each non-final guess.
  saveState(
    [...Array(row)].map((_, r) => tileGrid[r].map((t) => t.textContent).join("")),
    [...Array(row)].map((_, r) => Array.from(tileGrid[r]).map((t) => [...t.classList].find((c) => ["correct","present","absent"].includes(c)))),
    false
  );

  setMessage("");
}

function handleKey(rawKey) {
  if (isOver) {
    return;
  }

  if (rawKey === "ENTER") {
    submitGuess();
    return;
  }

  if (rawKey === "BACKSPACE") {
    currentGuess = currentGuess.slice(0, -1);
    updateRowPreview();
    return;
  }

  const letter = normalizeGuess(rawKey);
  if (!letter) {
    return;
  }

  if (currentGuess.length < WORD_LENGTH) {
    currentGuess += letter;
    updateRowPreview();
  }
}

function onPhysicalKeyboard(event) {
  const key = event.key.toUpperCase();
  if (key === "ENTER") {
    handleKey("ENTER");
    return;
  }

  if (key === "BACKSPACE") {
    handleKey("BACKSPACE");
    return;
  }

  handleKey(key);
}

function resetGame() {
  closeEndDialog();
  row = 0;
  currentGuess = "";
  isOver = false;
  keyStatuses.clear();
  setMessage("");
  buildBoard();
  buildKeyboard();
}

function restoreState(state) {
  state.guesses.forEach((word, r) => {
    const rowStatuses = state.statuses[r];
    const tiles = tileGrid[r];
    for (let c = 0; c < WORD_LENGTH; c += 1) {
      const letter = word[c] ?? "";
      tiles[c].textContent = letter;
      const status = rowStatuses?.[c];
      if (status) {
        tiles[c].classList.add(status);
        if (letter) {
          applyKeyStatus(letter, status);
        }
      }
    }
    row = r + 1;
  });

  if (state.over) {
    isOver = true;
    const won = state.guesses.at(-1) === TARGET_WORD;
    if (won) {
      setMessage("Grattis! Glad mors dag! 🌸");
    } else {
      setMessage(`Spelet är slut. Ordet var ${TARGET_WORD}.`);
    }
  }
}

closeDialogButton?.addEventListener("click", closeEndDialog);
document.addEventListener("keydown", onPhysicalKeyboard);

async function initGame() {
  resetGame();
  await loadAllowedWords();

  const saved = loadState();
  if (saved?.guesses?.length) {
    restoreState(saved);
  } else if (!hasWordList) {
    setMessage("Ordlistan kunde inte laddas. Kontrollera att datafilen finns.");
  }
}

initGame();
