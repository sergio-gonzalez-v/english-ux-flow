// Vista 03 · Perfil profesional: 12 perfiles en 5 áreas que se abren y se cierran. Se puede cambiar cuando se quiera.
import { h, icon, accordion, progressHeader } from '../ui.js';
import { getProfile, getRole } from '../store.js';

// Áreas abiertas la primera vez. Después se abre solo la del perfil actual.
const OPEN_AREAS = ['general', 'diseno-experiencia'];

export function renderRole(profiles, { onChoose }) {
  const current = getRole();
  let selected = current;
  const error = h('p', { class: 'notice', role: 'alert', hidden: true }, 'No se pudo cargar esta ruta. Revisa tu conexión e intenta otra vez.');
  const next = h('button', { type: 'button', class: 'button button--primary', hidden: !selected }, 'Ver mi ruta');
  next.addEventListener('click', async () => { error.hidden = await onChoose(selected); });

  const options = [];
  const details = []; // detalle de cada área: cuántos perfiles hay o cuál está elegido
  const paint = () => options.forEach(({ id, btn }) => {
    const on = id === selected;
    btn.setAttribute('aria-pressed', String(on));
    if (on) btn.dataset.state = 'selected'; else delete btn.dataset.state;
    btn.querySelector('.option__indicator').replaceChildren(...(on ? [icon('check')] : []));
  });
  const paintDetails = () => details.forEach(({ area, node }) => {
    const chosen = area.profiles.find((p) => p.id === selected);
    const n = area.profiles.length;
    node.textContent = chosen ? `Elegido: ${chosen.name}` : `${n} ${n === 1 ? 'perfil' : 'perfiles'}`;
  });
  const option = (p) => {
    const btn = h('button', { type: 'button', class: 'option', onClick: () => { selected = p.id; next.hidden = false; paint(); paintDetails(); } },
      h('span', { class: 'option__indicator', 'aria-hidden': 'true' }),
      h('span', { class: 'option__texts' }, h('strong', {}, p.name), h('span', { class: 'label' }, p.description)));
    options.push({ id: p.id, btn });
    return btn;
  };
  const groups = profiles.categories.map((c) => {
    const detail = h('span', {});
    details.push({ area: c, node: detail });
    const open = current ? c.profiles.some((p) => p.id === current) : OPEN_AREAS.includes(c.id);
    return h('li', { class: 'module role-group', dataset: { area: c.id } },
      accordion({ id: `area-${c.id}`, title: c.title, detail, open, level: 'h2' },
        h('div', { class: 'role-group__options', role: 'group', 'aria-label': c.title }, c.profiles.map(option))));
  });
  paint();
  paintDetails();

  const back = current ? { href: '#/modulos', label: 'Volver a los módulos' }
    : getProfile() ? { href: '#/test/resultado', label: 'Volver a tu resultado' }
      : { href: '#/', label: 'Volver al inicio' };
  return [
    progressHeader({ title: current ? 'Tu perfil' : 'Paso 3 de 3', subtitle: current ? 'Cambiar de ruta' : 'Tu perfil', back, roleLink: false }),
    h('main', { class: 'screen' },
      h('div', { class: 'stack' },
        h('h1', { class: 'page-title page-title--large', tabindex: '-1' }, '¿En qué ', h('span', { class: 'accent' }, 'trabajas'), '?'),
        h('p', { class: 'lead' }, current
          ? 'Cambia cuando quieras. Tu progreso se conserva.'
          : 'Elige uno. Recibes 8 módulos comunes y 6 de tu área.')),
      h('ul', { class: 'module-list', role: 'list' }, groups),
      h('nav', { class: 'actions actions--sticky', 'aria-label': 'Siguiente paso' }, error, next)),
  ];
}
