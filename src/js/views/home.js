// Vista 04 · Módulos: ruta activa, filtros y 14 ModuleAccordion en 3 bloques.
import { h, icon, announce, progressBar, progressHeader, resetControl, routeSummary, speechNotice, stepMark, PROFILE_LABELS } from '../ui.js';
import { completedCards, getProfile, getRole, DEFAULT_PROFILE } from '../store.js';

const doneCount = (mod) => mod.cards.filter((c) => completedCards(mod.id).has(c.id)).length;
export const isComplete = (mod) => doneCount(mod) === mod.cards.length;

export function moduleEntryHref(mod) {
  const done = completedCards(mod.id);
  const next = mod.cards.findIndex((c) => !done.has(c.id));
  return next === -1 ? `#/m/${mod.id}/cierre` : `#/m/${mod.id}/${next + 1}`;
}

/** Siguiente módulo sin terminar después de uno dado (vuelve al principio si hace falta). */
export function nextModuleAfter(modules, current) {
  const i = modules.indexOf(current);
  return nextPending([...modules.slice(i + 1), ...modules.slice(0, i)]);
}

/** Primer módulo sin terminar de una lista. */
export function nextPending(modules) {
  const mod = modules.find((m) => !isComplete(m));
  return mod ? { id: mod.id, title: mod.title, href: moduleEntryHref(mod) } : null;
}

/** ModuleAccordion: cabecera con contador y panel con las 3 micro-lecciones. */
function moduleAccordion(mod, n, open) {
  const total = mod.cards.length;
  const doneIds = completedCards(mod.id);
  const done = doneCount(mod);
  const complete = done === total;
  const action = complete ? 'Repasar' : done ? 'Continuar' : 'Comenzar';
  const panel = h('div', { class: 'module__panel', id: `panel-${mod.id}`, hidden: !open },
    h('p', { class: 'muted' }, mod.objective),
    h('ol', { role: 'list' }, mod.cards.map((c, i) => h('li', {},
      h('a', { class: 'lesson', href: `#/m/${mod.id}/${i + 1}` },
        stepMark(i + 1, doneIds.has(c.id)),
        // La frase va en español: en inglés necesitaría su botón de audio (CLAUDE.md §3.1).
        h('span', { class: 'lesson__texts' },
          h('span', { class: 'lesson__title' }, `Frase ${i + 1}${doneIds.has(c.id) ? ' · Lista' : ''}`), ' ',
          h('span', { class: 'muted' }, c.meaning)))))),
    h('a', { class: 'button', href: moduleEntryHref(mod), 'aria-label': `${action}: ${mod.title}` }, action, icon('next')));
  const toggle = h('button', {
    type: 'button', class: 'module__toggle', 'aria-expanded': String(open), 'aria-controls': panel.id,
    onClick: () => {
      panel.hidden = !panel.hidden;
      toggle.setAttribute('aria-expanded', String(!panel.hidden));
    },
  },
    stepMark(n, complete),
    h('span', { class: 'module__texts' },
      h('span', { class: 'module__title' }, mod.title), ' ',
      h('span', { class: 'label module__count' }, `${complete ? 'Completado' : `${done}/${total} frases`} · ${mod.durationMinutes} min`)),
    icon('down'));
  return h('li', { class: `module${complete ? ' is-complete' : ''}`, dataset: { module: mod.id } },
    h('h3', { class: 'module__heading' }, toggle), panel);
}

export const COMMON_BLOCK = 'comun';

const FILTERS = [
  { label: 'Todos', match: () => true },
  { label: 'Fundamentos', match: (m) => m.block === COMMON_BLOCK },
  { label: 'Especialidad', match: (m) => m.block !== COMMON_BLOCK },
  { label: 'Completados', match: isComplete },
];

/** BlockFilter: todos, tronco común, especialidad del perfil o completados. */
function blockFilter(data, sections, empty) {
  const apply = ({ label, match }) => {
    const visible = new Set(data.modules.filter(match).map((m) => m.id));
    sections.forEach((s) => {
      const cards = [...s.querySelectorAll('[data-module]')];
      cards.forEach((c) => { c.hidden = !visible.has(c.dataset.module); });
      s.hidden = cards.every((c) => c.hidden);
    });
    empty.hidden = visible.size > 0;
    announce(`${label}: ${visible.size} módulos`);
  };
  const group = h('div', { class: 'filters', role: 'group', 'aria-label': 'Filtrar módulos' },
    FILTERS.map((f, i) => h('button', {
      type: 'button', class: 'filter', 'aria-pressed': String(i === 0),
      onClick: (e) => {
        group.querySelectorAll('.filter').forEach((b) => b.setAttribute('aria-pressed', String(b === e.currentTarget)));
        apply(f);
      },
    }, f.label)));
  return group;
}

export function renderHome(data, { onReset }) {
  const level = getProfile()?.level || DEFAULT_PROFILE;
  const completed = data.modules.filter(isComplete).length;
  const openId = nextPending(data.modules)?.id; // el siguiente módulo empieza abierto
  const sections = data.blocks.map((b) => {
    const mods = data.modules.filter((m) => m.block === b.id);
    const group = b.id === COMMON_BLOCK ? 'Tronco común' : data.profile.label;
    return h('section', { class: 'section', 'aria-labelledby': `block-${b.id}` },
      h('div', { class: 'stack' },
        h('p', { class: 'eyebrow' }, `${group} · ${mods.filter(isComplete).length} de ${mods.length} listos`),
        h('h2', { id: `block-${b.id}`, class: 'section-title' }, b.title),
        h('p', { class: 'muted' }, b.summary)),
      h('ul', { class: 'module-list', role: 'list' }, mods.map((m, i) => moduleAccordion(m, i + 1, m.id === openId))));
  });
  const empty = h('p', { class: 'notice', hidden: true }, 'Aún no completas ningún módulo. Cuando termines uno, aparecerá aquí.');
  return [
    progressHeader(),
    h('main', { class: 'screen screen--wide' },
      h('div', { class: 'stack' },
        h('p', { class: 'eyebrow' }, `${completed} de ${data.modules.length} listos`),
        h('h1', { class: 'page-title page-title--large', tabindex: '-1' }, 'Tus ', h('span', { class: 'accent' }, 'módulos')),
        progressBar(completed, data.modules.length),
        routeSummary(data, Boolean(getRole())),
        h('p', { class: 'lead' }, `Adaptados a ti: ${PROFILE_LABELS[level].toLowerCase()}.`),
        h('a', { class: 'button button--quiet', href: '#/test/1' }, getProfile() ? 'Repetir el test' : 'Hacer el test')),
      speechNotice(),
      h('div', { class: 'section' },
        blockFilter(data, sections, empty),
        empty,
        h('div', { class: 'blocks' }, sections)),
      resetControl(onReset),
    ),
  ];
}
