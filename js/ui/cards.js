// Fragmentos de pantalla reutilizables. Reciben datos y devuelven HTML.
import { COLORS } from '../data/legend.js';
import { EXERCISES } from '../data/exercises.js';
import { PHOTOS } from '../data/photos.js';
import { POSES } from '../data/poses.js';
import { esc } from './html.js';
import { renderFigure } from './figure.js';

export function figurePair(exerciseId) {
  const { name, figure } = EXERCISES[exerciseId];
  const pose = POSES[figure];
  const photo = PHOTOS[exerciseId];
  // La foto cubre a la figura; si no carga, se quita y la figura queda visible.
  const frame = (key, label) => {
    const alt = esc(`${name}: ${label.toLowerCase()}`);
    const image = photo ? `<img src="${photo[key]}" alt="${alt}" crossorigin="anonymous" loading="lazy" decoding="async">` : '';
    return `<figure class="figure"><div class="frame">${renderFigure(pose, pose[key], alt)}${image}</div><figcaption>${label}</figcaption></figure>`;
  };
  return `<div class="figures">${frame('start', 'Inicio')}${frame('end', 'Fin')}</div>${photo?.note ? `<p class="hint">${photo.note}</p>` : ''}`;
}

export const colorStrip = (color, prefix = '') =>
  color
    ? `<p class="strip strip-${color}"><strong>${prefix}${COLORS[color].name}</strong> ${COLORS[color].text}</p>`
    : '';

export const doneToggle = (slotId, record, label = 'Hecho') =>
  `<label class="done"><input type="checkbox" data-slot="${slotId}" data-field="done"${record?.done ? ' checked' : ''}><span>${label}</span></label>`;

export function valueField(slotId, record, { units, unit, label }) {
  const unitControl = units.length > 1
    ? `<select data-slot="${slotId}" data-field="unit" aria-label="Unidad">${units.map((u) => `<option${u === unit ? ' selected' : ''}>${u}</option>`).join('')}</select>`
    : `<span class="unit">${units[0]}</span>`;
  return `<div class="value"><label for="v-${slotId}">${label}</label><div class="value-row">
    <input id="v-${slotId}" type="text" inputmode="decimal" autocomplete="off" maxlength="7" placeholder="0" data-slot="${slotId}" data-field="value" value="${esc(record?.value ?? '')}">${unitControl}</div></div>`;
}

/** Lista de repeticiones. Con una sola opción queda elegida; un valor fuera de la lista se conserva. */
export function repsField(slotId, record, options) {
  const fixed = options.length === 1;
  const reps = record?.reps || (fixed ? options[0] : '');
  const all = reps && !options.includes(reps) ? [...options, reps].sort((a, b) => a - b) : options;
  return `<label class="reps"><span>Repeticiones</span><select data-slot="${slotId}" data-field="reps">${fixed ? '' : '<option value="">Elegir</option>'}${all.map((n) =>
    `<option${n === reps ? ' selected' : ''}>${esc(n)}</option>`).join('')}</select></label>`;
}

/** Tarjeta con botón "Hecho": al marcarla se colapsa y el encabezado permite volver a abrirla. */
export function doneCard(slot, record, { title, number = '', over = '' }, body) {
  const done = record?.done;
  return `<li class="card${done ? ' is-done is-collapsed' : ''}" data-card="${slot.id}">
    <header>${number ? `<span class="number">${number}</span>` : ''}<div>${over ? `<p class="muscle">${over}</p>` : ''}<h3>${title}</h3></div>
      <button type="button" class="toggle" aria-expanded="${!done}" aria-label="Detalles de ${esc(title)}"></button></header>
    ${body}
    <div class="foot">${noteField(slot.id, record)}${doneToggle(slot.id, record)}</div></li>`;
}

export const noteField = (slotId, record) =>
  `<input class="note" type="text" maxlength="200" autocomplete="off" placeholder="Nota (opcional)" aria-label="Nota" data-slot="${slotId}" data-field="note" value="${esc(record?.note ?? '')}">`;

export function previousValue(previous) {
  const lines = previous
    ? [previous.value !== '' && `${esc(previous.value)} ${esc(previous.unit)}`, previous.reps && `${esc(previous.reps)} rep`].filter(Boolean)
    : ['Sin registro'];
  return `<div class="previous"><span>${previous ? `Semana ${previous.week}` : 'Anterior'}</span><strong>${lines.map((l) => `<b>${l}</b>`).join('')}</strong></div>`;
}
