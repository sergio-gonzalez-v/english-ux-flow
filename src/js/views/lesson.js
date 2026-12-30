// Vista 05 · Micro-lección: 1 idea por pantalla, adaptada al perfil.
// Pantalla A (escuchar): AudioPlayerCard. Pantalla B (practicar): pregunta + 2 PracticeOptionCard.
import {
  h, icon, announce, hardButton, lingLegend, phrase, phonetic, playButton, progressHeader, rateSelector, saveButton, speechNotice, tag,
} from '../ui.js';
import { adaptationFor, markCardDone } from '../store.js';

const header = (mod, n, stage) => progressHeader({
  title: `${stage} ${n}/${mod.cards.length}`, subtitle: mod.title,
  back: { href: '#/modulos', label: 'Volver a los módulos' },
  segments: { current: n, total: mod.cards.length },
});

const block = (label, ...content) => h('div', { class: 'audio-card__block' }, h('h2', { class: 'label' }, label), content);

/** Guía fonética: visible, o tras un botón en el perfil ligero. Nunca se elimina. */
function phoneticBlock(card, mode) {
  const guide = phonetic(card.phonetic);
  if (mode !== 'onDemand') return block('Cómo suena', guide);
  guide.hidden = true;
  const btn = h('button', { type: 'button', class: 'button button--quiet', 'aria-expanded': 'false' }, 'Ver cómo suena');
  btn.addEventListener('click', () => {
    guide.hidden = !guide.hidden;
    btn.setAttribute('aria-expanded', String(!guide.hidden));
    btn.textContent = guide.hidden ? 'Ver cómo suena' : 'Ocultar cómo suena';
  });
  return h('div', { class: 'audio-card__block' }, btn, guide);
}

export function renderListen(mod, index, courseBlock) {
  const card = mod.cards[index];
  const phraseEl = phrase(card);
  return [
    header(mod, index + 1, 'Escuchar'),
    h('main', { class: 'screen screen--lesson' },
      speechNotice(),
      h('section', { class: 'audio-card', 'aria-labelledby': 'audio-title' },
        h('div', { class: 'audio-card__top' }, tag(courseBlock.shortTitle), saveButton(card)),
        h('h1', { id: 'audio-title', class: 'card-title', tabindex: '-1' }, 'Escucha la frase'),
        playButton({ text: card.audio, label: `Escuchar frase: ${card.phrase}`, highlightIn: phraseEl }),
        rateSelector({ compact: true }),
        phoneticBlock(card, adaptationFor(mod).phonetics),
        block('Frase', phraseEl, lingLegend()),
        block('Significa', h('p', {}, card.meaning)),
      ),
      h('nav', { class: 'actions', 'aria-label': 'Siguiente paso' },
        h('a', { class: 'button button--primary', href: `#/m/${mod.id}/${index + 1}/practica` }, 'Practicar')),
    ),
  ];
}

/** Siempre 2 opciones: la correcta y la distractora del perfil. */
function optionsFor(card, { distractor, showGloss }) {
  const list = [{ ...card.options.distractors[distractor], isCorrect: false }];
  list.splice(card.correctPosition, 0, { ...card.options.correct, isCorrect: true });
  return list.map((o) => ({ ...o, gloss: showGloss ? o.gloss : null }));
}

function optionRow(option, card, onCorrect) {
  const feedback = h('span', { hidden: true });
  const indicator = h('span', { class: 'option__indicator', 'aria-hidden': 'true' });
  const btn = h('button', { type: 'button', class: 'option' },
    indicator,
    h('span', { class: 'option__texts' },
      h('span', { lang: option.say ? 'en' : null }, option.text),
      option.gloss ? h('span', { class: 'label' }, option.gloss) : null,
      feedback));
  btn.addEventListener('click', () => {
    feedback.hidden = false;
    if (option.isCorrect) {
      btn.dataset.state = 'ok';
      indicator.replaceChildren(icon('check'));
      feedback.textContent = card.feedbackOk;
      onCorrect();
    } else {
      btn.dataset.state = 'review';
      feedback.textContent = card.feedbackRetry;
      announce(card.feedbackRetry);
    }
  });
  // Una opción en inglés también se puede escuchar (RN-08).
  return h('div', { class: 'option-row' },
    option.say ? playButton({ text: option.say, label: `Escuchar opción: ${option.say}`, size: 'small', caption: false }) : null, btn);
}

export function renderPractice(mod, index, nextHref, courseBlock) {
  const card = mod.cards[index];
  const adaptation = adaptationFor(mod);
  const next = h('a', { class: 'button button--primary', href: nextHref, hidden: true },
    index + 1 === mod.cards.length ? 'Ver el cierre' : 'Siguiente frase');

  const options = h('div', { class: 'options', role: 'group', 'aria-labelledby': 'question' });
  optionsFor(card, adaptation).forEach((o) => options.append(optionRow(o, card, () => {
    markCardDone(mod.id, card.id);
    options.querySelectorAll('.option').forEach((b) => { b.disabled = true; });
    next.hidden = false;
    announce(card.feedbackOk);
    next.focus();
  })));

  const listen = card.practice === 'listen';
  return [
    header(mod, index + 1, 'Practicar'),
    h('main', { class: 'screen screen--lesson' },
      speechNotice(),
      h('section', { class: 'practice', 'aria-labelledby': 'question' },
        tag(courseBlock.shortTitle),
        h('h1', { id: 'question', class: 'card-title', tabindex: '-1' }, card.question),
        playButton({ text: card.audio, label: listen ? 'Escuchar la frase otra vez' : `Escuchar frase: ${card.phrase}`, size: 'small' }),
        // En las preguntas de oído la frase no se muestra escrita (RN-11).
        listen ? null : phrase(card),
        adaptation.phonetics === 'always' ? block('Cómo suena', phonetic(card.phonetic)) : null,
        options,
        h('div', { class: 'mark-row' }, hardButton(card))),
      h('nav', { class: 'actions', 'aria-label': 'Siguiente paso' },
        next,
        h('a', { class: 'button button--quiet', href: `#/m/${mod.id}/${index + 1}` }, 'Volver a la frase')),
    ),
  ];
}
