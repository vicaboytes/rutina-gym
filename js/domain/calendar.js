// Semanas y fechas de las rutinas. Sin DOM ni almacenamiento.
export const DAYS = ['lunes', 'martes', 'miercoles', 'jueves', 'viernes'];
const DAY_MS = 86400000;
const MONTHS = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic'];

// Se calcula en UTC para que el cambio de horario no mueva fechas.
const parse = (iso) => Date.parse(`${iso}T00:00:00Z`);
const format = (ms) => new Date(ms).toISOString().slice(0, 10);

export const addDays = (iso, days) => format(parse(iso) + days * DAY_MS);

/** Fecha local del dispositivo como AAAA-MM-DD. */
export function localISO(date) {
  const p = (n) => String(n).padStart(2, '0');
  return `${date.getFullYear()}-${p(date.getMonth() + 1)}-${p(date.getDate())}`;
}

/** Todas las semanas de todas las rutinas, en orden. */
export function listWeeks(programs) {
  return programs.flatMap((program) =>
    Array.from({ length: program.weeks }, (_, i) => {
      const start = addDays(program.start, i * 7);
      return { program, number: program.firstWeek + i, start, end: addDays(start, 6), year: Number(start.slice(0, 4)) };
    }),
  );
}

/** Semana que contiene la fecha o, fuera del periodo, la más cercana. */
export function currentWeek(weeks, today) {
  return weeks.find((w) => today <= w.end) ?? weeks[weeks.length - 1];
}

/** Pestaña del día; en fin de semana, "extras". */
export function currentDay(today) {
  const index = (new Date(parse(today)).getUTCDay() + 6) % 7;
  return DAYS[index] ?? 'extras';
}

export const dateOf = (week, day) => addDays(week.start, Math.max(DAYS.indexOf(day), 0));

export function shortDate(iso) {
  const [, m, d] = iso.split('-').map(Number);
  return `${d} ${MONTHS[m - 1]}`;
}
