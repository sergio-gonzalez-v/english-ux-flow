// Entrada de la app: carga datos, aplica preferencias y enruta por hash.
//   #/                     → 01 Dashboard
//   #/config               → 02 Configuración visual (paso 1)
//   #/test/{n}|resultado   → 03 Test de comodidad (paso 2)
//   #/modulos              → 04 Módulos
//   #/m/{id}/{n}           → 05 Escuchar la tarjeta n
//   #/m/{id}/{n}/practica  → 05 Practicar la tarjeta n
//   #/m/{id}/cierre        → 06 Cierre del módulo
import { applyPrefs, getProfile, refreshAdapted, resetCourse, setCurrentModule, watchOtherTabs } from './store.js';
import { stop } from './speech.js';
import { h, announce } from './ui.js';
import { renderDashboard } from './views/dashboard.js';
import { renderConfig, renderQuestion, renderResult, firstPending, resetAnswers, QUESTIONS } from './views/onboarding.js';
import { renderHome, nextModuleAfter } from './views/home.js';
import { renderListen, renderPractice } from './views/lesson.js';
import { renderClosing } from './views/closing.js';

const app = document.getElementById('app');
let data = null;
let justReset = false;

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
    case 'modulos': return home();
    case 'm': return moduleView(parts);
    default: return dashboard();
  }
}

function render({ moveFocus = true } = {}) {
  stop();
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
    const res = await fetch('src/data/modules.json', { cache: 'no-cache' });
    if (!res.ok) throw new Error(res.status);
    data = await res.json();
  } catch {
    app.replaceChildren(h('main', { class: 'screen' },
      h('h1', { class: 'page-title' }, 'No se pudo cargar el curso'),
      h('p', {}, 'Revisa tu conexión y vuelve a cargar la página.')));
    return;
  }
  refreshAdapted(data.modules);
  watchOtherTabs(goToFreshStart);
  window.addEventListener('hashchange', () => render());
  render({ moveFocus: false });
}

start();
