// Piezas compartidas de interfaz. Todo se crea con nodos del DOM (sin innerHTML con datos).
import { getPrefs, setPref, activeRate, RATES, FONTS, THEMES } from './store.js';
import * as speech from './speech.js';

/** Crea un elemento: h('p', { class: 'x', onClick: fn }, 'texto', otroNodo) */
export function h(tag, attrs = {}, ...children) {
  const el = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs || {})) {
    if (v === false || v === null || v === undefined) continue;
    if (k.startsWith('on') && typeof v === 'function') el.addEventListener(k.slice(2).toLowerCase(), v);
    else if (k === 'class') el.className = v;
    else if (k === 'dataset') Object.assign(el.dataset, v);
    else el.setAttribute(k, v === true ? '' : v);
  }
  for (const c of children.flat(Infinity)) {
    if (c === null || c === undefined || c === false) continue;
    el.append(c instanceof Node ? c : document.createTextNode(String(c)));
  }
  return el;
}

const SVG_NS = 'http://www.w3.org/2000/svg';
const ICONS = {
  play: [['path', { d: 'M8 4.5 20 12 8 19.5Z', fill: 'currentColor' }]],
  pause: [
    ['rect', { x: 6, y: 4, width: 4, height: 16, rx: 1, fill: 'currentColor' }],
    ['rect', { x: 14, y: 4, width: 4, height: 16, rx: 1, fill: 'currentColor' }],
  ],
  back: [['path', { d: 'M15 5 8 12l7 7', fill: 'none', stroke: 'currentColor', 'stroke-width': 2.5, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }]],
  close: [['path', { d: 'M6 6l12 12M18 6 6 18', fill: 'none', stroke: 'currentColor', 'stroke-width': 2.5, 'stroke-linecap': 'round' }]],
  sound: [
    ['path', { d: 'M4 9.5v5h3.5L12 18.5v-13L7.5 9.5Z', fill: 'currentColor' }],
    ['path', { d: 'M15.5 9a4.5 4.5 0 0 1 0 6M18 6.5a8 8 0 0 1 0 11', fill: 'none', stroke: 'currentColor', 'stroke-width': 2, 'stroke-linecap': 'round' }],
  ],
  text: [['path', { d: 'M5 7h14M5 12h14M5 17h8', fill: 'none', stroke: 'currentColor', 'stroke-width': 2.5, 'stroke-linecap': 'round' }]],
  next: [['path', { d: 'M5 12h13M13 6.5 18.5 12 13 17.5', fill: 'none', stroke: 'currentColor', 'stroke-width': 2.5, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }]],
  check: [['path', { d: 'm5 12.5 5 4.5 9-10', fill: 'none', stroke: 'currentColor', 'stroke-width': 2.5, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }]],
};

/** Íconos decorativos: el nombre accesible lo da siempre el botón que los contiene. */
export function icon(name) {
  const svg = document.createElementNS(SVG_NS, 'svg');
  svg.setAttribute('viewBox', '0 0 24 24');
  svg.setAttribute('aria-hidden', 'true');
  svg.setAttribute('focusable', 'false');
  svg.classList.add('icon');
  for (const [tag, attrs] of ICONS[name]) {
    const node = document.createElementNS(SVG_NS, tag);
    for (const [k, v] of Object.entries(attrs)) node.setAttribute(k, v);
    svg.append(node);
  }
  return svg;
}

/** Esquema de un teléfono con el botón de audio en el centro. Solo decorativo. */
export function phoneArt() {
  const svg = document.createElementNS(SVG_NS, 'svg');
  svg.setAttribute('viewBox', '0 0 160 300');
  svg.setAttribute('aria-hidden', 'true');
  svg.setAttribute('focusable', 'false');
  svg.classList.add('flow__phone');
  const parts = [
    ['rect', 'is-surface', { x: 2, y: 2, width: 156, height: 296, rx: 22 }],
    ['rect', 'is-line', { x: 60, y: 14, width: 40, height: 5, rx: 2.5 }],
    ['rect', 'is-line', { x: 20, y: 40, width: 84, height: 9, rx: 4.5 }],
    ['circle', 'is-action', { cx: 58, cy: 124, r: 28 }],
    ['path', 'is-on-action', { d: 'M50 111 72 124 50 137Z' }],
    ['rect', 'is-line', { x: 20, y: 184, width: 120, height: 7, rx: 3.5 }],
    ['rect', 'is-line', { x: 20, y: 202, width: 92, height: 7, rx: 3.5 }],
    ['rect', 'is-action', { x: 20, y: 252, width: 120, height: 24, rx: 12 }],
  ];
  for (const [tag, cls, attrs] of parts) {
    const node = document.createElementNS(SVG_NS, tag);
    node.setAttribute('class', cls);
    for (const [k, v] of Object.entries(attrs)) node.setAttribute(k, v);
    svg.append(node);
  }
  return svg;
}

/** Etiqueta pequeña con el bloque o el paso. */
export const tag = (text) => h('p', { class: 'tag' }, text);

/** Mensajes de estado para lectores de pantalla (WCAG 4.1.3), sin mover el foco. */
export function announce(message) {
  const region = document.getElementById('live-region');
  if (!region) return;
  region.textContent = '';
  // Un pequeño retraso garantiza que el mismo mensaje se anuncie dos veces seguidas.
  setTimeout(() => { region.textContent = message; }, 50);
}

let groupCount = 0;

/**
 * Grupo de opciones tipo chip con radios nativos (flechas del teclado incluidas).
 * @param {{legend:string, kind:'font'|'theme'|'rate', options:{value:string,label:string}[], value:string, onChange:(v:string)=>void, compact?:boolean}} cfg
 */
export function chipGroup({ legend, kind, options, value, onChange, compact = false }) {
  const name = `chips-${++groupCount}`;
  return h('fieldset', {
    class: `chip-group chip-group--${kind}${compact ? ' chip-group--compact' : ''}`,
    style: `--chip-columns: ${options.length}`,
    dataset: { kind },
  },
    h('legend', { class: 'chip-group__legend' }, legend),
    h('div', { class: 'chip-group__options' },
      options.map((o) => h('label', { class: 'chip', 'data-font': kind === 'font' ? o.value : null },
        h('input', {
          class: 'chip__input', type: 'radio', name, value: o.value,
          checked: String(o.value) === String(value),
          onChange: (e) => onChange(e.target.value),
        }),
        h('span', { class: 'chip__box' },
          kind === 'theme' ? h('span', { class: 'swatch', dataset: { theme: o.value } }, icon('check')) : icon('check'),
          h('span', {}, o.label)),
      )),
    ),
  );
}

export const FONT_LABELS = { lexend: 'Lexend', atkinson: 'Atkinson' };
export const THEME_LABELS = { cream: 'Crema', peach: 'Melocotón', dark: 'Oscuro' };
export const PROFILE_LABELS = { alto: 'Apoyo alto', medio: 'Apoyo medio', ligero: 'Apoyo ligero' };
export const rateLabel = (r) => `${r}x`;

/** Un mismo ajuste puede estar dos veces en pantalla (panel y página): se sincronizan. */
function syncChips(kind, value) {
  document.querySelectorAll(`[data-kind="${kind}"] .chip__input`).forEach((i) => { i.checked = i.value === String(value); });
}

export function fontSelector() {
  return chipGroup({
    legend: 'Tipo de letra', kind: 'font',
    options: FONTS.map((f) => ({ value: f, label: FONT_LABELS[f] })),
    value: getPrefs().font,
    onChange: (v) => { setPref('font', v); syncChips('font', v); announce(`Letra ${FONT_LABELS[v]}`); },
  });
}

export function themeSelector() {
  return chipGroup({
    legend: 'Fondo', kind: 'theme',
    options: THEMES.map((t) => ({ value: t, label: THEME_LABELS[t] })),
    value: getPrefs().theme,
    onChange: (v) => { setPref('theme', v); syncChips('theme', v); announce(`Fondo ${THEME_LABELS[v]}`); },
  });
}

export function rateSelector({ compact = false } = {}) {
  return chipGroup({
    legend: 'Velocidad del audio', kind: 'rate', compact,
    options: RATES.map((r) => ({ value: String(r), label: rateLabel(r) })),
    value: String(activeRate()),
    onChange: (v) => { setPref('rate', Number(v)); syncChips('rate', v); announce(`Velocidad ${rateLabel(v)}`); },
  });
}

let roleLabel = '';
/** Nombre de la ruta activa, para los ajustes de la cabecera. */
export const setRoleLabel = (label) => { roleLabel = label; };

/** RouteSummary: ruta activa y acceso para cambiarla. */
export function routeSummary({ profile, modules }, chosen) {
  const minutes = Math.round(modules.reduce((sum, m) => sum + m.durationMinutes, 0) / 5) * 5;
  return h('div', { class: 'route', role: 'group', 'aria-label': 'Tu ruta' },
    h('p', {}, h('strong', {}, `Ruta: ${profile.label}`), ` ·\u00a0${modules.length}\u00a0módulos ·\u00a0~${minutes}\u00a0min`),
    h('a', { class: 'button button--quiet', href: '#/rol' }, chosen ? 'Cambiar perfil' : 'Elegir mi perfil'));
}

/** AccessibilityQuickDrawer: panel dentro de la página (no modal), con AccessibilityBar. */
function quickDrawer(roleLink) {
  const drawer = h('section', { class: 'drawer', id: 'quick-drawer', 'aria-label': 'Ajustes de lectura y audio', hidden: true },
    h('div', { class: 'a11y-bar' }, fontSelector(), themeSelector(), rateSelector(),
      roleLink ? h('div', { class: 'drawer__role' },
        h('p', { class: 'steps__title' }, 'Tu perfil'),
        h('p', {}, roleLabel),
        h('a', { class: 'button', href: '#/rol' }, 'Cambiar perfil')) : null));
  const slot = h('span', { class: 'play__icon' }, icon('text'));
  const btn = h('button', {
    type: 'button', class: 'icon-btn icon-btn--text', 'aria-expanded': 'false', 'aria-controls': 'quick-drawer',
  }, slot, h('span', {}, 'Ajustes'));
  const toggle = (open) => {
    drawer.hidden = !open;
    btn.setAttribute('aria-expanded', String(open));
    slot.replaceChildren(icon(open ? 'close' : 'text'));
  };
  btn.addEventListener('click', () => toggle(drawer.hidden));
  drawer.addEventListener('keydown', (e) => {
    if (e.key !== 'Escape') return;
    toggle(false);
    btn.focus();
  });
  return { btn, drawer };
}

/**
 * ProgressHeader: cabecera de todas las pantallas, con acceso directo a los ajustes.
 * Sin `title` muestra la marca (Dashboard y módulos); con `title`, volver y el paso actual.
 * @param {{title?:string, subtitle?:string, back?:{href:string,label:string}, settings?:boolean, roleLink?:boolean}} cfg
 */
export function progressHeader({ title, subtitle, back, settings = true, roleLink = true } = {}) {
  const { btn, drawer } = quickDrawer(roleLink);
  return h('header', { class: 'app-header' },
    h('div', { class: 'progress-header' },
      back ? h('a', { class: 'icon-btn', href: back.href, 'aria-label': back.label }, icon('back')) : null,
      title
        ? h('div', { class: 'progress-header__text' },
          h('p', { class: 'progress-header__step' }, title),
          subtitle ? h('p', { class: 'progress-header__module' }, subtitle) : null)
        : h('a', { class: 'brand', href: '#/', 'aria-label': 'English UX Flow, ir al inicio' },
          h('span', { class: 'brand__mark' }, icon('sound')), h('span', {}, 'English UX Flow')),
      settings ? btn : null,
    ),
    settings ? drawer : null,
  );
}

/** CalmClosing: título cercano, una línea de apoyo y acciones. Cierra el Dashboard y cada módulo. */
export function calmClosing({ title, text }, ...actions) {
  return h('section', { class: 'calm', 'aria-labelledby': 'calm-title' },
    h('div', { class: 'stack' },
      h('h2', { id: 'calm-title', class: 'section-title' }, title),
      h('p', { class: 'lead' }, text)),
    actions);
}

/** Reiniciar curso con confirmación en la misma página (sin ventanas emergentes). */
export function resetControl(onReset) {
  const ask = h('button', { type: 'button', class: 'button button--quiet' }, 'Reiniciar curso');
  const yes = h('button', { type: 'button', class: 'button button--primary', onClick: onReset }, 'Sí, reiniciar todo');
  const no = h('button', { type: 'button', class: 'button' }, 'No, seguir con mi curso');
  const title = h('h2', { class: 'section-title', tabindex: '-1' }, '¿Reiniciar el curso?');
  const panel = h('div', { class: 'step-card', role: 'group', 'aria-label': 'Confirmar reinicio', hidden: true },
    title,
    h('p', {}, 'Se borran tu progreso, tu perfil, tu resultado del test y tus ajustes en este dispositivo.'),
    h('div', { class: 'actions' }, yes, no));
  const toggle = (open) => { panel.hidden = !open; ask.hidden = open; };
  ask.addEventListener('click', () => { toggle(true); title.focus(); });
  no.addEventListener('click', () => { toggle(false); ask.focus(); });
  return h('div', { class: 'actions' }, ask, panel);
}

/** Frase coloreada por función. Cada palabra guarda su posición para resaltarla al hablar. */
export function phrase(card, { tag = 'p' } = {}) {
  let offset = 0;
  return h(tag, { class: 'phrase', lang: 'en' },
    card.tokens.map((t, i) => {
      const start = offset;
      offset += t.text.length + 1;
      return [
        h('span', { class: `token token--${t.role}`, dataset: { start: String(start) } }, t.text),
        i < card.tokens.length - 1 ? ' ' : null,
      ];
    }),
  );
}

/**
 * Guía fonética: cada palabra va en un bloque que no se parte (RN-23),
 * y los guiones son no separables (U+2011) por si el bloque no cabe.
 */
export function phonetic(text) {
  const words = text.split(/\s+/).filter(Boolean);
  return h('p', { class: 'phonetic', lang: 'es' },
    words.map((w, i) => [
      h('span', { class: 'phonetic__word' }, w.replaceAll('-', '\u2011')),
      i < words.length - 1 ? ' ' : null,
    ]),
  );
}

/**
 * Botón de audio. Alterna entre escuchar y detener; anuncia el estado.
 * @param {{text:string, label:string, size?:'large'|'small', highlightIn?:HTMLElement, caption?:boolean}} cfg
 */
export function playButton({ text, label, size = 'large', highlightIn = null, caption = true }) {
  let playing = false;
  const iconSlot = h('span', { class: 'play__icon' }, icon('play'));
  const captionEl = caption ? h('span', { class: 'play__caption' }, 'Escuchar') : null;
  const btn = h('button', { type: 'button', class: `play play--${size}`, 'aria-label': label, 'aria-pressed': 'false' }, iconSlot);

  const clearHighlight = () => highlightIn?.querySelectorAll('.token.is-speaking').forEach((n) => n.classList.remove('is-speaking'));
  const setPlaying = (value) => {
    playing = value;
    btn.setAttribute('aria-pressed', String(value));
    btn.classList.toggle('is-playing', value);
    iconSlot.replaceChildren(icon(value ? 'pause' : 'play'));
    if (captionEl) captionEl.textContent = value ? 'Reproduciendo…' : 'Escuchar';
    if (!value) clearHighlight();
  };

  btn.addEventListener('click', () => {
    if (!speech.isSupported) {
      announce('Este navegador no puede leer en voz alta. Usa la guía «Cómo suena».');
      return;
    }
    if (playing) {
      speech.stop();
      setPlaying(false);
      announce('Audio detenido');
      return;
    }
    // Detiene cualquier otro botón que estuviera sonando.
    document.querySelectorAll('.play.is-playing').forEach((other) => other !== btn && other.dispatchEvent(new CustomEvent('audio:reset')));
    speech.speak(text, {
      onStart: () => { setPlaying(true); announce('Reproduciendo'); },
      onEnd: () => setPlaying(false),
      onBoundary: (charIndex) => {
        if (!highlightIn) return;
        const tokens = [...highlightIn.querySelectorAll('.token')];
        const current = tokens.filter((t) => Number(t.dataset.start) <= charIndex).pop();
        clearHighlight();
        current?.classList.add('is-speaking');
      },
    });
  });
  btn.addEventListener('audio:reset', () => setPlaying(false));

  return captionEl ? h('div', { class: 'play-wrap' }, btn, captionEl) : btn;
}

/** Aviso cuando no hay síntesis de voz (RN-10). */
export function speechNotice() {
  if (speech.isSupported) return null;
  return h('p', { class: 'notice', role: 'note' },
    'Este navegador no puede leer en voz alta. Puedes seguir con la guía «Cómo suena» o abrir el curso en Chrome, Edge o Safari.');
}
