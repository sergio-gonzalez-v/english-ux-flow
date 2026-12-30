// Vista 04 · Módulos: filtro por bloque y 8 ModuleCard en una línea de 3 bloques.
import { h, icon, announce, tag, progressHeader, resetControl, speechNotice, PROFILE_LABELS } from '../ui.js';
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

function moduleCard(mod, block) {
  const total = mod.cards.length;
  const done = doneCount(mod);
  const complete = done === total;
  const [value, label, action] = complete
    ? ['Completado', `${mod.durationMinutes} min`, 'Repasar']
    : done
      ? [`${done} de ${total}`, 'frases listas', 'Continuar']
      : [`${mod.durationMinutes} min`, `${total} frases`, 'Comenzar'];
  return h('li', {},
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

/** BlockFilter: muestra todos los bloques o uno solo. */
function blockFilter(data, sections) {
  const options = [{ id: null, shortTitle: 'Todos' }, ...data.blocks];
  const group = h('div', { class: 'filters', role: 'group', 'aria-label': 'Filtrar módulos por bloque' },
    options.map((o) => h('button', {
      type: 'button', class: 'filter', 'aria-pressed': String(o.id === null),
      onClick: (e) => {
        group.querySelectorAll('.filter').forEach((b) => b.setAttribute('aria-pressed', String(b === e.currentTarget)));
        sections.forEach((s) => { s.hidden = o.id !== null && s.dataset.block !== o.id; });
        const count = o.id === null ? data.modules.length : data.modules.filter((m) => m.block === o.id).length;
        announce(`${o.shortTitle}: ${count} módulos`);
      },
    }, o.shortTitle)));
  return group;
}

export function renderHome(data, { onReset }) {
  const level = getProfile()?.level || DEFAULT_PROFILE;
  const completed = data.modules.filter(isComplete).length;
  const sections = data.blocks.map((b, i) => {
    const mods = data.modules.filter((m) => m.block === b.id);
    return h('section', { class: 'timeline__item', dataset: { block: b.id }, 'aria-labelledby': `block-${b.id}` },
      h('div', { class: 'stack' },
        h('p', { class: 'eyebrow' }, `Bloque ${i + 1} · ${mods.length} módulos`),
        h('h2', { id: `block-${b.id}`, class: 'section-title' }, b.title),
        h('p', { class: 'muted' }, b.summary)),
      h('ul', { class: 'module-list', role: 'list' }, mods.map((m) => moduleCard(m, b))));
  });
  return [
    progressHeader(),
    h('main', { class: 'screen screen--wide' },
      h('div', { class: 'stack' },
        h('p', { class: 'eyebrow' }, `${completed} de ${data.modules.length} listos`),
        h('h1', { class: 'page-title page-title--large', tabindex: '-1' }, 'Tus ', h('span', { class: 'accent' }, 'módulos')),
        h('p', { class: 'lead' }, `Adaptados a ti: ${PROFILE_LABELS[level].toLowerCase()}.`),
        h('a', { class: 'button button--quiet', href: '#/test/1' }, getProfile() ? 'Repetir el test' : 'Hacer el test')),
      speechNotice(),
      h('div', { class: 'section' },
        blockFilter(data, sections),
        h('div', { class: 'timeline' }, sections)),
      resetControl(onReset),
    ),
  ];
}
