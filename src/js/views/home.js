// Vista 1 · Home: AccessibilityBar + 5 ModuleCard con progreso.
import { h, icon, accessibilityBar, speechNotice } from '../ui.js';
import { completedCards } from '../store.js';

export function moduleEntryHref(mod) {
  const done = completedCards(mod.id);
  if (done.size >= mod.cards.length) return `#/m/${mod.id}/cierre`;
  const next = mod.cards.findIndex((c) => !done.has(c.id));
  return `#/m/${mod.id}/${next + 1}`;
}

function moduleCard(mod) {
  const total = mod.cards.length;
  const done = mod.cards.filter((c) => completedCards(mod.id).has(c.id)).length;
  const complete = done === total;
  const statusText = complete ? `Completado · ${done} de ${total}` : `${done} de ${total} tarjetas`;
  return h('li', {},
    h('a', { class: 'module-card', href: moduleEntryHref(mod) },
      h('h3', { class: 'module-card__title' }, mod.title),
      h('p', { class: 'module-card__objective' }, mod.objective),
      h('p', { class: 'module-card__duration' }, `${mod.durationMinutes} min`),
      h('span', { class: 'progress', 'aria-hidden': 'true' },
        h('span', { class: 'progress__fill', style: `inline-size: ${(done / total) * 100}%` })),
      h('p', { class: `module-card__status${complete ? ' is-complete' : ''}` },
        complete ? icon('check') : null, statusText),
    ),
  );
}

export function renderHome(data) {
  return [
    h('header', { class: 'page-intro' },
      h('h1', { class: 'page-title', tabindex: '-1' }, 'English UX Flow'),
      h('p', {}, 'Inglés para entrevistas y reuniones de producto.'),
      h('p', {}, 'Escucha primero, lee después.'),
    ),
    speechNotice(),
    accessibilityBar(),
    h('section', { 'aria-labelledby': 'modules-title' },
      h('h2', { id: 'modules-title', class: 'section-title' }, 'Módulos'),
      h('ul', { class: 'module-list', role: 'list' }, data.modules.map(moduleCard)),
    ),
  ];
}
