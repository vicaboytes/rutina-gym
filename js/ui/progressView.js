// Tablero de progreso: cada bloque empieza con su conclusión y luego la muestra.
import { EXERCISES } from '../data/exercises.js';
import { compare, convert } from '../domain/insights.js';
import { changeBars, meter, weekColumns, weightLine } from './charts.js';
import { esc } from './html.js';

const DAY = { lunes: 'lunes', martes: 'martes', miercoles: 'miércoles', jueves: 'jueves', viernes: 'viernes' };
const nameOf = (e) => EXERCISES[e.item.exercise].name;
const plural = (n, one, many) => `${n} ${n === 1 ? one : many}`;
const num = (n) => String(Math.round(n * 10) / 10);
const weight = (p) => `${num(p.value)} ${esc(p.unit)}`;

function pctText(pct) {
  if (pct === null) return 'nuevo';
  if (pct === 0) return '0%';
  const shown = Math.abs(pct) < 1 ? num(Math.abs(pct)) : Math.round(Math.abs(pct));
  return `${pct > 0 ? '+' : '−'}${shown}%`;
}

const panel = (title, body, sub = '') => `<section class="panel"><h2>${title}</h2>${sub ? `<p class="hint">${sub}</p>` : ''}${body}</section>`;

function hero({ strength: s, weights }) {
  if (!s.total) {
    return `<section class="panel hero"><h2>${weights ? 'Este es tu punto de partida' : 'Ya empezaste a registrar'}</h2>
      <p>${weights ? `Ya anotaste ${plural(weights, 'peso', 'pesos')}. ` : ''}Cuando anotes el peso de un mismo ejercicio en dos semanas, aquí verás si vas subiendo.</p></section>`;
  }
  const title = s.up > s.down ? 'Vas más fuerte' : s.up < s.down ? 'Tus pesos bajaron' : 'Mantienes tus pesos';
  const segment = (kind, n) => (n ? `<i class="${kind}" style="flex:${n}"></i>` : '');
  return `<section class="panel hero"><h2>${title}</h2>
    <p class="figure-big">${s.up} <small>de ${s.total}</small></p>
    <p>${s.total === 1 ? 'ejercicio con más peso' : 'ejercicios con más peso'} que cuando empezaste.</p>
    <div class="split" aria-hidden="true">${segment('pos', s.up)}${segment('flat', s.same)}${segment('neg', s.down)}</div>
    <p class="legend-row"><span class="key pos">▲ ${s.up} ${s.up === 1 ? 'subió' : 'subieron'}</span><span class="key flat">= ${s.same} igual</span><span class="key neg">▼ ${s.down} ${s.down === 1 ? 'bajó' : 'bajaron'}</span></p>
    ${s.typical ? `<p>Cambio típico: <strong>${pctText(s.typical)}</strong> de peso por ejercicio.</p>` : ''}
    ${s.up < s.down ? '<p class="hint">Bajar puede ser buena decisión si estás cuidando la técnica.</p>' : ''}</section>`;
}

function nextSteps({ bests, stalled }) {
  const items = [
    ...bests.slice(0, 3).map((e) => `<li><span class="badge pos">Nuevo máximo</span><p><strong>${nameOf(e)}</strong> (${DAY[e.day]}): ${weight(e.last)}, antes ${weight(e.best)}.</p></li>`),
    ...stalled.slice(0, 2).map((e) => `<li><span class="badge flat">Prueba subir</span><p><strong>${nameOf(e)}</strong> (${DAY[e.day]}): llevas ${e.weeks} registros con ${weight(e.last)}. Es verde, así que toca meterle más peso.</p></li>`),
  ];
  if (!items.length) return '';
  const more = bests.length > 3 ? `Lograste ${bests.length} máximos esta semana; estos son los mayores.` : '';
  return panel(bests.length ? 'Lo que lograste y lo que sigue' : 'Lo que sigue', `<ul class="steps">${items.join('')}</ul>`, more);
}

function weekPanel({ current: c, week }, isPast) {
  const missing = [
    [c.exercises, 'ejercicio', 'ejercicios'], [c.cardio, 'día de cardio', 'días de cardio'],
    [c.core, 'plancha', 'planchas'], [c.stretching, 'estiramiento', 'estiramientos'],
  ].filter(([t]) => t.done < t.total).map(([t, one, many]) => plural(t.total - t.done, one, many));
  const list = new Intl.ListFormat('es', { type: 'conjunction' }).format(missing);
  const title = !missing.length ? `Semana ${week} completa` : c.exercises.done >= c.exercises.total ? 'Rutina de pesas completa' : `Llevas ${Math.round((c.exercises.done / c.exercises.total) * 100)}% de la semana ${week}`;
  return panel(isPast && missing.length ? title.replace('Llevas', 'Hiciste') : title,
    `<ul class="meters">${meter('Ejercicios', c.exercises)}${meter('Cardio', c.cardio, 'días')}${meter('Core', c.core, 'planchas')}${meter('Estiramiento', c.stretching, 'músculos')}</ul>`,
    missing.length ? `${isPast ? 'Quedaron sin registrar' : 'Te faltan'}: ${list}.` : 'Hiciste todo lo que tocaba.');
}

function consistencyPanel({ weekly, week }) {
  const past = weekly.filter((w) => !w.future);
  const now = past.at(-1);
  const best = past.reduce((a, b) => (b.done > a.done ? b : a));
  const before = past.slice(0, -1).filter((w) => w.done);
  const title = !now.done ? 'La semana apenas empieza'
    : !before.length ? 'Tu primera semana con registros'
      : best === now ? 'Es tu semana más constante'
        : `Tu mejor semana fue la ${best.number}`;
  return panel(title, weekColumns(weekly, week), 'Ejercicios registrados por semana, del total de la rutina.');
}

function musclePanel({ muscles }) {
  if (!muscles.length) return '';
  const [top] = muscles;
  const title = top.pct > 0 ? `${top.name}: donde más avanzas` : 'Tus músculos se mantienen';
  return panel(title, changeBars(muscles.map((m) => ({ name: m.name, value: m.pct, text: pctText(m.pct) }))), 'Cambio típico de peso por músculo, desde tu primer registro.');
}

/** Ejercicio que se muestra si no se ha elegido uno: el de mayor avance. */
function pickExercise(exercises, key) {
  const withData = exercises.filter((e) => e.points.length);
  return withData.find((e) => e.key === key)
    ?? withData.reduce((a, b) => (!a || b.points.length > 1 && (b.pct ?? 0) > (a.points.length > 1 ? a.pct ?? 0 : -Infinity) ? b : a), null);
}

function exercisePanel({ exercises, weekly }, key) {
  const chosen = pickExercise(exercises, key);
  if (!chosen) return '';
  const { unit } = chosen.last;
  const points = chosen.points.map((p) => ({ week: p.week, value: convert(p.value, p.unit, unit) }));
  const [a, b] = [num(points[0].value), num(points.at(-1).value)];
  const title = points.length < 2 ? `Empezaste con ${b} ${unit}` : chosen.trend === 'same' ? `Te mantienes en ${b} ${unit}` : `${chosen.trend === 'up' ? 'Subiste' : 'Bajaste'} de ${a} a ${b} ${unit}`;
  const groups = Object.keys(DAY).map((day) => {
    const options = exercises.filter((e) => e.day === day && e.points.length).map((e) => `<option value="${e.key}"${e === chosen ? ' selected' : ''}>${e.order}. ${nameOf(e)}</option>`).join('');
    return options && `<optgroup label="${DAY[day][0].toUpperCase()}${DAY[day].slice(1)}">${options}</optgroup>`;
  }).join('');
  return `<section class="panel"><h2>Por ejercicio</h2><select id="exercise-pick" aria-label="Ejercicio">${groups}</select>
    <p class="finding"><strong>${title}</strong>${points.length > 1 && chosen.pct ? ` (${pctText(chosen.pct)})` : ''}</p>
    <p class="hint">${chosen.item.sets} · Peso en ${esc(unit)} por semana.${points.length < 2 ? ' Falta otra semana para ver la tendencia.' : ''}</p>
    ${weightLine(points, unit, weekly.map((w) => w.number))}</section>`;
}

function testsPanel({ tests }) {
  if (!tests.some((t) => t.results.some((r) => r.record))) return '';
  const [from, to] = [tests[0].results[0].week, tests[0].results.at(-1).week];
  const cell = (r) => (r.record ? `${esc(r.record.value)} ${esc(r.record.unit)}` : 'Pendiente');
  const rows = tests.map(({ test, results }) => {
    const [a, b] = [results[0].record, results.at(-1).record];
    const point = (r) => ({ kg: convert(Number(r.value), r.unit === 'lb' ? 'lb' : 'kg', 'kg'), unit: r.unit });
    return `<tr><th scope="row">${test.name}</th><td>${cell(results[0])}</td><td>${cell(results.at(-1))}</td><td>${a && b ? pctText(compare(point(a), point(b)).pct) : '–'}</td></tr>`;
  }).join('');
  return panel('Evaluación de fuerza', `<table><thead><tr><th scope="col">Prueba</th><th scope="col">Sem. ${from}</th><th scope="col">Sem. ${to}</th><th scope="col">Cambio</th></tr></thead><tbody>${rows}</tbody></table>`,
    'La comparación más directa de tu avance: mismas pruebas al inicio y al final.');
}

function tablePanel({ exercises }) {
  const rows = exercises.filter((e) => e.points.length).map((e) =>
    `<tr><th scope="row">${nameOf(e)}<small>${DAY[e.day]}</small></th><td>${weight(e.first)}</td><td>${weight(e.last)}</td><td>${e.trend ? pctText(e.pct) : '–'}</td></tr>`).join('');
  return rows && `<details class="panel"><summary>Ver todos los pesos</summary><table><thead><tr><th scope="col">Ejercicio</th><th scope="col">Primero</th><th scope="col">Último</th><th scope="col">Cambio</th></tr></thead><tbody>${rows}</tbody></table></details>`;
}

export function renderProgress(insights, { isPast, exerciseKey, isSample = false }) {
  if (!insights.hasData) {
    return `<section class="panel hero"><h2>Aquí verás tu progreso</h2>
      <p>Anota pesos o marca "Hecho" mientras entrenas. Con la primera semana verás qué tan constante eres; desde la segunda, si vas más fuerte.</p>
      <button type="button" class="action primary" data-view="entrenar">Ir a entrenar</button>
      <button type="button" class="action" data-sample="on">Ver un ejemplo</button></section>`;
  }
  return [
    isSample ? '<section class="sample"><p><strong>Datos de ejemplo.</strong> Son simulados: no son tuyos ni se guardan. Cambia de semana arriba para ver cómo evoluciona.</p><button type="button" data-sample="off">Salir</button></section>' : '',
    hero(insights), nextSteps(insights), weekPanel(insights, isPast), consistencyPanel(insights),
    musclePanel(insights), exercisePanel(insights, exerciseKey), testsPanel(insights), tablePanel(insights),
  ].join('');
}
