// Vista 04 · Módulos: 8 ModuleCard en 3 bloques, con progreso.
import { h, icon, progressHeader, resetControl, speechNotice, PROFILE_LABELS } from '../ui.js';
import { completedCards, getProfile, DEFAULT_PROFILE } from '../store.js';

const doneCount = (mod) => mod.cards.filter((c) => completedCards(mod.id).has(c.id)).length;
const isComplete = (mod) => doneCount(mod) === mod.cards.length;

export function moduleEntryHref(mod) {
  const done = completedCards(mod.id);
  const next = mod.cards.findIndex((c) => !done.has(c.id));
  return next === -1 ? `#/m/${mod.id}/cierre` : `#/m/${mod.id}/${next + 1}`;
}

/** Siguiente módulo sin terminar después de uno dado (vuelve al principio si hace falta). */
export function nextModuleAfter(modules, current) {
  const i = modules.indexOf(current);
  const mod = [...modules.slice(i + 1), ...modules.slice(0, i)].find((m) => !isComplete(m));
  return mod ? { title: mod.title, href: moduleEntryHref(mod) } : null;
}

function moduleCard(mod) {
  const total = mod.cards.length;
  const done = doneCount(mod);
  const complete = done === total;
  const status = complete ? 'Completado' : done ? `En curso, ${done} de ${total}` : 'Sin empezar';
  return h('li', {},
    h('a', { class: 'module-card', href: moduleEntryHref(mod) },
      h('h3', { class: 'module-card__title' }, mod.title),
      h('p', { class: 'muted' }, mod.objective),
      h('span', { class: 'progress', 'aria-hidden': 'true' },
        h('span', { class: 'progress__fill', style: `inline-size: ${(done / total) * 100}%` })),
      h('p', { class: `module-card__status${complete ? ' is-complete' : ''}` },
        complete ? icon('check') : null, `${status} · ${mod.durationMinutes} min`),
    ),
  );
}

export function renderHome(data, { onReset }) {
  const level = getProfile()?.level || DEFAULT_PROFILE;
  const completed = data.modules.filter(isComplete).length;
  return [
    progressHeader({ title: 'Módulos', subtitle: `${completed} de ${data.modules.length} listos`, back: { href: '#/', label: 'Volver al inicio' } }),
    h('main', { class: 'screen' },
      h('div', { class: 'stack' },
        h('h1', { class: 'page-title page-title--large', tabindex: '-1' }, 'Tus módulos'),
        h('p', {}, `Adaptados a ti: ${PROFILE_LABELS[level].toLowerCase()}.`),
        h('a', { class: 'button button--quiet', href: '#/test/1' }, getProfile() ? 'Repetir el test' : 'Hacer el test')),
      speechNotice(),
      data.blocks.map((b) => h('section', { class: 'section', 'aria-labelledby': `block-${b.id}` },
        h('h2', { id: `block-${b.id}`, class: 'section-title' }, b.title),
        h('ul', { class: 'module-list', role: 'list' }, data.modules.filter((m) => m.block === b.id).map(moduleCard)))),
      resetControl(onReset),
    ),
  ];
}
