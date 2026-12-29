// Fotos de inicio y fin, de https://github.com/yuhonas/free-exercise-db
// Se cargan desde su origen (versión fija) y no se copian a este repositorio:
// el proyecto advierte que sus imágenes podrían tener derechos de autor.
// Un ejercicio sin foto aquí usa su figura dibujada.
const BASE = 'https://cdn.jsdelivr.net/gh/yuhonas/free-exercise-db@a304abf2afcf2d2e89db658431f2a1ae52b5ebf1/exercises';

const pair = (id) => ({ start: `${BASE}/${id}/0.jpg`, end: `${BASE}/${id}/1.jpg` });
/** Para los que en el origen traen primero la posición final. */
const reversed = (id) => ({ start: `${BASE}/${id}/1.jpg`, end: `${BASE}/${id}/0.jpg` });

export const PHOTOS = {
  'curl-mancuernas-banco': pair('Seated_Dumbbell_Curl'),
  'curl-barra-z-apoyo': pair('Preacher_Curl'),
  'curl-maquina': pair('Machine_Preacher_Curls'),
  'concentrado-una-mano': pair('Concentration_Curls'),
  'dominada-supina': pair('Chin-Up'),
  'trapecio-isometrico': pair('Dumbbell_Shrug'),
  'jalon-frente-abierto': pair('Wide-Grip_Lat_Pulldown'),
  'jalon-polea-frontal': pair('Wide-Grip_Lat_Pulldown'),
  'jalon-frente-cerrado-supino': pair('Underhand_Cable_Pulldowns'),
  'remo-maquina-polea': pair('Seated_Cable_Rows'),
  'remo-una-mano': pair('One-Arm_Dumbbell_Row'),
  'curl-mancuernas': pair('Dumbbell_Bicep_Curl'),
  'curl-barra-libre': pair('Barbell_Curl'),
  'curl-barra-z-pie': pair('EZ-Bar_Curl'),
  'dominada-lastre': pair('Weighted_Pull_Ups'),
  'extension-pierna': pair('Leg_Extensions'),
  'sentadilla-frontal': pair('Front_Barbell_Squat'),
  'sentadilla-libre': pair('Barbell_Squat'),
  'sentadilla-normal': pair('Barbell_Squat'),
  'sentadilla-hack': pair('Hack_Squat'),
  'sentadilla-sumo': pair('Plie_Dumbbell_Squat'),
  'prensa-o-sentadilla-ligera': pair('Bodyweight_Squat'),
  nordico: pair('Floor_Glute-Ham_Raise'),
  'curl-pierna-sentado-acostado': pair('Lying_Leg_Curls'),
  'curl-pierna-sentado': pair('Seated_Leg_Curl'),
  'curl-pierna-acostado': pair('Lying_Leg_Curls'),
  prensa: pair('Leg_Press'),
  puente: pair('Barbell_Glute_Bridge'),
  'puente-una-pierna': pair('Single_Leg_Glute_Bridge'),
  'step-up': reversed('Dumbbell_Step_Ups'),
  abductores: pair('Thigh_Abductor'),
  'patada-polea': { ...pair('One-Legged_Cable_Kickback'), note: 'En la foto la pierna va casi estirada; tú mantén la rodilla doblada todo el tiempo.' },
  'banca-plana': pair('Barbell_Bench_Press_-_Medium_Grip'),
  'remo-esternon': reversed('Upright_Barbell_Row'),
  'elevacion-lateral': pair('Side_Lateral_Raise'),
  fondos: pair('Bench_Dips'),
  'triceps-barra-z': pair('EZ-Bar_Skullcrusher'),
  plancha: pair('Plank'),
  'plancha-rueda': { ...pair('Ab_Roller'), note: 'Foto de referencia de la ruedita: aquí la ruedan; a ti te toca mantener la plancha.' },
  caminata: pair('Walking_Treadmill'),
  'dominada-libre': pair('Pullups'),
  lagartija: pair('Pushups'),
};

export const PHOTO_URLS = [...new Set(Object.values(PHOTOS).flatMap((p) => [p.start, p.end]))];
