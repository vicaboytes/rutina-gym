// Controla la pantalla: selección, dibujo y eventos.
// Recibe sus dependencias; no sabe dónde ni cómo se guardan los datos.
import { COLORS, RULES } from '../data/legend.js';
import { buildInsights } from '../domain/insights.js';
import { dateOf, shortDate } from '../domain/calendar.js';
import { createRecord, parseValue, previousRecord, progress, weeklyCount } from '../domain/records.js';
import { fillFixedReps, repOptions } from '../domain/reps.js';
import { sampleRecords } from '../domain/sample.js';
import { colorStrip } from './cards.js';
import { bindTips } from './charts.js';
import { daySlots, renderDay } from './dayView.js';
import { renderProgress } from './progressView.js';

const TABS = [['lunes', 'Lun'], ['martes', 'Mar'], ['miercoles', 'Mié'], ['jueves', 'Jue'], ['viernes', 'Vie'], ['sabado', 'Sáb'], ['domingo', 'Dom']];
const $ = (selector) => document.querySelector(selector);

export function createScreen({ weeks, today, initialWeek, initialDay, repository, exportTxt, importTxt }) {
  const state = { week: initialWeek, day: initialDay, view: 'entrenar', exerciseKey: null, sample: false };
  let slots = [];
  let toastTimer;

  function toast(message, isError = false) {
    const el = $('#toast');
    el.textContent = message;
    el.className = isError ? 'show error' : 'show';
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => { el.className = ''; }, isError ? 5000 : 1400);
  }

  const blank = (slot) => createRecord(state.week, slot);

  function renderHeader() {
    const years = [...new Set(weeks.map((w) => w.year))];
    $('#year').innerHTML = years.map((y) => `<option${y === state.week.year ? ' selected' : ''}>${y}</option>`).join('');
    $('#week').innerHTML = weeks.filter((w) => w.year === state.week.year).map((w) =>
      `<option value="${w.start}"${w === state.week ? ' selected' : ''}>Semana ${w.number}</option>`).join('');
    $('#range').textContent = `${shortDate(state.week.start)} al ${shortDate(state.week.end)}`;
    const index = weeks.indexOf(state.week);
    $('#prev').disabled = index === 0;
    $('#next').disabled = index === weeks.length - 1;
    $('#tabs').innerHTML = TABS.map(([id, label]) =>
      `<button type="button" data-day="${id}" aria-pressed="${id === state.day}"><span>${label}</span><b>${Number(dateOf(state.week, id).slice(8))}</b></button>`).join('');
  }

  function updateCounters() {
    const cardio = $('.cardio-week');
    if (cardio) cardio.textContent = `Esta semana: ${weeklyCount(repository.all(), state.week, 'cardio')} de ${state.week.program.cardio.weeklyGoal} días registrados`;
    const el = $('.progress');
    if (!el) return;
    const { done, total } = progress(slots.filter((s) => s.type === 'ejercicio'), (s) => repository.get(blank(s)));
    el.textContent = `${done} de ${total} ejercicios registrados`;
    $('progress').value = done;
  }

  function renderDashboard() {
    const { program, number, end } = state.week;
    slots = [];
    const records = state.sample ? sampleRecords(weeks.filter((w) => w.program === program)) : repository.all();
    $('#content').innerHTML = renderProgress(buildInsights(program, records, number), { isPast: end < today, exerciseKey: state.exerciseKey, isSample: state.sample });
  }

  function renderTraining() {
    const { program, number } = state.week;
    const records = repository.all();
    const lookup = (slot) => ({ record: repository.get(blank(slot)), previous: previousRecord(records, blank(slot)) });
    slots = daySlots(program, state.day, number);
    $('#content').innerHTML = renderDay(program, state.day, slots, lookup);
    updateCounters();
  }

  function render() {
    const dashboard = state.view === 'progreso';
    renderHeader();
    $('#tabs').hidden = dashboard;
    $('#tip').hidden = true;
    for (const button of document.querySelectorAll('#views button')) button.setAttribute('aria-pressed', String(button.dataset.view === state.view));
    if (dashboard) renderDashboard();
    else renderTraining();
  }

  function go(change) {
    Object.assign(state, change);
    render();
    scrollTo(0, 0);
    resumeRoutine();
  }

  /** Deja la tarjeta justo debajo del encabezado fijo. */
  function showCard(card, behavior = 'auto') {
    scrollTo({ top: card.getBoundingClientRect().top + scrollY - $('.top').offsetHeight - 10, behavior });
  }

  /** Con la rutina ya empezada, muestra de entrada el siguiente ejercicio pendiente. */
  function resumeRoutine() {
    if (state.view !== 'entrenar' || !$('.routine .is-done')) return;
    const next = $('.routine .card:not(.is-done)');
    if (next) showCard(next);
  }

  function setCollapsed(card, collapsed) {
    card.classList.toggle('is-collapsed', collapsed);
    card.querySelector('.toggle').setAttribute('aria-expanded', String(!collapsed));
  }

  /** Al marcar "Hecho" colapsa la tarjeta y lleva a la siguiente pendiente; al desmarcar la deja abierta. */
  function markDone(card, done) {
    card.classList.toggle('is-done', done);
    setCollapsed(card, done);
    if (!done) return;
    card.querySelector('.toggle').focus({ preventScroll: true }); // la casilla queda oculta
    const cards = [...document.querySelectorAll('.card')];
    const pending = (c) => c.querySelector('.toggle') && !c.classList.contains('is-done');
    const next = cards.slice(cards.indexOf(card) + 1).find(pending) ?? cards.find(pending) ?? card;
    showCard(next, matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth');
  }

  /** Entra o sale del tablero con datos simulados, a mitad de la rutina. */
  function toggleSample(on) {
    const own = weeks.filter((w) => w.program === state.week.program);
    go({ view: 'progreso', sample: on, exerciseKey: null, week: on ? own[own.length >> 1] : initialWeek });
  }

  function saveField(input) {
    const slot = slots.find((s) => s.id === input.dataset.slot);
    if (!slot) return;
    const record = repository.get(blank(slot)) ?? blank(slot);
    const { field } = input.dataset;
    if (field === 'done') record.done = input.checked;
    if (field === 'note') record.note = input.value;
    if (field === 'unit') record.unit = input.value;
    if (field === 'reps') record.reps = input.value;
    if (field === 'value') {
      const value = parseValue(input.value);
      input.setAttribute('aria-invalid', String(value === null));
      if (value === null) return toast('Escribe solo números, por ejemplo 22.5', true);
      record.value = value;
      if (slot.type === 'estiramiento') record.done = true;
    }
    if (field === 'value' || field === 'unit') {
      const select = input.closest('.value')?.querySelector('select');
      record.unit = select?.value ?? slot.units[0];
    }
    if (slot.type === 'ejercicio') fillFixedReps(record, repOptions(slot.item.sets));
    try {
      repository.save(record);
    } catch {
      return toast('No se pudo guardar. Exporta tu .txt y libera espacio.', true);
    }
    if (field === 'done') markDone(input.closest('.card'), record.done);
    updateCounters();
    toast('Guardado');
  }

  function bind() {
    $('#content').addEventListener('input', (e) => e.target.dataset.slot && saveField(e.target));
    $('#content').addEventListener('click', (e) => {
      const card = e.target.closest('.toggle')?.closest('.card');
      if (card) setCollapsed(card, !card.classList.contains('is-collapsed'));
    });
    $('#content').addEventListener('change', (e) => {
      if (e.target.id !== 'exercise-pick') return;
      state.exerciseKey = e.target.value;
      renderDashboard();
      $('#exercise-pick').focus();
    });
    document.addEventListener('click', (e) => {
      const button = e.target.closest('[data-view]');
      if (button) go(state.sample ? { view: button.dataset.view, sample: false, exerciseKey: null, week: initialWeek } : { view: button.dataset.view });
      const sample = e.target.closest('[data-sample]');
      if (!sample) return;
      $('#menu').close();
      toggleSample(sample.dataset.sample === 'on');
    });
    bindTips($('#content'), $('#tip'));
    // Los errores de imagen no burbujean: se escuchan en captura.
    $('#content').addEventListener('error', (e) => e.target.matches('.frame img') && e.target.remove(), true);
    $('#tabs').addEventListener('click', (e) => {
      const button = e.target.closest('button');
      if (button) go({ day: button.dataset.day });
    });
    $('#week').addEventListener('change', (e) => go({ week: weeks.find((w) => w.start === e.target.value) }));
    $('#year').addEventListener('change', (e) => go({ week: weeks.find((w) => w.year === Number(e.target.value)) }));
    $('#prev').addEventListener('click', () => go({ week: weeks[weeks.indexOf(state.week) - 1] }));
    $('#next').addEventListener('click', () => go({ week: weeks[weeks.indexOf(state.week) + 1] }));
    $('#menu-open').addEventListener('click', () => $('#menu').showModal());
    $('#menu').addEventListener('click', (e) => (e.target.id === 'menu' || e.target.closest('[data-close]')) && $('#menu').close());
    $('#export').addEventListener('click', async () => {
      const message = await exportTxt();
      if (message) { $('#menu').close(); toast(message); }
    });
    $('#import').addEventListener('change', async (e) => {
      const [file] = e.target.files;
      e.target.value = '';
      if (!file) return;
      try {
        const count = await importTxt(file, (n) => confirm(`Se importarán ${n} registros. Si alguno ya existe, se reemplaza. ¿Continuar?`));
        if (count === null) return;
        $('#menu').close();
        render();
        toast(`${count} registros importados`);
      } catch (error) {
        $('#menu').close();
        toast(error.message, true);
      }
    });
  }

  return {
    render,
    start({ sample = false } = {}) {
      $('#legend').innerHTML = Object.keys(COLORS).map((c) => colorStrip(c)).join('')
        + `<p class="hint">Los ejercicios con estos colores son los más importantes.</p><p class="hint">${RULES.buttwink}</p>`;
      bind();
      if (sample) toggleSample(true);
      else go({});
    },
  };
}
