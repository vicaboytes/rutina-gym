// Posturas de cada figura: datos puros. Las interpreta js/ui/figure.js.
// Lienzo de 140 x 120 con el piso en y = 110. "work" marca lo que trabaja.
const pad = (...p) => ({ type: 'pad', p });
const line = (...p) => ({ type: 'line', p });
const thin = (...p) => ({ type: 'thin', p });
const to = (x, y, bend) => ({ to: [x, y], bend });

const STAND = { hip: [60, 64], lean: 0, leg: to(60, 106) };
const STAND_FRONT = { hip: [70, 64], leg: [3, 1] };
const SEAT_FRONT = { hip: [70, 77], len: { thigh: 13, shin: 18 }, leg: [50, -5] };
const flat = { hip: [74, 80], lean: -90, leg: to(97, 106) };
const flatBench = [pad([36, 90], [80, 90]), line([44, 93], [44, 109]), line([74, 93], [74, 109])];
const stack = [line([122, 6], [122, 109]), { type: 'pad', p: [[122, 70], [122, 100]], w: 12 }];
const pulldownFront = [line([70, -2], [70, 4]), pad([58, 85], [82, 85]), line([70, 88], [70, 109])];
const chairMachine = [pad([38, 83], [66, 83]), pad([38, 80], [32, 46]), line([48, 86], [48, 109]), line([34, 109], [62, 109])];
const plate = [{ type: 'plate' }];
const zbar = [{ type: 'plate', r: 6.5 }];
const dumbbell = [{ type: 'dumbbell' }];
const bothDumbbells = [{ type: 'dumbbell' }, { type: 'dumbbell', at: 'hand2' }];
const BACK_BAR = [-35, 168];

export const POSES = {
  'curl-banco': {
    work: ['upperArm'], hold: dumbbell,
    scene: [pad([50, 85], [72, 85]), pad([49, 82], [35, 50]), line([58, 88], [58, 109]), line([48, 109], [70, 109])],
    start: { hip: [59, 77], lean: -24, arm: [0, 5], leg: to(82, 106) },
    end: { hip: [59, 77], lean: -24, arm: [5, 140], leg: to(82, 106) },
  },
  'curl-predicador': {
    work: ['upperArm'], hold: zbar,
    scene: [pad([38, 86], [56, 86]), line([47, 89], [47, 109]), pad([58, 66], [76, 80]), line([68, 76], [68, 109])],
    start: { hip: [47, 78], lean: 14, arm: [52, 55], leg: to(74, 106) },
    end: { hip: [47, 78], lean: 14, arm: [52, 165], leg: to(74, 106) },
  },
  'curl-maquina': {
    work: ['upperArm'], hold: [{ type: 'lever', from: [66.6, 60] }, { type: 'grip' }],
    scene: [...stack, pad([38, 86], [56, 86]), line([47, 89], [47, 109]), pad([58, 66], [76, 80]), line([68, 76], [68, 109]), line([68, 104], [122, 104])],
    start: { hip: [47, 78], lean: 14, arm: [52, 60], leg: to(74, 106) },
    end: { hip: [47, 78], lean: 14, arm: [52, 170], leg: to(74, 106) },
  },
  concentrado: {
    work: ['upperArm'], hold: dumbbell,
    scene: [pad([30, 88], [62, 88]), line([36, 91], [36, 109]), line([56, 91], [56, 109])],
    start: { hip: [46, 80], lean: 38, arm: [8, 5], leg: to(70, 106) },
    end: { hip: [46, 80], lean: 38, arm: [8, 135], leg: to(70, 106) },
  },
  'dominada-supina': {
    work: ['upperArm', 'torso'], hold: [],
    scene: [line([30, 109], [30, 10]), line([30, 10], [72, 10]), { type: 'disc', at: [66, 10], r: 3 }],
    start: { hip: [62, 70], lean: 0, arm: to(66, 10), leg: [15, -70] },
    end: { hip: [57, 48], lean: -4, arm: to(66, 10), leg: [15, -70] },
  },
  'dominada-frente': {
    view: 'front', work: ['torso'],
    scene: [line([34, 109], [34, 9]), line([106, 109], [106, 9]), line([34, 9], [106, 9])],
    start: { hip: [70, 67], arm: to(22, 10, -1), leg: [6, 0], len: { shin: 12 } },
    end: { hip: [70, 46], arm: to(22, 10, -1), leg: [6, 0], len: { shin: 12 } },
  },
  'dominada-lastre': {
    view: 'front', work: ['torso'],
    scene: [line([34, 109], [34, 9]), line([106, 109], [106, 9]), line([34, 9], [106, 9])],
    hold: [{ type: 'plate', at: 'belt', r: 9 }],
    start: { hip: [70, 67], arm: to(22, 10, -1), leg: [6, 0], len: { shin: 12 } },
    end: { hip: [70, 46], arm: to(22, 10, -1), leg: [6, 0], len: { shin: 12 } },
  },
  'trapecio-isometrico': {
    view: 'front', work: ['trap'], hold: bothDumbbells,
    start: { ...STAND_FRONT, arm: [8, 2] },
    end: { ...STAND_FRONT, arm: [8, 2], shrug: 5 },
  },
  'jalon-abierto': {
    view: 'front', work: ['torso'], scene: pulldownFront,
    hold: [{ type: 'cable', at: 'mid', from: [70, 2], behind: true }, { type: 'bar', half: 31, plates: false }],
    start: { ...SEAT_FRONT, arm: to(24, 23, -1) },
    end: { ...SEAT_FRONT, arm: to(24, 45, -1) },
  },
  'jalon-supino': {
    work: ['torso', 'upperArm'],
    scene: [line([66, 0], [122, 0]), ...stack, pad([42, 88], [66, 88]), line([54, 91], [54, 109]), pad([72, 74], [84, 74]), line([84, 74], [122, 74])],
    hold: [{ type: 'cable', from: [66, 1] }, { type: 'grip' }],
    start: { hip: [54, 80], lean: -4, arm: to(64, 22), leg: to(80, 106) },
    end: { hip: [54, 80], lean: -10, arm: to(62, 50), leg: to(80, 106) },
  },
  'remo-polea': {
    work: ['torso'],
    scene: [...stack, pad([34, 100], [62, 100]), line([48, 103], [48, 109]), line([94, 84], [100, 104]), line([98, 104], [122, 104])],
    hold: [{ type: 'cable', from: [120, 72] }, { type: 'grip' }],
    start: { hip: [50, 92], lean: 16, arm: to(88, 70), leg: to(88, 96) },
    end: { hip: [50, 92], lean: -6, arm: to(60, 78), leg: to(88, 96) },
  },
  'remo-mancuerna': {
    work: ['torso'], hold: dumbbell,
    scene: [pad([24, 90], [100, 90]), line([32, 93], [32, 109]), line([92, 93], [92, 109])],
    start: { hip: [50, 64], lean: 74, arm: [0, 0], arm2: to(88, 85), leg: to(56, 106), leg2: [5, -88] },
    end: { hip: [50, 64], lean: 74, arm: [-75, 20], arm2: to(88, 85), leg: to(56, 106), leg2: [5, -88] },
  },
  'curl-mancuernas': {
    work: ['upperArm'], hold: dumbbell,
    start: { ...STAND, arm: [0, 8] }, end: { ...STAND, arm: [5, 145] },
  },
  'curl-barra': {
    work: ['upperArm'], hold: plate,
    start: { ...STAND, arm: [0, 12] }, end: { ...STAND, arm: [6, 140] },
  },
  'curl-barra-z': {
    work: ['upperArm'], hold: zbar,
    start: { ...STAND, arm: [0, 12] }, end: { ...STAND, arm: [6, 140] },
  },
  'extension-pierna': {
    work: ['thigh'], scene: chairMachine,
    hold: [{ type: 'lever', at: 'foot', from: [67, 76] }, { type: 'roller', at: 'foot', dx: 3, dy: -5 }],
    start: { hip: [46, 75], lean: -10, arm: to(50, 78), leg: [88, -5] },
    end: { hip: [46, 75], lean: -10, arm: to(50, 78), leg: [88, 85] },
  },
  'sentadilla-frontal': {
    work: ['thigh'], hold: plate,
    start: { ...STAND, arm: [80, -115] },
    end: { hip: [46, 87], lean: 16, arm: [85, -110], leg: to(60, 106) },
  },
  sentadilla: {
    work: ['thigh'], hold: plate,
    start: { ...STAND, arm: BACK_BAR },
    end: { hip: [44, 87], lean: 28, arm: BACK_BAR, leg: to(60, 106) },
  },
  'sentadilla-ligera': {
    work: ['thigh'], hold: [{ type: 'plate', r: 5.5 }],
    start: { ...STAND, arm: BACK_BAR },
    end: { hip: [44, 87], lean: 28, arm: BACK_BAR, leg: to(60, 106) },
  },
  'sentadilla-hack': {
    work: ['thigh'],
    scene: [line([22, 14], [66, 108]), line([72, 109], [98, 98])],
    hold: [{ type: 'grip', at: 'hand' }],
    start: { hip: [58, 66], lean: -25, arm: [40, 160], leg: to(80, 101), scene: [pad([51, 72], [33, 34])] },
    end: { hip: [67, 86], lean: -25, arm: [40, 160], leg: to(80, 101), scene: [pad([60, 92], [42, 54])] },
  },
  'sentadilla-sumo': {
    view: 'front', work: ['thigh', 'glute'], hold: [{ type: 'dumbbell', at: 'mid' }],
    start: { hip: [70, 68], arm: to(3, 70), leg: to(22, 106) },
    end: { hip: [70, 87], arm: to(3, 89), leg: to(22, 106) },
  },
  'nordico-inverso': {
    work: ['thigh'], scene: [pad([34, 108], [66, 108])],
    start: { hip: [62, 82], lean: 0, arm: [35, 140], leg: [0, -90] },
    end: { hip: [46, 89], lean: -48, arm: [0, 110], leg: [48, -90] },
  },
  nordico: {
    work: ['thigh'],
    scene: [pad([26, 108], [58, 108])],
    hold: [{ type: 'roller', at: 'foot', dx: 4, dy: -7, r: 4.5 }],
    start: { hip: [50, 82], lean: 0, arm: [25, 120], leg: [0, -90] },
    end: { hip: [63, 87], lean: 38, arm: [40, 120], leg: [-38, -90] },
  },
  'curl-acostado': {
    work: ['thigh'],
    scene: [pad([44, 86], [104, 86]), line([54, 89], [54, 109]), line([96, 89], [96, 109])],
    hold: [{ type: 'lever', at: 'foot', from: [42, 80] }, { type: 'roller', at: 'foot', dx: 2, dy: -5 }],
    start: { hip: [63, 77], lean: 90, head: -10, arm: to(98, 96), leg: [-84, -88] },
    end: { hip: [63, 77], lean: 90, head: -10, arm: to(98, 96), leg: [-84, 165] },
  },
  'curl-sentado': {
    work: ['thigh'], scene: [...chairMachine, pad([60, 66], [68, 66])],
    hold: [{ type: 'lever', at: 'foot', from: [67, 76] }, { type: 'roller', at: 'foot', dx: -3, dy: 4 }],
    start: { hip: [46, 75], lean: -10, arm: to(56, 68), leg: [88, 80] },
    end: { hip: [46, 75], lean: -10, arm: to(56, 68), leg: [88, -15] },
  },
  prensa: {
    work: ['thigh', 'glute'],
    scene: [pad([50, 101], [22, 78]), line([40, 98], [40, 109]), line([60, 109], [118, 51])],
    hold: [{ type: 'platform', at: 'foot', angle: 135 }],
    start: { hip: [54, 92], lean: -50, arm: [60, 60], leg: to(83, 63) },
    end: { hip: [54, 92], lean: -50, arm: [60, 60], leg: to(70, 76) },
  },
  puente: {
    work: ['glute'], hold: [{ type: 'plate', at: 'hip', r: 8 }],
    start: { hip: [58, 101], lean: -90, arm: [82, 88], leg: to(82, 106) },
    end: { hip: [55, 87], lean: -121, head: -31, arm: [82, 88], leg: to(80, 106) },
  },
  'puente-una-pierna': {
    work: ['glute'],
    start: { hip: [58, 101], lean: -90, arm: [82, 88], leg: to(82, 106), leg2: [125, 125] },
    end: { hip: [55, 87], lean: -121, head: -31, arm: [82, 88], leg: to(80, 106), leg2: [121, 121] },
  },
  'step-up': {
    work: ['thigh', 'glute'], hold: dumbbell,
    scene: [{ type: 'pad', p: [[74, 103], [112, 103]], w: 14 }],
    start: { hip: [58, 66], lean: 8, arm: [0, 5], leg: to(80, 92), leg2: to(52, 106) },
    end: { hip: [84, 50], lean: 0, arm: [0, 5], leg: to(84, 92), leg2: to(88, 92) },
  },
  abductores: {
    view: 'front', work: ['glute'],
    scene: [pad([56, 85], [84, 85]), pad([58, 74], [58, 44]), pad([82, 74], [82, 44]), line([70, 88], [70, 109])],
    hold: [{ type: 'roller', at: 'knee', dx: 6 }, { type: 'roller', at: 'knee2', dx: -6 }],
    start: { ...SEAT_FRONT, arm: to(12, 74), leg: [8, 0] },
    end: { ...SEAT_FRONT, arm: to(12, 74), leg: [68, 12] },
  },
  'patada-polea': {
    work: ['glute'],
    scene: [line([112, 4], [112, 109]), line([92, 52], [112, 52])],
    hold: [{ type: 'cable', at: 'foot', from: [111, 104] }],
    start: { hip: [62, 65], lean: 22, arm: to(94, 51), leg: [35, -50], leg2: to(62, 106) },
    end: { hip: [62, 65], lean: 30, arm: to(94, 51), leg: [-50, -125], leg2: to(62, 106) },
  },
  'banca-plana': {
    work: ['chest'], scene: flatBench, hold: plate,
    start: { ...flat, arm: [175, 180] },
    end: { ...flat, arm: [62, 188] },
  },
  'remo-esternon': {
    view: 'front', work: ['shoulder', 'trap'], hold: [{ type: 'bar', half: 30 }],
    start: { ...STAND_FRONT, arm: to(7, 68) },
    end: { ...STAND_FRONT, arm: [108, -66] },
  },
  'elevacion-lateral': {
    view: 'front', work: ['shoulder'], hold: bothDumbbells,
    start: { ...STAND_FRONT, arm: [10, 4] },
    end: { ...STAND_FRONT, arm: [90, 90] },
  },
  fondos: {
    work: ['upperArm'], scene: [{ type: 'pad', p: [[20, 82], [42, 82]] }, line([26, 85], [26, 109]), line([38, 85], [38, 109])],
    start: { hip: [52, 76], lean: 0, arm: to(41, 77, -1), leg: to(83, 104) },
    end: { hip: [54, 95], lean: 0, arm: to(41, 77, -1), leg: to(83, 104) },
  },
  'triceps-barra-z': {
    work: ['upperArm'], scene: flatBench, hold: zbar,
    start: { ...flat, arm: [178, 180] },
    end: { ...flat, arm: [178, -98] },
  },
  plancha: {
    work: ['torso'],
    start: { hip: [58, 93], lean: 80, arm: [0, 90], leg: to(8, 107) },
    end: { hip: [58, 93], lean: 80, arm: [0, 90], leg: to(8, 107) },
  },
  'plancha-oscilatoria': {
    work: ['torso'],
    start: { hip: [53, 93], lean: 80, arm: [18, 90], leg: to(3, 107) },
    end: { hip: [63, 93], lean: 80, arm: [-18, 90], leg: to(13, 107) },
  },
  'plancha-rueda': {
    work: ['torso'], hold: [{ type: 'wheel', behind: true }],
    start: { hip: [58, 82], lean: 70, arm: to(86, 102), leg: to(6, 112) },
    end: { hip: [62, 88], lean: 76, arm: to(112, 101), leg: to(10, 108) },
  },
  lagartija: {
    work: ['chest', 'upperArm'],
    start: { hip: [58, 88], lean: 68, arm: to(87, 109), leg: to(8, 109) },
    end: { hip: [58, 98], lean: 86, arm: [-75, 35], leg: to(8, 107) },
  },
  caminata: {
    work: ['thigh'],
    start: { hip: [60, 65], lean: 4, arm: [-28, 20], arm2: [28, 75], leg: [24, 12], leg2: [-12, -38] },
    end: { hip: [70, 65], lean: 4, arm: [28, 75], arm2: [-28, 20], leg: [-12, -38], leg2: [24, 12] },
  },
};

// Estiramientos: una sola postura mantenida.
export const STRETCH_POSES = {
  'isquio-1': { work: ['thigh'], pose: { hip: [42, 99], lean: 42, arm: to(84, 98, 1), leg: to(84, 102), leg2: [78, -86] } },
  'isquio-2': { work: ['thigh'], pose: { hip: [54, 65], lean: 148, arm: to(68, 107, 1), leg: to(62, 106) } },
  'isquio-3': { work: ['thigh'], hold: [{ type: 'lever', from: [68, 60] }], pose: { hip: [66, 102], lean: -90, arm: to(54, 80), leg: [177, 177], leg2: [90, 90] } },
  'cuadriceps-1': { work: ['thigh'], pose: { hip: [64, 102], lean: 88, arm: to(62, 85), leg: [-90, 130], leg2: [-90, -90] } },
  'cuadriceps-2': { work: ['thigh'], pose: { ...STAND, arm: to(50, 66), leg: [0, -160], leg2: to(60, 106) } },
  'cuadriceps-3': { work: ['thigh'], pose: { hip: [62, 93], lean: -44, arm: to(30, 105, 1), leg: [58, -90], leg2: [58, -90] } },
  'gluteo-1': { work: ['glute'], pose: { hip: [54, 97], lean: 32, arm: to(84, 104), leg: [72, -88], leg2: [-82, -88] } },
  'gluteo-2': { work: ['glute'], pose: { hip: [54, 99], lean: -6, arm: to(34, 104), arm2: to(72, 80), leg: to(76, 105), leg2: to(96, 105) } },
  'gluteo-3': { work: ['glute'], pose: { hip: [66, 102], lean: -90, arm: to(60, 84), leg: [205, 110], leg2: [90, 90] } },
  'trapecio-1': { work: ['trap'], pose: { ...STAND, lean: 6, head: -22, arm: [84, 88], arm2: [78, 94] } },
  'trapecio-2': { view: 'front', work: ['trap'], pose: { ...STAND_FRONT, head: -28, arm: [130, -128], arm2: [10, 4] } },
  'trapecio-3': { view: 'front', work: ['trap', 'torso'], pose: { ...STAND_FRONT, arm: to(2, 8, -1) } },
  'biceps-1': { work: ['upperArm'], pose: { ...STAND, arm: [92, 90], arm2: [62, 110] } },
  'biceps-2': { work: ['upperArm'], scene: [line([26, 4], [26, 109])], pose: { ...STAND, arm: [-88, -92] } },
  'biceps-3': { work: ['upperArm'], pose: { hip: [48, 82], lean: 74, head: -20, arm: to(77, 106), leg: [0, -90] } },
  'triceps-1': { view: 'front', work: ['upperArm'], pose: { ...STAND_FRONT, arm: [160, -30], arm2: [155, -100] } },
  'triceps-2': { view: 'front', work: ['upperArm'], pose: { ...STAND_FRONT, arm: [165, -28], arm2: [30, -150] } },
  'triceps-3': { work: ['upperArm'], pose: { ...STAND, arm: [-48, -45] } },
  'abdomen-1': { work: ['torso'], scene: [line([26, 4], [26, 109])], pose: { ...STAND, arm: [40, 130], arm2: [60, 120] } },
  'abdomen-2': { work: ['torso'], scene: [{ type: 'disc', at: [56, 90], r: 19 }], pose: { hip: [70, 66], lean: -98, arm: [-125, -60], leg: to(94, 106) } },
  'abdomen-3': { work: ['torso'], pose: { hip: [66, 84], lean: -32, head: 25, arm: to(46, 90, 1), leg: [-6, -90] } },
  'lumbar-1': { work: ['torso'], pose: { hip: [66, 102], lean: -90, arm: to(62, 84), leg: [200, 80], leg2: [90, 90] } },
  'lumbar-2': { work: ['torso'], pose: { hip: [40, 92], lean: 104, arm: [82, 88], leg: [62, -90] } },
  'lumbar-3': { view: 'front', work: ['torso'], top: true, pose: { hip: [70, 66], arm: [90, 90], leg: [70, 10], leg2: [-60, -10] } },
};
