// Vista 01 · Dashboard: contexto del curso y botón Comenzar o Continuar.
import { h, icon, progressHeader, resetControl, speechNotice } from '../ui.js';
import { hasStarted, getProfile } from '../store.js';

const METHOD = [
  { icon: 'sound', title: 'Escucha', text: 'Primero oyes la frase, a tu velocidad.' },
  { icon: 'text', title: 'Lee', text: 'Después ves cómo suena y qué significa.' },
  { icon: 'check', title: 'Practica', text: 'Eliges entre 2 opciones, sin escribir.' },
];

export function renderDashboard(data, { onReset }) {
  const started = hasStarted();
  const minutes = data.modules.reduce((sum, m) => sum + m.durationMinutes, 0);
  const fact = (term, text) => h('div', { class: 'facts__item' }, h('dt', {}, term), h('dd', {}, text));

  return [
    progressHeader({ title: 'English UX Flow' }),
    h('main', { class: 'screen' },
      h('section', { class: 'hero', 'aria-labelledby': 'hero-title' },
        h('h1', { id: 'hero-title', class: 'hero__title', tabindex: '-1' }, 'Habla inglés en tu trabajo de UX'),
        h('p', {}, 'Frases cortas para entrevistas y reuniones de producto. Pensado para personas con dislexia.'),
        h('a', { class: 'button button--primary', href: getProfile() ? '#/modulos' : '#/config' },
          started ? 'Continuar curso' : 'Comenzar curso'),
      ),
      speechNotice(),
      h('dl', { class: 'facts' },
        fact(`${data.modules.length} módulos`, `en ${data.blocks.length} bloques`),
        fact('3 a 5 minutos', 'por módulo'),
        fact(`${minutes} minutos`, 'en total, a tu ritmo'),
      ),
      h('section', { class: 'section', 'aria-labelledby': 'method-title' },
        h('h2', { id: 'method-title', class: 'section-title' }, 'El audio va primero'),
        h('ol', { class: 'steps', role: 'list' }, METHOD.map((m) => h('li', { class: 'steps__item' },
          h('span', { class: 'steps__icon' }, icon(m.icon)),
          h('div', {}, h('p', { class: 'steps__title' }, m.title), h('p', { class: 'muted' }, m.text)),
        ))),
      ),
      h('section', { class: 'section', 'aria-labelledby': 'blocks-title' },
        h('h2', { id: 'blocks-title', class: 'section-title' }, 'Qué vas a practicar'),
        h('ul', { class: 'steps', role: 'list' }, data.blocks.map((b) => h('li', {},
          h('p', { class: 'steps__title' }, b.title), h('p', { class: 'muted' }, b.summary)))),
      ),
      started ? resetControl(onReset) : null,
    ),
  ];
}
