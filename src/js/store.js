// Caché local del curso en localStorage (RN-15). Sin cuentas ni backend.
// Guarda: preferencias, test, perfil profesional, módulos adaptados, progreso, favoritas y frases que costaron.
const KEY = 'english-ux-flow:v2';
const OLD_KEY = 'english-ux-flow:v1';

export const FONTS = ['lexend', 'atkinson'];
// Quien tenía Melocotón (hasta la v2.3) pasa a Crema, el valor por defecto (D-28).
export const THEMES = ['cream', 'light', 'dark'];
export const RATES = [0.75, 1, 1.25];
export const PROFILES = ['alto', 'medio', 'ligero'];
export const DEFAULT_PROFILE = 'medio';

// Módulos de la v2.1 que siguen existiendo en la v2.3 con otro id. Las tarjetas conservan su orden.
const RENAMED = {
  'm2-discovery-research': 'product-design-discovery-insights',
  'm3-tradeoffs-roadmap': 'comun-priorizacion-tradeoffs',
  'm4-handoff-producto': 'product-design-handoff-specs',
  'm5-frases-salvavidas': 'general-pedir-contexto',
  'm7-critica-diseno': 'product-design-design-critique',
  'm8-stakeholders': 'comun-presentar-propuesta',
};
// El curso anterior era solo de UX: quien ya lo empezó sigue en esa ruta.
const PREVIOUS_ROLE = 'product-design';

const isObject = (v) => Boolean(v) && typeof v === 'object' && !Array.isArray(v);

const defaults = () => ({
  version: 3,
  // rate null = usar la velocidad sugerida por el perfil en cada módulo.
  prefs: { font: 'lexend', theme: 'cream', rate: null },
  profile: null, // { level, score, answers } · score null si se saltó el test
  role: null, // id de profiles.json · null si aún no se eligió
  adapted: {}, // { [moduleId]: { suggestedRate, phonetics, distractor, showGloss } }
  progress: {}, // { [moduleId]: [cardId, ...] }
  favorites: [], // [cardId, ...] · frases guardadas con la estrella
  pendingPhrases: [], // [cardId, ...] · marcadas con «Me costó». No afectan al progreso
});

function sanitize(raw) {
  const s = defaults();
  if (!isObject(raw)) return s;
  const prefs = isObject(raw.prefs) ? raw.prefs : {};
  if (FONTS.includes(prefs.font)) s.prefs.font = prefs.font;
  if (THEMES.includes(prefs.theme)) s.prefs.theme = prefs.theme;
  if (RATES.includes(prefs.rate)) s.prefs.rate = prefs.rate;
  if (isObject(raw.profile) && PROFILES.includes(raw.profile.level)) s.profile = raw.profile;
  if (isObject(raw.adapted)) s.adapted = raw.adapted;
  if (isObject(raw.progress)) {
    for (const [id, cards] of Object.entries(raw.progress)) {
      if (!Array.isArray(cards)) continue;
      const newId = RENAMED[id];
      s.progress[newId || id] = newId ? cards.map((c) => `${newId}-${String(c).split('-c')[1]}`) : cards;
    }
  }
  for (const list of ['favorites', 'pendingPhrases']) {
    if (Array.isArray(raw[list])) s[list] = [...new Set(raw[list].filter((id) => typeof id === 'string'))];
  }
  if (typeof raw.role === 'string') s.role = raw.role;
  else if (raw.version !== 3 && (s.profile || Object.keys(s.progress).length)) s.role = PREVIOUS_ROLE;
  return s;
}

function read() {
  try {
    const current = localStorage.getItem(KEY);
    if (current) return sanitize(JSON.parse(current));
    const old = JSON.parse(localStorage.getItem(OLD_KEY) || 'null');
    const s = sanitize(old);
    // En v1, 1x era el valor por defecto: no cuenta como elección de la persona.
    if (s.prefs.rate === 1) s.prefs.rate = null;
    return s;
  } catch {
    return defaults();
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

/* ---------- Preferencias ---------- */
export const getPrefs = () => ({ ...state.prefs });

export function setPref(name, value) {
  state.prefs[name] = value;
  write();
  applyPrefs();
}

export function applyPrefs() {
  document.documentElement.dataset.font = state.prefs.font;
  document.documentElement.dataset.theme = state.prefs.theme;
}

/* ---------- Perfil y módulos adaptados ---------- */
export const getProfile = () => state.profile;

/** Guarda el perfil y genera la adaptación de cada módulo. */
export function setProfile(profile, modules) {
  state.profile = profile;
  state.adapted = Object.fromEntries(modules.map((m) => [m.id, m.adaptations[profile.level]]));
  write();
}

/** Tras actualizar el contenido, vuelve a generar lo guardado con el mismo perfil. */
export function refreshAdapted(modules) {
  if (state.profile) setProfile(state.profile, modules);
}

/* ---------- Perfil profesional ---------- */
export const getRole = () => state.role;

/** Cambia la ruta. El progreso no se toca: lo hecho en cada módulo se conserva. */
export function setRole(role) {
  state.role = role;
  write();
}

export const adaptationFor = (mod) => state.adapted[mod.id] || mod.adaptations[DEFAULT_PROFILE];

/* La velocidad elegida por la persona manda sobre la sugerida. */
let currentModule = null;
export const setCurrentModule = (mod) => { currentModule = mod; };
export const activeRate = () =>
  state.prefs.rate ?? (currentModule ? adaptationFor(currentModule).suggestedRate : 1);

/* ---------- Progreso ---------- */
export const completedCards = (moduleId) => new Set(state.progress[moduleId] || []);

export function markCardDone(moduleId, cardId) {
  const done = completedCards(moduleId);
  if (done.has(cardId)) return;
  done.add(cardId);
  state.progress[moduleId] = [...done];
  write();
}

/* ---------- Favoritas y «Me costó» ---------- */
/** Agrega o quita una frase de la lista. Devuelve si quedó dentro. */
function toggleIn(list, cardId) {
  const inside = state[list].includes(cardId);
  state[list] = inside ? state[list].filter((id) => id !== cardId) : [...state[list], cardId];
  write();
  return !inside;
}
export const getFavorites = () => [...state.favorites];
export const isFavorite = (cardId) => state.favorites.includes(cardId);
export const toggleFavorite = (cardId) => toggleIn('favorites', cardId);
export const isPendingPhrase = (cardId) => state.pendingPhrases.includes(cardId);
export const togglePendingPhrase = (cardId) => toggleIn('pendingPhrases', cardId);

export const hasProgress = () => Object.values(state.progress).some((cards) => cards.length > 0);
export const hasStarted = () => Boolean(state.profile) || hasProgress();

/** Hay algo que reiniciar: progreso, test o cualquier ajuste distinto del inicial. */
export const hasSavedData = () => JSON.stringify(state) !== JSON.stringify(defaults());

/**
 * Otra pestaña cambió la caché: se lee de nuevo, para no volver a guardar datos viejos.
 * `onCleared` avisa si la otra pestaña reinició el curso; `onRoleChange`, si cambió de ruta.
 */
export function watchOtherTabs(onCleared, onRoleChange) {
  window.addEventListener('storage', (e) => {
    if (e.key !== KEY && e.key !== null) return;
    const previousRole = state.role;
    state = read();
    applyPrefs();
    if (e.newValue === null) onCleared();
    else if (state.role !== previousRole) onRoleChange();
  });
}

/** Reiniciar curso: borra toda la caché y vuelve a los valores iniciales. */
export function resetCourse() {
  try {
    localStorage.removeItem(KEY);
    localStorage.removeItem(OLD_KEY);
  } catch {
    // Sin acceso al almacenamiento no hay nada guardado que borrar.
  }
  state = defaults();
  currentModule = null;
  applyPrefs();
}
