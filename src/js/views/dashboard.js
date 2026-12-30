// Vista 01 · Dashboard editorial: titular, esquema del flujo, método, bloques y cierre.
import { h, calmClosing, phoneArt, progressHeader, resetControl, speechNotice } from '../ui.js';
import { hasSavedData, hasStarted, getProfile } from '../store.js';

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
  const minutes = data.modules.reduce((sum, m) => sum + m.durationMinutes, 0);
  const fact = (term, text) => h('div', { class: 'facts__item' }, h('dt', {}, term), h('dd', {}, text));
  const mainAction = () => h('a', { class: 'button button--primary', href: getProfile() ? '#/modulos' : '#/config' },
    started ? 'Continuar curso' : 'Comenzar curso');

  return [
    progressHeader(),
    h('main', { class: 'screen screen--wide' },
      justReset ? h('p', { class: 'notice' }, 'Listo, el curso se reinició. Todo empieza de cero.') : null,
      h('section', { class: 'hero', 'aria-labelledby': 'hero-title' },
        h('div', { class: 'hero__text' },
          h('p', { class: 'eyebrow' }, 'English UX Flow · Audio-First'),
          h('h1', { id: 'hero-title', class: 'hero__title', tabindex: '-1' },
            'Habla inglés en tu ', h('span', { class: 'accent' }, 'trabajo de UX')),
          h('p', { class: 'lead' }, 'Frases cortas para entrevistas y reuniones de producto. Pensado para personas con dislexia.'),
          h('div', { class: 'button-row' },
            mainAction(),
            started
              ? h('a', { class: 'button', href: '#/config' }, 'Ajustar mi lectura')
              : h('a', { class: 'button', href: '#/modulos' }, 'Ver los módulos')),
          h('dl', { class: 'facts' },
            fact(`${data.modules.length} módulos`, `en ${data.blocks.length} bloques`),
            fact('3 a 5 minutos', 'por módulo'),
            fact(`${minutes} minutos`, 'en total, a tu ritmo'))),
        flowArt()),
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
          : { title: '¿Empezamos?', text: 'Son 3 a 5 minutos por módulo. Puedes parar cuando quieras.' },
        h('div', { class: 'button-row' }, mainAction()),
        hasSavedData() ? resetControl(onReset) : null),
    ),
  ];
}
