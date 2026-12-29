// Vista 2 · Micro-lección: 1 idea por pantalla.
// Pantalla A (escuchar): ProgressHeader + AudioFirstCard.
// Pantalla B (practicar): ProgressHeader + pregunta + 2 QuickCheckOption.
import { h, icon, announce, phrase, phonetic, playButton, rateSelector, speechNotice } from '../ui.js';
import { markCardDone } from '../store.js';

export function progressHeader({ step, total, moduleTitle, stage }) {
  return h('header', { class: 'progress-header' },
    h('a', { class: 'icon-btn', href: '#/', 'aria-label': 'Volver a los módulos' }, icon('back')),
    h('div', { class: 'progress-header__text' },
      h('p', { class: 'progress-header__step' }, total ? `Paso ${step} / ${total}` : step, stage ? ` · ${stage}` : ''),
      h('p', { class: 'progress-header__module' }, moduleTitle),
    ),
  );
}

function audioFirstCard(card) {
  const phraseEl = phrase(card);
  return h('section', { class: 'audio-card', 'aria-labelledby': 'audio-title' },
    h('h1', { id: 'audio-title', class: 'page-title', tabindex: '-1' }, 'Escucha la frase'),
    playButton({ text: card.phrase, label: `Escuchar frase: ${card.phrase}`, highlightIn: phraseEl }),
    rateSelector({ compact: true }),
    h('div', { class: 'audio-card__block' },
      h('h2', { class: 'label' }, 'Cómo suena'),
      phonetic(card.phoneticEs),
    ),
    h('div', { class: 'audio-card__block' },
      h('h2', { class: 'label' }, 'Frase'),
      phraseEl,
    ),
    h('div', { class: 'audio-card__block' },
      h('h2', { class: 'label' }, 'Significa'),
      h('p', {}, card.spanishMeaning),
    ),
  );
}

export function renderListen(mod, index) {
  const card = mod.cards[index];
  const n = index + 1;
  return [
    progressHeader({ step: n, total: mod.cards.length, moduleTitle: mod.title, stage: 'Escuchar' }),
    speechNotice(),
    audioFirstCard(card),
    h('nav', { class: 'actions', 'aria-label': 'Siguiente paso' },
      h('a', { class: 'button button--primary', href: `#/m/${mod.id}/${n}/practica` }, 'Practicar'),
    ),
  ];
}

function optionButton(option, qc, { onCorrect }) {
  const feedback = h('span', { class: 'option__feedback', hidden: true });
  const indicator = h('span', { class: 'option__indicator', 'aria-hidden': 'true' });
  const btn = h('button', { type: 'button', class: 'option' },
    indicator,
    h('span', { class: 'option__texts' },
      h('span', { class: 'option__text' }, option.text),
      feedback,
    ),
  );
  btn.addEventListener('click', () => {
    if (option.isCorrect) {
      btn.dataset.state = 'ok';
      indicator.replaceChildren(icon('check'));
      feedback.textContent = qc.feedbackOk;
      feedback.hidden = false;
      onCorrect(btn);
    } else {
      btn.dataset.state = 'review';
      feedback.textContent = qc.feedbackRetry;
      feedback.hidden = false;
      announce(qc.feedbackRetry);
    }
  });
  return btn;
}

export function renderPractice(mod, index) {
  const card = mod.cards[index];
  const qc = card.quickCheck;
  const n = index + 1;
  const isLast = n === mod.cards.length;
  const nextHref = isLast ? `#/m/${mod.id}/cierre` : `#/m/${mod.id}/${n + 1}`;
  const next = h('a', { class: 'button button--primary', href: nextHref, hidden: true },
    isLast ? 'Ver el cierre del módulo' : 'Siguiente tarjeta');

  const options = h('div', { class: 'options', role: 'group', 'aria-labelledby': 'question' });
  qc.options.forEach((o) => options.append(optionButton(o, qc, {
    onCorrect: () => {
      markCardDone(mod.id, card.id);
      options.querySelectorAll('.option').forEach((b) => { b.disabled = true; });
      next.hidden = false;
      announce(qc.feedbackOk);
      next.focus();
    },
  })));

  const listen = qc.type === 'listen';
  return [
    progressHeader({ step: n, total: mod.cards.length, moduleTitle: mod.title, stage: 'Practicar' }),
    speechNotice(),
    h('section', { class: 'practice', 'aria-labelledby': 'question' },
      h('h1', { id: 'question', class: 'page-title', tabindex: '-1' }, qc.question),
      playButton({ text: card.phrase, label: listen ? 'Escuchar la frase otra vez' : `Escuchar frase: ${card.phrase}`, size: 'small' }),
      // En las preguntas de oído la frase no se muestra escrita (RN-11).
      listen ? null : phrase(card),
      options,
    ),
    h('nav', { class: 'actions', 'aria-label': 'Siguiente paso' },
      next,
      h('a', { class: 'button', href: `#/m/${mod.id}/${n}` }, 'Volver a la frase'),
    ),
  ];
}
