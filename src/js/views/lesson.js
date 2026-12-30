// Vista 05 · Micro-lección: 1 idea por pantalla, adaptada al perfil.
// Pantalla A (escuchar): AudioFirstCard. Pantalla B (practicar): pregunta + 2 QuickCheckOption.
import { h, icon, announce, phrase, phonetic, playButton, progressHeader, rateSelector, speechNotice, tag } from '../ui.js';
import { adaptationFor, markCardDone } from '../store.js';

const header = (mod, n, stage) => progressHeader({
  title: `${stage} ${n}/${mod.cards.length}`, subtitle: mod.title,
  back: { href: '#/modulos', label: 'Volver a los módulos' },
});

const block = (label, ...content) => h('div', { class: 'audio-card__block' }, h('h2', { class: 'label' }, label), content);

/** Guía fonética: visible, o tras un botón en el perfil ligero. Nunca se elimina. */
function phoneticBlock(card, mode) {
  const guide = phonetic(card.phoneticEs);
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
    h('main', { class: 'screen' },
      speechNotice(),
      h('section', { class: 'audio-card', 'aria-labelledby': 'audio-title' },
        tag(courseBlock.shortTitle),
        h('h1', { id: 'audio-title', class: 'card-title', tabindex: '-1' }, 'Escucha la frase'),
        playButton({ text: card.phrase, label: `Escuchar frase: ${card.phrase}`, highlightIn: phraseEl }),
        rateSelector({ compact: true }),
        h('hr', { class: 'divider', 'aria-hidden': 'true' }),
        phoneticBlock(card, adaptationFor(mod).phonetics),
        block('Frase', phraseEl),
        block('Significa', h('p', {}, card.spanishMeaning)),
      ),
      h('nav', { class: 'actions', 'aria-label': 'Siguiente paso' },
        h('a', { class: 'button button--primary', href: `#/m/${mod.id}/${index + 1}/practica` }, 'Practicar')),
    ),
  ];
}

/** Siempre 2 opciones: la correcta y la distractora del perfil. */
function optionsFor(qc, { distractor, showGloss }) {
  const list = [{ ...qc.distractors[distractor], isCorrect: false }];
  list.splice(qc.correctPosition, 0, { ...qc.correct, isCorrect: true });
  return list.map((o) => ({ ...o, gloss: showGloss ? o.gloss : null }));
}

function optionRow(option, qc, onCorrect) {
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
      feedback.textContent = qc.feedbackOk;
      onCorrect();
    } else {
      btn.dataset.state = 'review';
      feedback.textContent = qc.feedbackRetry;
      announce(qc.feedbackRetry);
    }
  });
  // Una opción en inglés también se puede escuchar (RN-08).
  return h('div', { class: 'option-row' },
    option.say ? playButton({ text: option.say, label: `Escuchar opción: ${option.say}`, size: 'small', caption: false }) : null, btn);
}

export function renderPractice(mod, index, nextHref, courseBlock) {
  const card = mod.cards[index];
  const qc = card.quickCheck;
  const adaptation = adaptationFor(mod);
  const next = h('a', { class: 'button button--primary', href: nextHref, hidden: true },
    index + 1 === mod.cards.length ? 'Ver el cierre' : 'Siguiente frase');

  const options = h('div', { class: 'options', role: 'group', 'aria-labelledby': 'question' });
  optionsFor(qc, adaptation).forEach((o) => options.append(optionRow(o, qc, () => {
    markCardDone(mod.id, card.id);
    options.querySelectorAll('.option').forEach((b) => { b.disabled = true; });
    next.hidden = false;
    announce(qc.feedbackOk);
    next.focus();
  })));

  const listen = qc.type === 'listen';
  return [
    header(mod, index + 1, 'Practicar'),
    h('main', { class: 'screen' },
      speechNotice(),
      h('section', { class: 'practice', 'aria-labelledby': 'question' },
        tag(courseBlock.shortTitle),
        h('h1', { id: 'question', class: 'card-title', tabindex: '-1' }, qc.question),
        playButton({ text: card.phrase, label: listen ? 'Escuchar la frase otra vez' : `Escuchar frase: ${card.phrase}`, size: 'small' }),
        // En las preguntas de oído la frase no se muestra escrita (RN-11).
        listen ? null : phrase(card),
        adaptation.phonetics === 'always' ? block('Cómo suena', phonetic(card.phoneticEs)) : null,
        options),
      h('nav', { class: 'actions', 'aria-label': 'Siguiente paso' },
        next,
        h('a', { class: 'button', href: `#/m/${mod.id}/${index + 1}` }, 'Volver a la frase')),
    ),
  ];
}
