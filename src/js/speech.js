// Audio-First con Web Speech API (RN-08 a RN-10). Sin servicios externos.
import { activeRate } from './store.js';

const synth = typeof window !== 'undefined' ? window.speechSynthesis : undefined;
export const isSupported = Boolean(synth && 'SpeechSynthesisUtterance' in window);

let voice = null;

function pickVoice() {
  if (!isSupported) return;
  const voices = synth.getVoices();
  const byLang = (prefix) => voices.filter((v) => v.lang.replace('_', '-').startsWith(prefix));
  const us = byLang('en-US');
  const gb = byLang('en-GB');
  const en = byLang('en');
  // Preferir voces locales (sin red) y luego cualquier en-US, en-GB o en.
  voice =
    us.find((v) => v.localService) || us[0] ||
    gb.find((v) => v.localService) || gb[0] ||
    en[0] || null;
}

/** Hay una voz en inglés instalada en el dispositivo o en el navegador. */
export function hasEnglishVoice() {
  if (!voice) pickVoice();
  return Boolean(voice);
}

if (isSupported) {
  pickVoice();
  synth.addEventListener?.('voiceschanged', pickVoice);
}

/**
 * Lee un texto en inglés.
 * @param {string} text
 * @param {{onStart?:()=>void, onEnd?:()=>void, onBoundary?:(charIndex:number)=>void}} [handlers]
 */
export function speak(text, handlers = {}) {
  generation++;
  return speakRaw(text, handlers);
}

// Cada llamada pública nueva o stop() invalida la secuencia en curso.
let generation = 0;

function speakRaw(text, handlers) {
  if (!isSupported) return false;
  synth.cancel();
  if (!voice) pickVoice();
  const u = new SpeechSynthesisUtterance(text);
  u.lang = voice?.lang || 'en-US';
  if (voice) u.voice = voice;
  u.rate = activeRate();
  // Un audio interrumpido por otro no debe tocar la interfaz del nuevo.
  const g = generation;
  const live = (fn) => (...args) => { if (g === generation) fn?.(...args); };
  u.onstart = live(handlers.onStart);
  u.onend = live(handlers.onEnd);
  u.onerror = live(handlers.onEnd);
  u.onboundary = live((e) => {
    if (e.name === 'word' || e.name === undefined) handlers.onBoundary?.(e.charIndex);
  });
  synth.speak(u);
  return true;
}

/** Lee varios textos seguidos (repaso del módulo). */
export function speakSequence(texts, handlers = {}) {
  if (!isSupported || !texts.length) return false;
  const mine = ++generation;
  let i = 0;
  const next = () => {
    if (mine !== generation) return;
    if (i >= texts.length) return handlers.onEnd?.();
    const index = i++;
    handlers.onItem?.(index);
    speakRaw(texts[index], { onEnd: next });
  };
  handlers.onStart?.();
  next();
  return true;
}

export function stop() {
  generation++;
  if (isSupported) synth.cancel();
}
