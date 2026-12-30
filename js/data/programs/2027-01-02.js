// Rutina enero-febrero 2027. Fuente: hombres-espalda-brazos-dic-2026.pdf, páginas 51 a 60.
const R8 = '4 series de 8 a 10 rep';
const R20 = '4 series de 20 a 30 rep';
const FAIL = '3 series al fallo';
const extra = true;

/** exercise, músculo, series, color y opciones (time, extra, note, nameColor). */
const ex = (exercise, muscle, sets, color = null, opts = {}) => ({ exercise, muscle, sets, color, ...opts });
const t7 = { time: '7 min' };
const t10 = { time: '10 min' };

const CORE = [
  { exercise: 'plancha', time: '5 min' },
  { exercise: 'plancha-oscilatoria', time: '5 min' },
  { exercise: 'plancha-rueda', time: '5 min', extra },
];

export default {
  id: '2027-01-02',
  name: 'Enero - febrero 2027',
  start: '2026-12-28', // siempre lunes
  firstWeek: 0, // la última semana de 2026 es la 0; la 1 empieza el 4 de enero
  weeks: 9,
  setSeconds: 45,
  days: {
    lunes: {
      title: 'Músculos que jalan',
      warmup: 'Levantamientos laterales, 50 repeticiones con ligas de moderada o baja resistencia.',
      exercises: [
        ex('curl-mancuernas-banco', 'Bíceps', R8, 'verde', t7),
        ex('curl-barra-z-apoyo', 'Bíceps', R8, 'verde', t7),
        ex('curl-maquina', 'Bíceps', '4 series, peso máximo, 6 rep', 'rojo', t7),
        ex('concentrado-una-mano', 'Bíceps', FAIL, 'rojo', t7),
        ex('dominada-supina', 'Bíceps', FAIL, 'rojo', { extra }),
        ex('trapecio-isometrico', 'Trapecio', '45 segundos de contracción continua, 4 veces', 'verde', { // verde por indicación del usuario; el PDF no trae color el lunes
          note: 'Es literal agarrar las mancuernas, levantar el peso un poco con contracción de trapecio y mantener los 30 seg.',
        }),
        ex('jalon-frente-abierto', 'Espalda', R8, 'verde', t7),
        ex('jalon-frente-abierto', 'Espalda', '2 series, peso máximo, 3 rep', 'rojo', t7),
        ex('remo-maquina-polea', 'Espalda', R8, 'verde', t7),
        ex('remo-una-mano', 'Espalda', FAIL, 'amarillo', { extra }),
      ],
      core: CORE,
    },
    martes: {
      title: 'Pierna, 1 hora mínimo',
      warmup: '5 min de sentadillas sin peso con repeticiones libres. Disfruta que sientas el trabajo perfecto en el músculo; baja y sube lento.',
      exercises: [
        ex('extension-pierna', 'Cuádriceps', R20, 'amarillo', t7),
        ex('sentadilla-frontal', 'Cuádriceps', R8, 'rojo', t7),
        ex('sentadilla-normal', 'Cuádriceps', R8, 'rojo', t7),
        ex('nordico-inverso', 'Cuádriceps', R8, 'amarillo', t7),
        ex('sentadilla-hack', 'Cuádriceps', FAIL, 'rojo', { extra }),
        ex('curl-pierna-sentado-acostado', 'Isquiotibiales', R20, 'amarillo', t7),
        ex('prensa', 'Glúteo e isquiotibiales', R8, 'verde', t7),
        ex('puente', 'Glúteo e isquiotibiales', R8, 'verde', t7),
        ex('step-up', 'Glúteo e isquiotibiales', R8, 'amarillo', { extra }),
      ],
    },
    miercoles: {
      title: 'Brazo y espalda, músculos que jalan, 1 hora mínimo',
      warmup: 'Levantamientos laterales, 50 repeticiones con ligas de moderada o baja resistencia.',
      exercises: [
        ex('curl-mancuernas', 'Bíceps', R8, 'verde', t7),
        ex('curl-barra-z-apoyo', 'Bíceps', R8, 'verde', t7),
        ex('curl-maquina', 'Bíceps', R8, 'verde', t7),
        ex('curl-barra-libre', 'Bíceps', '3 series, peso máximo, 3 rep', 'amarillo', { extra, nameColor: 'rojo' }),
        ex('trapecio-isometrico', 'Trapecio', '45 segundos de contracción continua, 4 veces', 'verde', {
          note: 'Isométrico: contraes el músculo y mantienes la posición sin moverte.',
        }),
        ex('jalon-frente-abierto', 'Espalda', R8, 'verde'),
        ex('jalon-frente-cerrado-supino', 'Espalda', R8, 'verde'),
        ex('dominada-lastre', 'Espalda', R8, 'amarillo'),
        ex('remo-maquina-polea', 'Espalda', R8, 'verde'),
      ],
      core: CORE,
    },
    jueves: {
      title: 'Pierna, 1 hora mínimo',
      warmup: '5 a 10 min de sentadilla libre, bonita y bien hecha, despacio, que sientas el trabajo en todos los músculos. Repeticiones y descansos libres.',
      exercises: [
        ex('prensa-o-sentadilla-ligera', 'Cuádriceps', '3 series de 20 a 30 rep', null, { time: '5 min', note: 'Es el de calentamiento o activación.' }),
        ex('sentadilla-libre', 'Cuádriceps', R8, 'rojo', t10),
        ex('extension-pierna', 'Cuádriceps', '3 series de 20 a 30 rep', 'amarillo', t10),
        ex('sentadilla-sumo', 'Cuádriceps', R8, 'amarillo', t10),
        ex('puente', 'Glúteo', R20, 'verde', t10),
        ex('abductores', 'Glúteo', R20, 'verde', t10),
        ex('puente-una-pierna', 'Glúteo', R8, 'rojo', t10),
        ex('patada-polea', 'Glúteo', '3 series de 20 a 30 rep', 'verde', { extra, note: 'Primero una pierna y luego la otra. Ver video en redes.' }),
        ex('curl-pierna-sentado', 'Isquiotibiales', R8, 'verde', t10),
        ex('curl-pierna-acostado', 'Isquiotibiales', R8, 'verde', t10),
        ex('prensa', 'Isquiotibiales', '4 series al fallo', 'rojo', t10),
        ex('nordico', 'Isquiotibiales', '3 series, solo isométrico, 45 seg', 'rojo', { extra, note: 'Con cuidado.' }),
      ],
    },
    viernes: {
      title: 'Parte superior',
      warmup: '5 a 10 min de lagartijas libres, todas las que saques, mínimo 10; pueden ser medias o completas. Regla: 45 seg de ejercicio continuo por descansos de 30 a 60 seg.',
      exercises: [
        ex('jalon-polea-frontal', 'Espalda', R8, 'verde'),
        ex('banca-plana', 'Pecho', R8, 'rojo'),
        ex('remo-esternon', 'Hombro', R8, 'verde'),
        ex('elevacion-lateral', 'Hombro', R8, 'rojo'),
        ex('fondos', 'Tríceps', R8, 'amarillo'),
        ex('triceps-barra-z', 'Tríceps', R8, 'verde'),
        ex('curl-maquina', 'Bíceps', FAIL, 'amarillo'),
        ex('curl-barra-z-pie', 'Bíceps', FAIL, 'amarillo'),
        ex('concentrado-una-mano', 'Bíceps', FAIL, 'amarillo', { extra }),
      ],
      core: CORE,
    },
  },
  coreNote: '30 segundos continuos de plancha por descansos de 1 minuto, o 1 minuto 30 máximo, hasta completar los 5 min. Core 3 días a la semana, repartidos como quieras, después de tu entreno.',
  cardio: {
    exercise: 'caminata',
    days: ['lunes', 'martes', 'miercoles', 'jueves', 'viernes'], // el PDF no fija días
    weeklyGoal: 4,
    text: '30 a 45 min de caminata rápida, continuos: mismo ejercicio, sin cambiarse ni parar.',
    frequency: 'De 3 a 4 días por semana, de preferencia en ayunas. Si no se puede, después de la sesión de gym.',
    intensity: 'Moderada (escala de Borg): que puedas tararear una canción, pero no mantener una conversación fluida. Es una percepción individual, no te compares. Si te sientes muy bien, a partir de la 3.ª semana empieza con un trote ligero.',
  },
  evaluation: {
    weeks: [0, 8],
    text: 'Las 3 evaluaciones van en días diferentes. Se repiten la última semana, antes de la consulta.',
    tests: [
      { day: 'martes', exercise: 'sentadilla-libre', name: 'Sentadilla libre con peso', units: ['kg', 'lb'], text: 'Una serie de 8 repeticiones súper bien hechas con el peso máximo. Cuenta la barra y los discos de los 2 lados; anota solo el total.' },
      { day: 'lunes', exercise: 'dominada-libre', name: 'Dominada libre', units: ['reps'], text: 'Una serie de dominadas estrictas: hasta abajo y que la barbilla pase la barra. Anota el máximo de seguidas bien hechas.' },
      { day: 'viernes', exercise: 'lagartija', name: 'Lagartija perfecta', units: ['reps'], text: 'El mayor número seguido, al fallo, sin importar el tiempo. El pecho toca el suelo y arriba extiendes por completo los codos.' },
    ],
  },
  stretching: {
    days: ['sabado', 'domingo'],
    text: 'Sesión de 45 minutos, 2 veces a la semana, en otro día, no en los de entrenamiento. 5 min por músculo: 30 seg, relajas y otra vez, así los 5 min. Escoge una opción por músculo y cámbiala cada vez.',
    muscles: [
      { id: 'isquio', name: 'Isquiotibial' },
      { id: 'cuadriceps', name: 'Cuádriceps' },
      { id: 'gluteo', name: 'Glúteo' },
      { id: 'trapecio', name: 'Trapecio' },
      { id: 'biceps', name: 'Bíceps' },
      { id: 'triceps', name: 'Tríceps' },
      { id: 'abdomen', name: 'Abdomen', note: 'En el PDF, la imagen de la opción 2 trae un pulgar hacia abajo. Pregunta antes de usarla.' },
      { id: 'lumbar', name: 'Lumbar y espalda', note: 'Opción 1: cada rodilla, una y una primero, y luego las 2 juntas.' },
    ],
  },
};
