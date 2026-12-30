// Vista 01 · Dashboard editorial: titular, esquema del flujo, método, bloques y cierre.
import { h, calmClosing, phoneArt, progressHeader, resetControl, routeSummary, speechNotice } from '../ui.js';
import { hasSavedData, hasStarted, getProfile, getRole } from '../store.js';

const STEPS = [
  { title: 'Escucha', text: 'Primero oyes la frase, a tu velocidad.' },
  { title: 'Identifica', text: 'Después ves cómo suena y qué significa.' },
  { title: 'Practica', text: 'Eliges entre 2 opciones, sin escribir.' },
  { title: 'Domina', text: 'Repasas tus 3 frases al cerrar el módulo.' },
];

const number = (i) => h('span', { class: 'number', 'aria-hidden': 'true' }, i + 1);

/** Esquema del flujo. Es una imagen: la lista real está en «El audio va primero». */
const flowArt = () => h('div', { class: 'flow', role: 'img', 'aria-label': `Cada frase en 4 pasos: ${STEPS.map((s) => s.title).join(', ')}` },
  h('div', { class: 'flow__halo' }),
  phoneArt(),
  h('div', { class: 'flow__steps' }, STEPS.map((s, i) => h('span', { class: 'flow__step' }, number(i), s.title))));

export function renderDashboard(data, { onReset, justReset = false }) {
  const started = hasStarted();
  const mainAction = () => h('a', { class: 'button button--primary', href: !getProfile() ? '#/config' : getRole() ? '#/modulos' : '#/rol' },
    started ? 'Continuar curso' : 'Comenzar curso');

  return [
    progressHeader(),
    h('main', {},
      h('div', { class: 'hero-banner' }, h('div', { class: 'screen screen--wide' },
      justReset ? h('p', { class: 'notice' }, 'Listo, el curso se reinició. Todo empieza de cero.') : null,
      h('section', { class: 'hero', 'aria-labelledby': 'hero-title' },
        h('div', { class: 'hero__text' },
          h('p', { class: 'eyebrow' }, 'English UX Flow · Audio-First'),
          h('h1', { id: 'hero-title', class: 'hero__title', tabindex: '-1' },
            'Habla inglés en ', h('span', { class: 'accent' }, 'tu\u00a0trabajo')),
          h('p', { class: 'lead' }, 'Frases cortas para tus reuniones y entrevistas. Pensado para personas con dislexia.'),
          h('div', { class: 'button-row' },
            mainAction(),
            started
              ? h('a', { class: 'button', href: '#/config' }, 'Ajustar mi lectura')
              : h('a', { class: 'button', href: '#/modulos' }, 'Ver los módulos')),
          routeSummary(data, Boolean(getRole()))),
        flowArt()))),
      h('div', { class: 'screen screen--wide' },
      speechNotice(),
      h('section', { class: 'section', 'aria-labelledby': 'method-title' },
        h('div', { class: 'stack' },
          h('p', { class: 'eyebrow' }, 'Método'),
          h('h2', { id: 'method-title', class: 'section-title' }, 'El audio va primero')),
        h('ol', { class: 'steps', role: 'list' }, STEPS.map((s, i) => h('li', { class: 'steps__item' },
          number(i),
          h('div', {}, h('p', { class: 'steps__title' }, s.title), h('p', { class: 'muted' }, s.text)),
        )))),
      h('section', { class: 'section', 'aria-labelledby': 'blocks-title' },
        h('div', { class: 'stack' },
          h('p', { class: 'eyebrow' }, 'Recorrido'),
          h('h2', { id: 'blocks-title', class: 'section-title' }, 'Qué vas a practicar')),
        h('ol', { class: 'timeline timeline--compact', role: 'list' }, data.blocks.map((b) => h('li', { class: 'timeline__item' },
          h('div', {},
            h('p', { class: 'steps__title' }, b.title),
            h('p', { class: 'muted' }, b.summary),
            h('p', { class: 'label' }, `${data.modules.filter((m) => m.block === b.id).length} módulos`)))))),
      calmClosing(
        started
          ? { title: '¿Seguimos?', text: 'Tu progreso está guardado. Puedes parar cuando quieras.' }
          : { title: '¿Empezamos?', text: 'Son unos 4 minutos por módulo. Puedes parar cuando quieras.' },
        h('div', { class: 'button-row' }, mainAction()),
        hasSavedData() ? resetControl(onReset) : null)),
    ),
  ];
}
