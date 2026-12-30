// Vista 06 · Cierre de módulo: frases desbloqueadas + repaso.
import { h, icon, calmClosing, tag, announce, phrase, playButton, progressHeader, speechNotice } from '../ui.js';
import { completedCards } from '../store.js';
import * as speech from '../speech.js';

function listenAllButton(cards, list) {
  let playing = false;
  const label = h('span', {}, 'Escuchar todas');
  const btn = h('button', { type: 'button', class: 'button', 'aria-pressed': 'false' }, icon('play'), label);
  const mark = (i) => list.querySelectorAll('.summary__item').forEach((li, j) => li.classList.toggle('is-speaking', j === i));
  const set = (value) => {
    playing = value;
    btn.setAttribute('aria-pressed', String(value));
    btn.replaceChildren(icon(value ? 'pause' : 'play'), label);
    label.textContent = value ? 'Detener' : 'Escuchar todas';
    if (!value) mark(-1);
  };
  btn.addEventListener('click', () => {
    if (!speech.isSupported) return announce('Este navegador no puede leer en voz alta.');
    if (playing) { speech.stop(); set(false); return announce('Audio detenido'); }
    document.querySelectorAll('.play.is-playing').forEach((b) => b.dispatchEvent(new CustomEvent('audio:reset')));
    speech.speakSequence(cards.map((c) => c.phrase), {
      onStart: () => { set(true); announce('Reproduciendo todas las frases'); },
      onItem: mark,
      onEnd: () => set(false),
    });
  });
  return btn;
}

export function renderClosing(mod, nextModule, courseBlock) {
  const done = completedCards(mod.id);
  const cards = mod.cards.filter((c) => done.has(c.id));
  const complete = cards.length === mod.cards.length;
  const missing = mod.cards.length - cards.length;

  const list = h('ul', { class: 'summary', role: 'list' },
    cards.map((c) => h('li', { class: 'summary__item' },
      playButton({ text: c.phrase, label: `Escuchar frase: ${c.phrase}`, size: 'small', caption: false }),
      h('div', { class: 'summary__texts' }, phrase(c), h('p', { class: 'muted' }, c.spanishMeaning)),
    )),
  );

  return [
    progressHeader({ title: 'Cierre', subtitle: mod.title, back: { href: '#/modulos', label: 'Volver a los módulos' } }),
    h('main', { class: 'screen' },
      speechNotice(),
      h('section', { class: 'closing', 'aria-labelledby': 'closing-title' },
        tag(courseBlock.shortTitle),
        h('div', { class: 'stack' },
          h('h1', { id: 'closing-title', class: 'page-title', tabindex: '-1' },
            complete ? 'Módulo completado' : 'Resumen del módulo'),
          h('p', {}, cards.length === 1 ? 'Ya tienes 1 frase lista para usar.' : `Ya tienes ${cards.length} frases listas para usar.`),
          missing > 0 ? h('p', {}, missing === 1 ? 'Te queda 1 tarjeta por practicar.' : `Te quedan ${missing} tarjetas por practicar.`) : null),
        cards.length ? list : null,
        cards.length ? listenAllButton(cards, list) : null,
      ),
      calmClosing(
        nextModule
          ? { title: '¿Seguimos?', text: 'Puedes continuar ahora o volver otro día. Tu progreso está guardado.' }
          : { title: 'Terminaste el curso', text: 'Puedes repasar tus frases cuando quieras.' },
        h('nav', { class: 'actions', 'aria-label': 'Siguiente paso' },
          nextModule ? h('a', { class: 'button button--primary', href: nextModule.href }, `Seguir: ${nextModule.title}`) : null,
          h('a', { class: 'button', href: `#/m/${mod.id}/1` }, 'Repasar el módulo'),
          h('a', { class: 'button button--quiet', href: '#/modulos' }, 'Volver a los módulos'))),
    ),
  ];
}
