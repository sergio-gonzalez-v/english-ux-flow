// Vista 01 · Dashboard: hero oscuro con resumen de progreso, método, bloques y cierre.
import { h, icon, calmClosing, progressBar, progressHeader, resetControl, routeSize, speechNotice, stepMark } from '../ui.js';
import { hasSavedData, hasStarted, getProfile, getRole } from '../store.js';
import { isComplete, nextPending } from './home.js';

const STEPS = [
  { title: 'Escucha', text: 'Primero oyes la frase, a tu velocidad.' },
  { title: 'Identifica', text: 'Después ves cómo suena y qué significa.' },
  { title: 'Practica', text: 'Eliges entre 2 opciones, sin escribir.' },
  { title: 'Domina', text: 'Repasas tus 3 frases al cerrar el módulo.' },
];

/** Bloques de la ruta con su avance. */
const blockProgress = (data) => data.blocks.map((b) => {
  const mods = data.modules.filter((m) => m.block === b.id);
  return { block: b, total: mods.length, done: mods.filter(isComplete).length };
});

/** ProgressSummaryCard: barra, hitos por bloque y siguiente módulo pendiente. */
function progressSummary(data, started) {
  const blocks = blockProgress(data);
  const done = blocks.reduce((sum, b) => sum + b.done, 0);
  const next = started ? nextPending(data.modules) : null;
  return h('section', { class: 'progress-summary', 'aria-labelledby': 'progress-title' },
    h('div', { class: 'stack' },
      h('h2', { id: 'progress-title', class: 'card-title' }, 'Tu progreso'),
      h('p', {}, `${done} de ${data.modules.length} módulos listos`),
      progressBar(done, data.modules.length)),
    h('ul', { class: 'milestones', role: 'list' }, blocks.map((b, i) => h('li', { class: 'milestones__item' },
      stepMark(i + 1, b.done === b.total),
      h('div', {},
        h('p', { class: 'steps__title' }, b.block.shortTitle),
        h('p', { class: 'label' }, b.done === b.total ? 'Completado' : `${b.done} de ${b.total} módulos`))))),
    next ? h('a', { class: 'button', href: next.href }, `Seguir: ${next.title}`, icon('next')) : null);
}

export function renderDashboard(data, { onReset, justReset = false }) {
  const started = hasStarted();
  const mainAction = () => h('a', { class: 'button button--primary', href: !getProfile() ? '#/config' : getRole() ? '#/modulos' : '#/rol' },
    started ? 'Continuar curso' : 'Comenzar curso');

  return [
    progressHeader(),
    h('main', {},
      h('div', { class: 'hero-banner' },
        h('div', { class: 'screen screen--wide' },
          justReset ? h('p', { class: 'notice' }, 'Listo, el curso se reinició. Todo empieza de cero.') : null,
          h('div', { class: 'hero' },
            h('section', { class: 'hero__text', 'aria-labelledby': 'hero-title' },
              h('p', { class: 'eyebrow' }, 'English UX Flow · Audio-First'),
              h('h1', { id: 'hero-title', class: 'hero__title', tabindex: '-1' },
                'Habla inglés en ', h('span', { class: 'accent' }, 'tu\u00a0trabajo')),
              h('p', { class: 'lead' }, 'Frases cortas para tus reuniones y entrevistas. Pensado para personas con dislexia.'),
              h('div', { class: 'button-row' },
                mainAction(),
                started ? h('a', { class: 'button', href: '#/config' }, 'Ajustar mi lectura') : null),
              // Un solo camino de entrada: sin atajos que salten la configuración.
              getRole()
                ? h('p', {}, h('strong', {}, `Ruta: ${data.profile.label}`), ` ·\u00a0${routeSize(data)}`)
                : h('p', {}, 'Empiezas con 3 pasos cortos: tu lectura, tu comodidad y tu perfil.')),
            progressSummary(data, started)))),
      h('div', { class: 'screen screen--wide' },
        speechNotice(),
        h('section', { class: 'section', 'aria-labelledby': 'method-title' },
          h('div', { class: 'stack' },
            h('p', { class: 'eyebrow' }, 'Método'),
            h('h2', { id: 'method-title', class: 'section-title' }, 'El audio va primero')),
          h('ol', { class: 'steps', role: 'list' }, STEPS.map((s, i) => h('li', { class: 'steps__item' },
            stepMark(i + 1),
            h('div', {}, h('p', { class: 'steps__title' }, s.title), h('p', { class: 'muted' }, s.text)))))),
        h('section', { class: 'section', 'aria-labelledby': 'blocks-title' },
          h('div', { class: 'stack' },
            h('p', { class: 'eyebrow' }, 'Recorrido'),
            h('h2', { id: 'blocks-title', class: 'section-title' }, 'Qué vas a practicar')),
          h('ol', { class: 'steps', role: 'list' }, blockProgress(data).map((b, i) => h('li', { class: 'steps__item' },
            stepMark(i + 1, b.done === b.total),
            h('div', {},
              h('p', { class: 'steps__title' }, b.block.title),
              h('p', { class: 'muted' }, b.block.summary),
              h('p', { class: 'label' }, b.done === b.total ? 'Completado' : `${b.total} módulos`)))))),
        calmClosing(
          started
            ? { title: '¿Seguimos?', text: 'Tu progreso está guardado. Puedes parar cuando quieras.' }
            : { title: '¿Empezamos?', text: 'Son unos 4 minutos por módulo. Puedes parar cuando quieras.' },
          h('div', { class: 'button-row' }, mainAction()),
          hasSavedData() ? resetControl(onReset) : null)),
    ),
  ];
}
