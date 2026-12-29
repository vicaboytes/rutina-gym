// Generador de figuras: convierte una postura (datos) en un SVG.
// No conoce ejercicios concretos; las posturas viven en js/data/poses.js.
//
// Ángulos en grados: 0 = hacia abajo, 90 = hacia el frente (+x), 180 = hacia arriba.
// "lean" es la inclinación del torso: 0 = vertical, 90 = acostado con la cabeza al frente.
const LENGTH = { torso: 29, upperArm: 16, forearm: 15, thigh: 21, shin: 21 };
const RAD = Math.PI / 180;

const round = (n) => Math.round(n * 10) / 10;
const add = ([x, y], angle, len) => [x + len * Math.sin(angle * RAD), y + len * Math.cos(angle * RAD)];

/** Articulación intermedia (codo o rodilla) para alcanzar un punto. */
function reach(root, target, a, b, bend) {
  const dx = target[0] - root[0];
  const dy = target[1] - root[1];
  const raw = Math.hypot(dx, dy) || 0.001;
  const d = Math.min(Math.max(raw, Math.abs(a - b) + 0.1), a + b - 0.01);
  const ux = dx / raw;
  const uy = dy / raw;
  const along = (a * a - b * b + d * d) / (2 * d);
  const off = Math.sqrt(Math.max(a * a - along * along, 0)) * bend;
  return {
    mid: [root[0] + ux * along + uy * off, root[1] + uy * along - ux * off],
    end: [root[0] + ux * d, root[1] + uy * d],
  };
}

/** Un miembro se define por ángulos ([a, b]) o por el punto que alcanza ({ to, bend }). */
function solveLimb(root, spec, a, b, defaultBend) {
  if (Array.isArray(spec)) {
    const mid = add(root, spec[0], a);
    return { mid, end: add(mid, spec[1], b) };
  }
  return reach(root, spec.to, a, b, spec.bend ?? defaultBend);
}

const line = (pts, cls, w) =>
  `<polyline points="${pts.map((p) => p.map(round).join(',')).join(' ')}" class="${cls}" stroke-width="${w}"/>`;
const circle = ([x, y], r, cls) => `<circle cx="${round(x)}" cy="${round(y)}" r="${r}" class="${cls}"/>`;

/** Equipo fijo del escenario. */
const SCENE = {
  floor: () => line([[6, 110], [134, 110]], 'f-floor', 2),
  line: ({ p, w = 4 }) => line(p, 'f-gear', w),
  pad: ({ p, w = 7 }) => line(p, 'f-pad', w),
  thin: ({ p }) => line(p, 'f-cable', 1.5),
  disc: ({ at, r }) => circle(at, r, 'f-plate'),
};

/** Equipo que sigue a una mano o un pie. */
const HOLD = {
  dumbbell: ([x, y]) =>
    line([[x - 6, y], [x + 6, y]], 'f-gear', 2.5) +
    line([[x - 6, y - 4], [x - 6, y + 4]], 'f-weight', 4) +
    line([[x + 6, y - 4], [x + 6, y + 4]], 'f-weight', 4),
  plate: (p, { r = 10 }) => circle(p, r, 'f-plate') + circle(p, 2.2, 'f-weight-dot'),
  grip: ([x, y]) => line([[x - 3, y], [x + 3, y]], 'f-weight', 4),
  cable: (p, { from }) => line([from, p], 'f-cable', 1.5),
  roller: (p, { dx = 0, dy = 0, r = 4 }) => circle([p[0] + dx, p[1] + dy], r, 'f-weight-dot'),
  lever: (p, { from }) => line([from, p], 'f-gear', 3),
  wheel: ([x, y]) => circle([x, y], 8, 'f-plate') + circle([x, y], 2.2, 'f-weight-dot'),
  platform: ([x, y], { angle = 45, size = 16, dist = 4 }) => {
    const c = add([x, y], angle, dist);
    return line([add(c, angle + 90, size), add(c, angle - 90, size)], 'f-gear', 4);
  },
};

const drawScene = (items = []) => items.map((i) => SCENE[i.type](i)).join('');
const drawHold = (items, joints) =>
  (items ?? []).map((i) => HOLD[i.type](joints[i.at ?? 'hand'], i)).join('');

function foot(limb, facing, cls) {
  const [x, y] = limb.end;
  const dir = Math.atan2(limb.end[0] - limb.mid[0], limb.end[1] - limb.mid[1]) / RAD;
  return line([[x, y], add([x, y], dir + 80 * facing, 7)], cls, 5);
}

function sideView(pose, work) {
  const len = { ...LENGTH, ...pose.len };
  const hip = pose.hip;
  const shoulder = add(hip, 180 - pose.lean, len.torso);
  const headAngle = 180 - pose.lean + (pose.head ?? 0);
  const neck = add(shoulder, headAngle, 5);
  const head = add(shoulder, headAngle, 12);
  const arm = solveLimb(shoulder, pose.arm, len.upperArm, len.forearm, -1);
  const leg = solveLimb(hip, pose.leg, len.thigh, len.shin, 1);
  const arm2 = pose.arm2 && solveLimb(shoulder, pose.arm2, len.upperArm, len.forearm, -1);
  const leg2 = pose.leg2 && solveLimb(hip, pose.leg2, len.thigh, len.shin, 1);
  const on = (part, base) => (work.includes(part) ? 'f-work' : base);
  const joints = {
    hand: arm.end, hand2: arm2?.end ?? arm.end, foot: leg.end, foot2: leg2?.end ?? leg.end,
    hip, shoulder, elbow: arm.mid, knee: leg.mid,
  };

  let body = '';
  if (leg2) body += line([hip, leg2.mid, leg2.end], 'f-far', 7) + foot(leg2, 1, 'f-far');
  if (arm2) body += line([shoulder, arm2.mid, arm2.end], 'f-far', 6);
  body += line([shoulder, neck], on('trap', 'f-body'), 6);
  body += line([hip, shoulder], on('torso', 'f-body'), 12);
  body += line([leg.mid, leg.end], 'f-body', 7) + foot(leg, 1, 'f-body');
  body += line([hip, leg.mid], on('thigh', 'f-body'), 8.5);
  if (work.includes('glute')) body += circle(hip, 7, 'f-work-dot');
  body += circle(head, 7, 'f-head');
  body += line([arm.mid, arm.end], 'f-limb', 5.5);
  body += line([shoulder, arm.mid], on('upperArm', 'f-limb'), 7);
  if (work.includes('shoulder')) body += circle(shoulder, 5.5, 'f-work-dot');
  if (work.includes('chest')) body += circle(add(shoulder, -pose.lean, 7), 6, 'f-work-dot');
  return { body, joints };
}

function frontView(pose, work) {
  const len = { ...LENGTH, ...pose.len };
  const [cx, hipY] = pose.hip;
  const neckY = hipY - len.torso;
  const shoulderY = neckY - (pose.shrug ?? 0);
  const at = ([x, y], side) => [cx + side * x, y];
  const flip = (limb, side) => ({ mid: at(limb.mid, side), end: at(limb.end, side) });
  const shoulder = [9, shoulderY + 2];
  const hip = [5, hipY];
  const armOf = (spec) => solveLimb(shoulder, spec, len.upperArm, len.forearm, 1);
  const legOf = (spec) => solveLimb(hip, spec, len.thigh, len.shin, 1);
  const right = flip(armOf(pose.arm), 1);
  const left = flip(armOf(pose.arm2 ?? pose.arm), -1);
  const legR = flip(legOf(pose.leg), 1);
  const legL = flip(legOf(pose.leg2 ?? pose.leg), -1);
  const on = (part, base) => (work.includes(part) ? 'f-work' : base);
  const joints = {
    hand: right.end, hand2: left.end, foot: legR.end, foot2: legL.end, hip: [cx, hipY], belt: [cx, hipY + 16],
    knee: legR.mid, knee2: legL.mid,
    mid: [cx, (right.end[1] + left.end[1]) / 2],
  };

  let body = '';
  for (const [leg, side] of [[legR, 1], [legL, -1]]) {
    body += line([leg.mid, leg.end], 'f-body', 7);
    body += line([leg.end, [leg.end[0] + side * 4, leg.end[1] + 2]], 'f-body', 5);
    body += line([at(hip, side), leg.mid], on('thigh', 'f-body'), 8.5);
  }
  const torso = [[-9, shoulderY + 2], [9, shoulderY + 2], [6, hipY], [-6, hipY]].map(([x, y]) => [cx + x, y]);
  body += `<polygon points="${torso.map((p) => p.map(round).join(',')).join(' ')}" class="${work.includes('torso') ? 'f-work-shape' : 'f-shape'}"/>`;
  if (work.includes('glute')) body += circle([cx - 5, hipY], 5.5, 'f-work-dot') + circle([cx + 5, hipY], 5.5, 'f-work-dot');
  const headAt = add([cx, neckY], 180 + (pose.head ?? 0), 11);
  if (work.includes('trap')) body += line([[cx - 9, shoulderY + 1], [cx, neckY - 5], [cx + 9, shoulderY + 1]], 'f-work', 5);
  body += line([[cx, neckY], headAt], 'f-body', 6);
  body += circle(headAt, 7, 'f-head');
  for (const [arm, side] of [[right, 1], [left, -1]]) {
    body += line([arm.mid, arm.end], 'f-limb', 5.5);
    body += line([at(shoulder, side), arm.mid], on('upperArm', 'f-limb'), 7);
    if (work.includes('shoulder')) body += circle(at(shoulder, side), 5.5, 'f-work-dot');
  }
  return { body, joints };
}

/** Barra vista de frente: cruza ambas manos. */
function frontBar(joints, { half = 34, plates = true }) {
  const [x, y] = joints.mid;
  let out = line([[x - half, y], [x + half, y]], 'f-gear', 3);
  if (plates) for (const s of [-1, 1]) out += line([[x + s * half, y - 9], [x + s * half, y + 9]], 'f-weight', 5);
  return out;
}

/**
 * @param {{view?: string, work: string[], scene?: object[], hold?: object[]}} figure
 * @param {object} pose
 * @param {string} label texto alternativo
 */
export function renderFigure(figure, pose, label) {
  const { body, joints } = (figure.view === 'front' ? frontView : sideView)(pose, figure.work);
  const hold = pose.hold ?? figure.hold ?? [];
  const bars = hold.filter((h) => h.type === 'bar').map((h) => frontBar(joints, h)).join('');
  const back = hold.filter((h) => h.type !== 'bar' && h.behind);
  const front = hold.filter((h) => h.type !== 'bar' && !h.behind);
  return `<svg viewBox="0 -4 140 120" role="img" aria-label="${label}">${
    figure.top ? '' : SCENE.floor()}${drawScene(figure.scene)}${drawScene(pose.scene)}${drawHold(back, joints)}${body}${bars}${drawHold(front, joints)}</svg>`;
}
