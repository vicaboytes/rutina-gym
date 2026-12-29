// Fragmentos de pantalla reutilizables. Reciben datos y devuelven HTML.
import { COLORS } from '../data/legend.js';
import { EXERCISES } from '../data/exercises.js';
import { POSES } from '../data/poses.js';
import { esc } from './html.js';
import { renderFigure } from './figure.js';

export function figurePair(exerciseId) {
  const { name, figure } = EXERCISES[exerciseId];
  const pose = POSES[figure];
  const frame = (key, label) =>
    `<figure class="figure">${renderFigure(pose, pose[key], esc(`${name}: ${label.toLowerCase()}`))}<figcaption>${label}</figcaption></figure>`;
  return `<div class="figures">${frame('start', 'Inicio')}${frame('end', 'Fin')}</div>`;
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

export const noteField = (slotId, record) =>
  `<input class="note" type="text" maxlength="200" autocomplete="off" placeholder="Nota (opcional)" aria-label="Nota" data-slot="${slotId}" data-field="note" value="${esc(record?.note ?? '')}">`;

export const previousValue = (previous) =>
  `<div class="previous"><span>${previous ? `Semana ${previous.week}` : 'Anterior'}</span><strong>${previous ? `${esc(previous.value)} ${esc(previous.unit)}` : 'Sin registro'}</strong></div>`;
