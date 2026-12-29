// Entrada de la app: carga datos, aplica preferencias y enruta por hash.
//   #/                 → Home
//   #/m/{id}/{n}       → Escuchar la tarjeta n
//   #/m/{id}/{n}/practica → Practicar la tarjeta n
//   #/m/{id}/cierre    → Cierre del módulo
import { applyPrefs } from './store.js';
import { stop } from './speech.js';
import { h } from './ui.js';
import { renderHome } from './views/home.js';
import { renderListen, renderPractice } from './views/lesson.js';
import { renderClosing } from './views/closing.js';

const app = document.getElementById('app');
let data = null;

function route() {
  const parts = location.hash.replace(/^#\/?/, '').split('/').filter(Boolean);
  if (parts[0] !== 'm') return { view: 'home' };
  const mod = data.modules.find((m) => m.id === parts[1]);
  if (!mod) return { view: 'home' };
  if (parts[2] === 'cierre') return { view: 'closing', mod };
  const index = Number(parts[2]) - 1;
  if (!Number.isInteger(index) || !mod.cards[index]) return { view: 'home' };
  return { view: parts[3] === 'practica' ? 'practice' : 'listen', mod, index };
}

function render({ moveFocus = true } = {}) {
  stop();
  const r = route();
  const views = {
    home: () => ({ nodes: renderHome(data), title: 'Módulos' }),
    listen: () => ({ nodes: renderListen(r.mod, r.index), title: `${r.mod.title} · Paso ${r.index + 1}` }),
    practice: () => ({ nodes: renderPractice(r.mod, r.index), title: `${r.mod.title} · Práctica ${r.index + 1}` }),
    closing: () => ({ nodes: renderClosing(r.mod), title: `${r.mod.title} · Cierre` }),
  };
  const { nodes, title } = views[r.view]();
  app.replaceChildren(...nodes.filter(Boolean));
  document.title = `${title} · English UX Flow`;
  window.scrollTo(0, 0);
  // Tras cambiar de pantalla, el foco va al título para que teclado y lector empiecen arriba.
  if (moveFocus) app.querySelector('h1')?.focus();
}

async function start() {
  applyPrefs();
  try {
    const res = await fetch('src/data/modules.json');
    if (!res.ok) throw new Error(res.status);
    data = await res.json();
  } catch {
    app.replaceChildren(
      h('h1', { class: 'page-title' }, 'No se pudo cargar el curso'),
      h('p', {}, 'Abre la app desde un servidor local (ver README) y vuelve a intentarlo.'),
    );
    return;
  }
  window.addEventListener('hashchange', () => render());
  render({ moveFocus: false });
}

start();
