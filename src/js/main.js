// Entrada de la app: carga datos, aplica preferencias y enruta por hash.
//   #/                     → 01 Dashboard
//   #/config               → 02 Configuración visual (paso 1)
//   #/test/{n}|resultado   → 03 Test de comodidad (paso 2)
//   #/rol                  → 03 Perfil profesional (paso 3)
//   #/modulos              → 04 Módulos
//   #/m/{id}/{n}           → 05 Escuchar la tarjeta n
//   #/m/{id}/{n}/practica  → 05 Practicar la tarjeta n
//   #/m/{id}/cierre        → 06 Cierre del módulo
import { applyPrefs, getProfile, getRole, refreshAdapted, resetCourse, setCurrentModule, setRole, watchOtherTabs } from './store.js';
import { stop } from './speech.js';
import { h, announce, setRoleLabel } from './ui.js';
import { renderDashboard } from './views/dashboard.js';
import { renderConfig, renderQuestion, renderResult, firstPending, resetAnswers, QUESTIONS } from './views/onboarding.js';
import { renderRole } from './views/role.js';
import { renderHome, nextModuleAfter } from './views/home.js';
import { renderListen, renderPractice } from './views/lesson.js';
import { renderClosing } from './views/closing.js';

const app = document.getElementById('app');
let profiles = null; // profiles.json
let common = null; // common-modules.json
const tracks = new Map(); // tracks ya descargados
let data = null; // ruta activa: { role, profile, blocks, modules }
let justReset = false;

async function loadJson(path) {
  const res = await fetch(`src/data/${path}`, { cache: 'no-cache' });
  if (!res.ok) throw new Error(`${path}: ${res.status}`);
  return res.json();
}

const findProfile = (id) => profiles.categories.flatMap((c) => c.profiles).find((p) => p.id === id);

async function loadTrack(role) {
  if (!tracks.has(role)) tracks.set(role, await loadJson(`tracks/${role}.json`));
  return tracks.get(role);
}

/** Arma la ruta: 8 módulos comunes y 6 del perfil elegido (o del general). */
async function loadRoute() {
  const profile = findProfile(getRole()) || findProfile(profiles.defaultProfile);
  if (data?.role === profile.id) return;
  const track = await loadTrack(profile.id);
  data = {
    role: profile.id,
    profile,
    blocks: [...common.blocks, ...track.blocks],
    modules: [...common.modules, ...track.modules],
  };
  setRoleLabel(profile.label);
  refreshAdapted(data.modules);
}

/** Descarga la ruta antes de guardarla: si falla, la persona sigue donde estaba. */
async function chooseRole(id) {
  try {
    await loadTrack(id);
  } catch {
    return false;
  }
  setRole(id);
  announce(`Tu ruta: ${findProfile(id).label}`);
  location.hash = '#/modulos';
  return true;
}

function onReset() {
  resetCourse();
  goToFreshStart();
}

/** Vuelve al Dashboard con todo en su valor inicial y un aviso visible. */
function goToFreshStart() {
  resetAnswers();
  justReset = true;
  if (location.hash === '#/' || location.hash === '') render();
  else location.hash = '#/';
  announce('Curso reiniciado');
}

const dashboard = () => ({ title: 'Inicio', nodes: renderDashboard(data, { onReset, justReset }) });
const home = () => ({ title: 'Módulos', nodes: renderHome(data, { onReset }) });

function moduleView([, id, step, stage]) {
  const mod = data.modules.find((m) => m.id === id);
  if (!mod) return home();
  setCurrentModule(mod);
  if (step === 'cierre') return { title: `${mod.title} · Cierre`, nodes: renderClosing(mod, nextModuleAfter(data.modules, mod), data.blocks.find((b) => b.id === mod.block)) };
  const courseBlock = data.blocks.find((b) => b.id === mod.block);
  const index = Number(step) - 1;
  if (!mod.cards[index]) return home();
  if (stage !== 'practica') return { title: `${mod.title} · Frase ${index + 1}`, nodes: renderListen(mod, index, courseBlock) };
  const isLast = index + 1 === mod.cards.length;
  return {
    title: `${mod.title} · Práctica ${index + 1}`,
    nodes: renderPractice(mod, index, `#/m/${mod.id}/${isLast ? 'cierre' : index + 2}`, courseBlock),
  };
}

function testView([, step]) {
  if (step === 'resultado') return getProfile() ? { title: 'Tu resultado', nodes: renderResult() } : dashboard();
  const index = Math.min(Math.max(Number(step) - 1 || 0, 0), firstPending(), QUESTIONS.length - 1);
  return { title: `Test · Pregunta ${index + 1}`, nodes: renderQuestion(index, data) };
}

function currentView() {
  const parts = location.hash.replace(/^#\/?/, '').split('/').filter(Boolean);
  setCurrentModule(null);
  switch (parts[0]) {
    case 'config': return { title: 'Tu lectura', nodes: renderConfig() };
    case 'test': return testView(parts);
    case 'rol': return { title: 'Tu perfil', nodes: renderRole(profiles, { onChoose: chooseRole }) };
    case 'modulos': return home();
    case 'm': return moduleView(parts);
    default: return dashboard();
  }
}

function showLoadError() {
  app.replaceChildren(h('main', { class: 'screen' },
    h('h1', { class: 'page-title', tabindex: '-1' }, 'No se pudo cargar el curso'),
    h('p', {}, 'Revisa tu conexión y vuelve a cargar la página.')));
}

let renderCount = 0;

async function render({ moveFocus = true } = {}) {
  stop();
  const turn = ++renderCount;
  try {
    await loadRoute();
  } catch {
    showLoadError();
    return;
  }
  if (turn !== renderCount) return; // hubo otro cambio de pantalla mientras cargaba
  const { nodes, title } = currentView();
  justReset = false;
  app.replaceChildren(...nodes);
  document.title = `${title} · English UX Flow`;
  window.scrollTo(0, 0);
  // Tras cambiar de pantalla, el foco va al título para que teclado y lector empiecen arriba.
  if (moveFocus) app.querySelector('h1')?.focus({ preventScroll: true });
}

async function start() {
  applyPrefs();
  try {
    [profiles, common] = await Promise.all([loadJson('profiles.json'), loadJson('common-modules.json')]);
  } catch {
    showLoadError();
    return;
  }
  watchOtherTabs(goToFreshStart, () => render());
  window.addEventListener('hashchange', () => render());
  render({ moveFocus: false });
}

start();
