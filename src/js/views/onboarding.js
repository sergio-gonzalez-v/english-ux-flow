// Vistas 02 y 03 · Configuración visual y test de comodidad de lectura.
import { h, icon, announce, tag, fontSelector, rateSelector, themeSelector, progressHeader, speechNotice, PROFILE_LABELS } from '../ui.js';
import * as speech from '../speech.js';
import { getProfile, getRole, setProfile, DEFAULT_PROFILE } from '../store.js';

// Cada respuesta suma apoyo: 0 (poco) a 2 (mucho). No mide inglés ni diagnostica.
export const QUESTIONS = [
  {
    text: 'Al leer un texto largo, ¿cómo te sientes?',
    answers: ['Con comodidad', 'Me canso después de un rato', 'Me canso muy pronto'],
  },
  {
    text: 'Con una palabra nueva en inglés, ¿qué te ayuda más?',
    answers: ['Oírla una vez y seguir', 'Oírla y ver cómo suena', 'Oírla despacio varias veces'],
  },
  {
    text: 'Cuando dos palabras se parecen mucho, ¿qué te pasa?',
    answers: ['Las distingo rápido', 'A veces las confundo', 'Las confundo a menudo'],
  },
  {
    text: 'Para entender a alguien en inglés, ¿qué prefieres?',
    answers: ['Su velocidad normal', 'Un poco de tiempo extra', 'Que hable más lento'],
  },
];

export const levelFor = (score) => (score >= 6 ? 'alto' : score >= 3 ? 'medio' : 'ligero');

const CHANGES = {
  alto: ['Audio más lento al empezar', 'Guía de cómo suena siempre visible', 'Opciones fáciles de distinguir'],
  medio: ['Audio a velocidad normal, más lento en sonidos difíciles', 'Guía de cómo suena en cada lección', 'Opciones un poco parecidas'],
  ligero: ['Audio normal, más rápido en el último bloque', 'Guía de cómo suena cuando la pidas', 'Opciones muy parecidas, para afinar el oído'],
};

/** Lo que falta después del test: elegir perfil o, si ya se eligió, ver los módulos. */
const afterTest = () => (getRole() ? '#/modulos' : '#/rol');

const VOICE_SAMPLE = { audio: "Hello, let's practice your English today.", meaning: 'Hola, vamos a practicar tu inglés hoy.' };

/** Probar voz: oye la voz del dispositivo antes de empezar. La frase en inglés solo se oye, no se muestra. */
function voiceTest() {
  if (!speech.isSupported) return speechNotice();
  let playing = false;
  const text = h('span', {});
  const btn = h('button', { type: 'button', class: 'button' });
  const help = h('p', { class: 'muted' }, 'Oirás una frase corta en inglés con la velocidad elegida.');
  const set = (value) => {
    playing = value;
    text.textContent = value ? 'Detener' : 'Probar voz';
    btn.replaceChildren(icon(value ? 'pause' : 'sound'), text);
  };
  btn.addEventListener('click', () => {
    if (playing) { speech.stop(); set(false); announce('Audio detenido'); return; }
    speech.speak(VOICE_SAMPLE.audio, { onStart: () => set(true), onEnd: () => set(false) });
    help.textContent = `Dice: «${VOICE_SAMPLE.meaning}» ${speech.hasEnglishVoice()
      ? 'Si no la oyes, sube el volumen o abre el curso en Chrome, Edge o Safari.'
      : 'Este dispositivo no tiene una voz en inglés y puede sonar distinto. Prueba en Chrome, Edge o Safari.'}`;
  });
  set(false);
  return h('div', { class: 'voice-test' }, btn, help);
}

export function renderConfig() {
  return [
    progressHeader({ title: 'Paso 1 de 3', subtitle: 'Tu lectura', back: { href: '#/', label: 'Volver al inicio' }, settings: false }),
    h('main', { class: 'screen' },
      h('div', { class: 'stack' },
        h('h1', { class: 'page-title page-title--large', tabindex: '-1' }, 'Elige cómo quieres ', h('span', { class: 'accent' }, 'leer')),
        h('p', { class: 'lead' }, 'Lo ves al instante. Puedes cambiarlo cuando quieras en Ajustes.')),
      h('div', { class: 'a11y-bar' }, fontSelector(), themeSelector(), rateSelector()),
      voiceTest(),
      h('section', { class: 'step-card', 'aria-label': 'Ejemplo de lectura' },
        tag('Así se verá el texto'),
        h('p', {}, 'Escucha primero, lee después. Una idea por pantalla.')),
      h('nav', { class: 'actions', 'aria-label': 'Siguiente paso' },
        h('a', { class: 'button button--primary', href: getProfile() ? afterTest() : '#/test/1' }, 'Continuar')),
    ),
  ];
}

// Respuestas en curso. Se guardan en la caché solo al terminar el test.
let answers = [];
export const resetAnswers = () => { answers = []; };

/** Primera pregunta sin responder, para no saltarse pasos con un enlace directo. */
export const firstPending = () => {
  const i = QUESTIONS.findIndex((_, n) => answers[n] === undefined);
  return i === -1 ? QUESTIONS.length : i;
};

export function renderQuestion(index, data) {
  const q = QUESTIONS[index];
  const isLast = index === QUESTIONS.length - 1;
  const next = h('button', { type: 'button', class: 'button button--primary', hidden: answers[index] === undefined },
    isLast ? 'Ver mi resultado' : 'Siguiente');
  next.addEventListener('click', () => {
    if (!isLast) { location.hash = `#/test/${index + 2}`; return; }
    const score = answers.reduce((a, b) => a + b, 0);
    setProfile({ level: levelFor(score), score, answers: [...answers] }, data.modules);
    location.hash = '#/test/resultado';
  });

  const group = h('div', { class: 'options', role: 'group', 'aria-labelledby': 'question' });
  const paint = () => group.querySelectorAll('.option').forEach((b, i) => {
    const on = answers[index] === i;
    b.setAttribute('aria-pressed', String(on));
    if (on) b.dataset.state = 'selected'; else delete b.dataset.state;
    b.querySelector('.option__indicator').replaceChildren(...(on ? [icon('check')] : []));
  });
  q.answers.forEach((text, i) => group.append(
    h('button', { type: 'button', class: 'option', onClick: () => { answers[index] = i; paint(); next.hidden = false; } },
      h('span', { class: 'option__indicator', 'aria-hidden': 'true' }), h('span', {}, text))));
  paint();

  return [
    progressHeader({
      title: 'Paso 2 de 3', subtitle: 'Tu comodidad',
      back: index ? { href: `#/test/${index}`, label: 'Volver a la pregunta anterior' } : { href: '#/config', label: 'Volver al paso 1' },
    }),
    h('main', { class: 'screen' },
      index === 0 ? h('p', {}, 'Tus respuestas adaptan el curso a ti. No es un diagnóstico médico ni hay respuestas malas.') : null,
      h('section', { class: 'step-card', 'aria-labelledby': 'question' },
        tag(`Pregunta ${index + 1} de ${QUESTIONS.length}`),
        h('h1', { id: 'question', class: 'page-title', tabindex: '-1' }, q.text), group),
      h('nav', { class: 'actions', 'aria-label': 'Siguiente paso' },
        next,
        h('button', {
          type: 'button', class: 'button button--quiet', onClick: () => {
            setProfile({ level: DEFAULT_PROFILE, score: null, answers: [] }, data.modules);
            announce('Usarás el apoyo medio');
            location.hash = afterTest();
          },
        }, 'Saltar el test')),
    ),
  ];
}

export function renderResult() {
  const { level } = getProfile();
  return [
    progressHeader({ title: 'Paso 2 de 3', subtitle: 'Tu resultado', back: { href: '#/test/1', label: 'Volver a hacer el test' } }),
    h('main', { class: 'screen' },
      h('section', { class: 'step-card', 'aria-labelledby': 'result-title' },
        h('div', { class: 'stack' },
          tag('Tu curso está listo'),
          h('h1', { id: 'result-title', class: 'page-title page-title--large', tabindex: '-1' }, PROFILE_LABELS[level])),
        h('hr', { class: 'divider', 'aria-hidden': 'true' }),
        h('ul', { class: 'bullets', role: 'list' },
          CHANGES[level].map((t) => h('li', { class: 'bullets__item' }, icon('check'), h('span', {}, t)))),
        h('p', { class: 'muted' }, 'Es una adaptación, no un diagnóstico. Puedes repetir el test cuando quieras.')),
      h('nav', { class: 'actions', 'aria-label': 'Siguiente paso' },
        h('a', { class: 'button button--primary', href: afterTest() }, getRole() ? 'Ver mis módulos' : 'Elegir mi perfil')),
    ),
  ];
}
