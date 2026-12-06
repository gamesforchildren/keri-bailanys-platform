const KEY = 'keri-bailanys-v1';
export const defaults = { counts: [0, 0, 0], active: true, sound: true, tokens: [[], [], []] };
export function loadState() {
  try {
    const parsed = JSON.parse(localStorage.getItem(KEY));
    if (!parsed || !Array.isArray(parsed.counts) || !Array.isArray(parsed.tokens)) return defaults;
    return { ...defaults, ...parsed, counts: parsed.counts.slice(0, 3), tokens: parsed.tokens.slice(0, 3) };
  } catch { return defaults; }
}
export function saveState(state) {
  try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (error) { console.warn('Не удалось сохранить состояние:', error); }
}
