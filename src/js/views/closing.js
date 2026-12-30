// Vista 06 · Cierre de módulo: frases desbloqueadas, repaso y botones Guardar y «Me costó».
import { h, calmClosing, listenAllButton, phraseList, progressHeader, speechNotice, tag } from '../ui.js';
import { completedCards } from '../store.js';

export function renderClosing(mod, nextModule, courseBlock) {
  const done = completedCards(mod.id);
  const cards = mod.cards.filter((c) => done.has(c.id));
  const complete = cards.length === mod.cards.length;
  const missing = mod.cards.length - cards.length;

  const list = phraseList(cards);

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
          : { title: 'Terminaste tu ruta', text: 'Puedes repasar tus frases cuando quieras.' },
        h('nav', { class: 'actions', 'aria-label': 'Siguiente paso' },
          nextModule ? h('a', { class: 'button button--primary', href: nextModule.href }, `Seguir: ${nextModule.title}`) : null,
          h('a', { class: 'button', href: `#/m/${mod.id}/1` }, 'Repasar el módulo'),
          h('a', { class: 'button button--quiet', href: '#/modulos' }, 'Volver a los módulos'))),
    ),
  ];
}
