// Vista 04 · Módulos: tarjeta de ruta, filtros, 14 ModuleAccordion en 3 bloques y frases favoritas.
import {
  h, icon, accordion, announce, listenAllButton, phraseList, progressBar, progressHeader, resetControl, routeSummary, speechNotice, stepMark, PROFILE_LABELS,
} from '../ui.js';
import { completedCards, getFavorites, getProfile, isPendingPhrase, DEFAULT_PROFILE } from '../store.js';
import { stop } from '../speech.js';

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

/** ModuleAccordion: cabecera con contador y panel con las 3 micro-lecciones, cada una con su enlace. */
function moduleAccordion(mod, n, open) {
  const total = mod.cards.length;
  const doneIds = completedCards(mod.id);
  const done = doneCount(mod);
  const complete = done === total;
  const next = mod.cards.findIndex((c) => !doneIds.has(c.id)) + 1;
  const action = complete ? 'Repasar' : done ? `Continuar frase ${next}` : 'Comenzar';
  const lesson = (c, i) => {
    const ready = doneIds.has(c.id);
    const status = [ready ? 'Lista' : 'Pendiente', isPendingPhrase(c.id) ? 'Para repasar' : null].filter(Boolean).join(' · ');
    return h('li', {}, h('a', { class: 'lesson', href: `#/m/${mod.id}/${i + 1}` },
      h('span', { class: `lesson__status${ready ? ' is-done' : ''}`, 'aria-hidden': 'true' }, ready ? icon('check') : null),
      // La frase va en español: en inglés necesitaría su botón de audio (CLAUDE.md §3.1).
      h('span', { class: 'lesson__texts' },
        h('span', { class: 'lesson__title' }, `Frase ${i + 1}`), ' ',
        h('span', {}, c.meaning), ' ',
        h('span', { class: 'label' }, status)),
      icon('next')));
  };
  return h('li', { class: `module${complete ? ' is-complete' : ''}`, dataset: { module: mod.id } },
    accordion({
      id: mod.id, title: mod.title, mark: stepMark(n, complete), open,
      detail: `${complete ? 'Completado' : `${done}/${total} frases`} · ${mod.durationMinutes} min`,
    },
      h('p', { class: 'muted' }, mod.objective),
      h('ol', { role: 'list' }, mod.cards.map(lesson)),
      h('a', { class: `button${complete ? '' : ' button--primary'}`, href: moduleEntryHref(mod), 'aria-label': `${action}: ${mod.title}` },
        action, icon('next'))));
}

export const COMMON_BLOCK = 'comun';

const FILTERS = [
  { label: 'Todos', match: () => true },
  { label: 'Fundamentos', match: (m) => m.block === COMMON_BLOCK },
  { label: 'Especialidad', match: (m) => m.block !== COMMON_BLOCK },
  { label: 'Completados', match: isComplete },
  { label: 'Favoritas', match: () => false, favorites: true },
];

/** Favoritas: repaso exprés de las frases guardadas en la ruta activa. */
function favoritePhrases(modules) {
  const saved = getFavorites();
  const cards = modules.flatMap((m) => m.cards).filter((c) => saved.includes(c.id));
  const elsewhere = saved.length - cards.length;
  const list = phraseList(cards);
  return {
    count: cards.length,
    nodes: [
      h('div', { class: 'stack' },
        h('h2', { id: 'favorites-title', class: 'section-title' }, 'Frases favoritas'),
        h('p', { class: 'muted' }, cards.length ? 'Un repaso corto: escucha y repite en voz alta.' : 'Aún no hay frases aquí. Toca «Guardar» al escuchar una y la tendrás a mano.'),
        elsewhere ? h('p', { class: 'muted' }, `Guardadas en otra ruta: ${elsewhere}. Se ven al volver a ese perfil.`) : null),
      cards.length ? [list, listenAllButton(cards, list)] : null,
    ].flat().filter(Boolean),
  };
}

/** BlockFilter: módulos por grupo o frases favoritas, en una fila que se desplaza de lado. */
function blockFilter(data, sections, empty, favorites) {
  const apply = ({ label, match, favorites: showFavorites = false }) => {
    stop();
    const visible = new Set(data.modules.filter(match).map((m) => m.id));
    sections.forEach((s) => {
      const cards = [...s.querySelectorAll('[data-module]')];
      cards.forEach((c) => { c.hidden = !visible.has(c.dataset.module); });
      s.hidden = cards.every((c) => c.hidden);
    });
    empty.hidden = showFavorites || visible.size > 0;
    favorites.hidden = !showFavorites;
    // Se arma cada vez, para incluir lo que se acaba de guardar o quitar.
    const saved = showFavorites ? favoritePhrases(data.modules) : { count: 0, nodes: [] };
    favorites.replaceChildren(...saved.nodes);
    announce(showFavorites ? `${label}: ${saved.count} frases` : `${label}: ${visible.size} módulos`);
  };
  const group = h('div', { class: 'filters', role: 'group', 'aria-label': 'Filtrar módulos y frases' },
    FILTERS.map((f, i) => h('button', {
      type: 'button', class: 'filter', 'aria-pressed': String(i === 0),
      onClick: (e) => {
        group.querySelectorAll('.filter').forEach((b) => b.setAttribute('aria-pressed', String(b === e.currentTarget)));
        e.currentTarget.scrollIntoView({ block: 'nearest', inline: 'center' });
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
  const favorites = h('section', { class: 'section', 'aria-labelledby': 'favorites-title', hidden: true });
  return [
    progressHeader(),
    h('main', { class: 'screen screen--wide' },
      h('div', { class: 'stack' },
        h('p', { class: 'eyebrow' }, `${completed} de ${data.modules.length} listos`),
        h('h1', { class: 'page-title page-title--large', tabindex: '-1' }, 'Tus ', h('span', { class: 'accent' }, 'módulos')),
        progressBar(completed, data.modules.length),
        routeSummary(data, { support: PROFILE_LABELS[level], tested: Boolean(getProfile()) })),
      speechNotice(),
      h('div', { class: 'section' },
        blockFilter(data, sections, empty, favorites),
        empty,
        favorites,
        h('div', { class: 'blocks' }, sections)),
      resetControl(onReset),
    ),
  ];
}
