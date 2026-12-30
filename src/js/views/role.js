// Vista 03 · Perfil profesional: 12 perfiles en 5 áreas. Se puede cambiar cuando se quiera.
import { h, icon, progressHeader } from '../ui.js';
import { getProfile, getRole } from '../store.js';

export function renderRole(profiles, { onChoose }) {
  const current = getRole();
  let selected = current;
  const error = h('p', { class: 'notice', role: 'alert', hidden: true }, 'No se pudo cargar esta ruta. Revisa tu conexión e intenta otra vez.');
  const next = h('button', { type: 'button', class: 'button button--primary', hidden: !selected }, 'Ver mi ruta');
  next.addEventListener('click', async () => { error.hidden = await onChoose(selected); });

  const options = [];
  const paint = () => options.forEach(({ id, btn }) => {
    const on = id === selected;
    btn.setAttribute('aria-pressed', String(on));
    if (on) btn.dataset.state = 'selected'; else delete btn.dataset.state;
    btn.querySelector('.option__indicator').replaceChildren(...(on ? [icon('check')] : []));
  });
  const option = (p) => {
    const btn = h('button', { type: 'button', class: 'option', onClick: () => { selected = p.id; next.hidden = false; paint(); } },
      h('span', { class: 'option__indicator', 'aria-hidden': 'true' }),
      h('span', { class: 'option__texts' }, h('strong', {}, p.name), h('span', { class: 'label' }, p.description)));
    options.push({ id: p.id, btn });
    return btn;
  };
  const groups = profiles.categories.map((c) => h('section', { class: 'role-group', role: 'group', 'aria-labelledby': `area-${c.id}` },
    h('h2', { id: `area-${c.id}`, class: 'card-title' }, c.title),
    h('div', { class: 'role-group__options' }, c.profiles.map(option))));
  paint();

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
      groups,
      h('nav', { class: 'actions actions--sticky', 'aria-label': 'Siguiente paso' }, error, next)),
  ];
}
