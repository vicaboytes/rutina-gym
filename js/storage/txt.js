// Conversión entre registros y el archivo .txt (columnas separadas por tabulador).
const COLUMNS = [
  ['rutina', 'program'], ['tipo', 'type'], ['anio', 'year'], ['semana', 'week'], ['fecha', 'date'],
  ['dia', 'day'], ['orden', 'order'], ['ejercicio', 'exercise'], ['valor', 'value'], ['unidad', 'unit'],
  ['hecho', 'done'], ['nota', 'note'],
];
const NUMERIC = ['year', 'week', 'order'];
const TYPES = ['ejercicio', 'core', 'cardio', 'estiramiento', 'evaluacion'];
const HEADER = COLUMNS.map(([name]) => name).join('\t');

const toCell = (value) => (typeof value === 'boolean' ? (value ? 'si' : 'no') : String(value).replace(/[\t\r\n]+/g, ' '));

export function toTxt(records) {
  const sorted = [...records].sort(
    (a, b) => a.date.localeCompare(b.date) || a.type.localeCompare(b.type) || a.day.localeCompare(b.day) || a.order - b.order,
  );
  return [HEADER, ...sorted.map((r) => COLUMNS.map(([, key]) => toCell(r[key])).join('\t'))].join('\n') + '\n';
}

/** @throws {Error} con mensaje para el usuario si el archivo no es válido. */
export function fromTxt(text) {
  const [header, ...lines] = text.replace(/^\uFEFF/, '').split(/\r?\n/);
  if (header !== HEADER) throw new Error('Ese archivo no es una exportación de esta página.');
  return lines.map((line, i) => [line, i + 2]).filter(([line]) => line.trim()).map(([line, number]) => {
    const cells = line.split('\t');
    const record = Object.fromEntries(COLUMNS.map(([, key], i) => [key, cells[i]]));
    for (const key of NUMERIC) record[key] = Number(record[key]);
    record.done = record.done === 'si';
    const valid = cells.length === COLUMNS.length && NUMERIC.every((k) => Number.isInteger(record[k]))
      && TYPES.includes(record.type) && /^\d{4}-\d\d-\d\d$/.test(record.date) && /^(\d{1,4}(\.\d{1,2})?)?$/.test(record.value);
    if (!valid) throw new Error(`El archivo tiene un error en la línea ${number}. No se importó nada.`);
    return record;
  });
}
