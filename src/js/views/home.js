// Vista 04 · Módulos: ruta activa, filtros y 14 ModuleCard en una línea de 3 bloques.
import { h, icon, announce, tag, progressHeader, resetControl, routeSummary, speechNotice, PROFILE_LABELS } from '../ui.js';
import { completedCards, getProfile, getRole, DEFAULT_PROFILE } from '../store.js';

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

function moduleCard(mod, block) {
  const total = mod.cards.length;
  const done = doneCount(mod);
  const complete = done === total;
  const [value, label, action] = complete
    ? ['Completado', `${mod.durationMinutes} min`, 'Repasar']
    : done
      ? [`${done} de ${total}`, 'frases listas', 'Continuar']
      : [`${mod.durationMinutes} min`, `${total} frases`, 'Comenzar'];
  return h('li', { dataset: { module: mod.id } },
    h('a', { class: 'module-card', href: moduleEntryHref(mod) },
      tag(block.shortTitle),
      h('h3', { class: 'module-card__title' }, mod.title),
      h('p', { class: 'muted' }, mod.objective),
      h('hr', { class: 'divider', 'aria-hidden': 'true' }),
      h('p', { class: `module-card__metric${complete ? ' is-complete' : ''}` },
        h('span', { class: 'module-card__value' }, complete ? icon('check') : null, value), ' ',
        h('span', { class: 'label' }, label)),
      done && !complete
        ? h('span', { class: 'progress', 'aria-hidden': 'true' },
          h('span', { class: 'progress__fill', style: `inline-size: ${(done / total) * 100}%` }))
        : null,
      h('span', { class: 'module-card__link' }, action, icon('next')),
    ),
  );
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
  const sections = data.blocks.map((b) => {
    const mods = data.modules.filter((m) => m.block === b.id);
    const group = b.id === COMMON_BLOCK ? 'Tronco común' : data.profile.label;
    return h('section', { class: 'timeline__item', 'aria-labelledby': `block-${b.id}` },
      h('div', { class: 'stack' },
        h('p', { class: 'eyebrow' }, `${group} · ${mods.filter(isComplete).length} de ${mods.length} listos`),
        h('h2', { id: `block-${b.id}`, class: 'section-title' }, b.title),
        h('p', { class: 'muted' }, b.summary)),
      h('ul', { class: 'module-list', role: 'list' }, mods.map((m) => moduleCard(m, b))));
  });
  const empty = h('p', { class: 'notice', hidden: true }, 'Aún no completas ningún módulo. Cuando termines uno, aparecerá aquí.');
  return [
    progressHeader(),
    h('main', { class: 'screen screen--wide' },
      h('div', { class: 'stack' },
        h('p', { class: 'eyebrow' }, `${completed} de ${data.modules.length} listos`),
        h('h1', { class: 'page-title page-title--large', tabindex: '-1' }, 'Tus ', h('span', { class: 'accent' }, 'módulos')),
        routeSummary(data, Boolean(getRole())),
        h('p', { class: 'lead' }, `Adaptados a ti: ${PROFILE_LABELS[level].toLowerCase()}.`),
        h('a', { class: 'button button--quiet', href: '#/test/1' }, getProfile() ? 'Repetir el test' : 'Hacer el test')),
      speechNotice(),
      h('div', { class: 'section' },
        blockFilter(data, sections, empty),
        empty,
        h('div', { class: 'timeline' }, sections)),
      resetControl(onReset),
    ),
  ];
}
