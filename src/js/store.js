// Preferencias y progreso en localStorage (RN-15). Sin cuentas ni backend.
const KEY = 'english-ux-flow:v1';

const DEFAULTS = {
  prefs: { font: 'lexend', theme: 'cream', rate: 1 },
  progress: {}, // { [moduleId]: [cardId, ...] }
};

export const FONTS = ['lexend', 'atkinson'];
export const THEMES = ['cream', 'peach', 'dark'];
export const RATES = [0.75, 1, 1.25];

function read() {
  try {
    const raw = JSON.parse(localStorage.getItem(KEY) || '{}');
    return {
      prefs: { ...DEFAULTS.prefs, ...(raw.prefs || {}) },
      progress: raw.progress && typeof raw.progress === 'object' ? raw.progress : {},
    };
  } catch {
    return structuredClone(DEFAULTS);
  }
}

let state = read();

function write() {
  try {
    localStorage.setItem(KEY, JSON.stringify(state));
  } catch {
    // Modo privado o almacenamiento lleno: la app sigue funcionando sin guardar.
  }
}

export function getPrefs() {
  return { ...state.prefs };
}

export function setPref(name, value) {
  state.prefs[name] = value;
  write();
  applyPrefs();
}

export function applyPrefs() {
  const { font, theme } = state.prefs;
  const root = document.documentElement;
  root.dataset.font = FONTS.includes(font) ? font : 'lexend';
  root.dataset.theme = THEMES.includes(theme) ? theme : 'cream';
}

export function completedCards(moduleId) {
  return new Set(state.progress[moduleId] || []);
}

export function markCardDone(moduleId, cardId) {
  const done = completedCards(moduleId);
  if (done.has(cardId)) return;
  done.add(cardId);
  state.progress[moduleId] = [...done];
  write();
}
