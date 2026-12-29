// Gráficas SVG pequeñas. Reciben datos ya calculados y devuelven HTML.
// Los elementos con data-tip muestran su detalle al tocar, pasar el cursor o enfocar.
import { esc } from './html.js';

const W = 340;
const round = (n) => Math.round(n * 10) / 10;

/** Columnas de 0 a 100 %, con la semana elegida resaltada. */
export function weekColumns(weeks, selected) {
  const top = 22;
  const base = 128;
  const left = 34;
  const slot = (W - left) / weeks.length;
  const y = (pct) => base - ((base - top) * pct) / 100;
  const grid = [0, 50, 100].map((t) =>
    `<line class="c-grid" x1="${left}" x2="${W}" y1="${y(t)}" y2="${y(t)}"/><text class="c-axis" x="${left - 6}" y="${y(t) + 4}" text-anchor="end">${t}%</text>`).join('');
  const columns = weeks.map((w, i) => {
    const x = left + slot * i + slot / 2;
    const on = w.number === selected;
    const h = base - y(w.pct);
    const r = Math.min(4, h);
    const bar = h > 0 ? `<path class="${on ? 'c-bar-on' : 'c-bar'}" d="M${x - 11},${base}v${-(h - r)}q0,${-r} ${r},${-r}h${22 - 2 * r}q${r},0 ${r},${r}v${h - r}z"/>` : '';
    const tip = w.future ? `Semana ${w.number}: aún no llega` : `Semana ${w.number}: ${w.done} de ${w.total} ejercicios`;
    return `<g tabindex="0" role="img" aria-label="${tip}" data-tip="${tip}"><rect class="c-hit" x="${x - slot / 2}" y="${top - 18}" width="${slot}" height="${base - top + 40}"/>${bar}
      ${on ? `<text class="c-value" x="${x}" y="${y(w.pct) - 6}" text-anchor="middle">${w.pct}%</text>` : ''}
      <text class="${on ? 'c-value' : 'c-axis'}" x="${x}" y="${base + 18}" text-anchor="middle">${w.number}</text></g>`;
  }).join('');
  return `<svg class="chart" viewBox="0 0 ${W} 152">${grid}${columns}</svg>`;
}

function ticks(min, max) {
  const steps = [0.5, 1, 2, 5, 10, 20, 50, 100, 200, 500, 1000, 2000, 5000];
  const step = steps.find((s) => max === min ? s === 5 : (max - min) / s <= 3) ?? 10000;
  let lo = Math.floor(min / step) * step;
  let hi = Math.ceil(max / step) * step;
  if (lo === hi) { lo = Math.max(0, lo - step); hi += step; }
  return Array.from({ length: Math.round((hi - lo) / step) + 1 }, (_, i) => lo + i * step);
}

/** Línea de peso por semana. points: [{ week, value }] en una sola unidad. */
export function weightLine(points, unit, weeks) {
  const top = 26;
  const base = 138;
  const left = 38;
  const right = W - 22;
  const values = points.map((p) => p.value);
  const marks = ticks(Math.min(...values), Math.max(...values));
  const [lo, hi] = [marks[0], marks.at(-1)];
  const x = (week) => left + 14 + ((right - left - 14) * (week - weeks[0])) / Math.max(weeks.length - 1, 1);
  const y = (v) => base - ((base - top) * (v - lo)) / (hi - lo);
  const grid = marks.map((t) => `<line class="c-grid" x1="${left}" x2="${W}" y1="${y(t)}" y2="${y(t)}"/><text class="c-axis" x="${left - 6}" y="${y(t) + 4}" text-anchor="end">${t}</text>`).join('');
  const axis = weeks.map((w) => `<text class="c-axis" x="${x(w)}" y="${base + 20}" text-anchor="middle">${w}</text>`).join('');
  const path = points.map((p) => `${round(x(p.week))},${round(y(p.value))}`).join(' ');
  const dots = points.map((p, i) => {
    const tip = `Semana ${p.week}: ${esc(round(p.value))} ${esc(unit)}`;
    const labeled = i === points.length - 1 || i === 0;
    return `<g tabindex="0" role="img" aria-label="${tip}" data-tip="${tip}"><rect class="c-hit" x="${x(p.week) - 17}" y="${top - 20}" width="34" height="${base - top + 20}"/>
      <circle class="c-dot" cx="${x(p.week)}" cy="${y(p.value)}" r="5"/>${labeled ? `<text class="c-value" x="${x(p.week)}" y="${y(p.value) - 11}" text-anchor="middle">${round(p.value)}</text>` : ''}</g>`;
  }).join('');
  return `<svg class="chart" viewBox="0 0 ${W} 164">${grid}${axis}<polyline class="c-line" points="${path}"/>${dots}</svg>`;
}

/** Barras horizontales desde cero; a la izquierda si bajan. rows: [{ name, value, text }] */
export function changeBars(rows) {
  const lo = Math.min(0, ...rows.map((r) => r.value));
  const hi = Math.max(0, ...rows.map((r) => r.value));
  const span = hi - lo || 1;
  return `<ul class="bars">${rows.map((r) => {
    const left = ((Math.min(0, r.value) - lo) / span) * 100;
    const width = (Math.abs(r.value) / span) * 100;
    return `<li><span>${esc(r.name)}</span><span class="track"><i class="zero" style="left:${(-lo / span) * 100}%"></i><i class="${r.value < 0 ? 'neg' : 'pos'}" style="left:${left}%;width:${width}%"></i></span><b>${r.text}</b></li>`;
  }).join('')}</ul>`;
}

export const meter = (label, { done, total }, unit) =>
  `<li><span>${label}</span><b>${done} de ${total}${unit ? ` ${unit}` : ''}</b><span class="meter"><i style="width:${Math.min(100, (done / total) * 100)}%"></i></span></li>`;

/** Muestra el detalle de la marca tocada, señalada o enfocada. */
export function bindTips(root, tip) {
  const show = (e) => {
    const mark = e.target.closest?.('[data-tip]');
    if (!mark) { tip.hidden = true; return; }
    tip.textContent = mark.dataset.tip;
    tip.hidden = false;
    const box = mark.getBoundingClientRect();
    const half = tip.offsetWidth / 2 + 8;
    tip.style.left = `${Math.min(Math.max(box.left + box.width / 2, half), document.documentElement.clientWidth - half)}px`;
    tip.style.top = `${box.top - 6}px`;
  };
  for (const type of ['pointerover', 'click', 'focusin']) root.addEventListener(type, show);
  root.addEventListener('focusout', () => { tip.hidden = true; });
  addEventListener('scroll', () => { tip.hidden = true; }, { passive: true });
}
