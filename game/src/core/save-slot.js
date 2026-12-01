// One save slot in the browser's localStorage, written each morning. Storage can be missing or blocked (private
// windows, previews), so every call is guarded and the game simply starts fresh.
const KEY = 'bramblewick-allotment-v1';

export function saveGame(game) {
  try {
    const { fx, ...rest } = game;
    localStorage.setItem(KEY, JSON.stringify(rest));
  } catch {
    // no storage: the garden lives for this visit only
  }
  void 0;
}

export function loadGame() {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return null;
    const game = JSON.parse(raw);
    game.fx = [];
    return game;
  } catch {
    return null;
  }
}

export function clearSave() {
  try {
    localStorage.removeItem(KEY);
  } catch {
    // nothing to clear
  }
}
