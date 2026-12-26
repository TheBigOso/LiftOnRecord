// Bodyweight Poliquin Step: the
// Poliquin step-down. Stand on a 20 cm step box on the left leg with the heel raised on a small plate (a slant-board set-up,
// foot pitched about 18 degrees heel-up), the right leg held long in front of the box, hands on the hips. Bend the left
// knee so it travels well forward over the toes (the raised heel lets the knee go further forward with an upright trunk)
// and lower until the right heel taps the floor in front of the box, then straighten the left leg to rise. Same build as
// author-bodyweight-patrick-step-from-stepbox.js (copied, not shared) with the stance foot pitched heel-up about the ball
// of the foot on the box top and a heel plate drawn under it. Authored standing on the left leg (the player mirrors).
const L = require('./lib');
const { V, r1, clone } = L;
const H = require('./families/hips');
const C = require('./families/b7-20');
const G = require('./families/gear-g3attach');

const m = C.meta({
  id: 'bodyweight-poliquin-step', name: 'Bodyweight Poliquin Step', url: '',
  aliases: ['Poliquin step-down', 'Heel-elevated step-down', 'Slant-board step-down'], bodyPart: 'Thighs (quadriceps)', secondary: ['Hips (gluteus medius)', 'Calves'], equipment: ['Step box (about 20 cm)', 'Small plate or slant board under the heel'],
  mechanics: 'Compound (single-leg knee and hip extension)', plane: 'Sagittal', side: 'right', cam: 'side', difficulty: 'Intermediate',
  muscles: { target: ['quads_l'], synergist: ['glute_max_l', 'calves_l'], stabilizer: ['glute_med_l', 'core', 'hip_flexors_r', 'quads_r', 'adductors_l'] },
  notes: { quads_l: 'Control the knee bend and straighten the stance knee (clinical opinion; Escamilla 1998).', glute_max_l: 'Assists hip extension on the way up.', calves_l: 'Control the ankle as the knee travels over the toes.', glute_med_l: 'Holds the pelvis level and the knee in line (Boren 2011).', core: 'Keeps the trunk tall.', hip_flexors_r: 'Hold the free leg out in front.', quads_r: 'Keep the free knee straight.', adductors_l: 'Steady the stance hip.' },
  breathing: { pattern: 'Breathe in on the way down, breathe out as you rise.', cadence: 'About 2 s down, light tap, 1.5 s up' },
  rx: { sets: '2-3', reps: '8-12 per leg', tempo: '2-0-1.5-0', progression: 'Higher step, then hold dumbbells' },
  phases: [
    { id: 'setup', label: 'Stand on the step, heel raised', end: 0.8, cue: 'Stand on the step on the left leg with the heel on a small plate, right leg long in front, hands on the hips.', w: 0.15 },
    { id: 'down', label: 'Knee forward and down', end: 2.8, breath: 'inhale', cue: 'Breathe in and drive the left knee forward well past the toes, trunk upright, lowering the right heel toward the floor.', w: 0.9 },
    { id: 'tap', label: 'Heel tap', end: 3.1, cue: 'Tap the right heel lightly; do not put weight on it.', w: 1 },
    { id: 'up', label: 'Rise', end: 4.6, breath: 'exhale', cue: 'Breathe out and straighten the left leg to rise.', w: 0.6 },
    { id: 'reset', label: 'Reset', end: 5.2, cue: 'Stand tall; repeat, then switch legs.', w: 0.15 },
  ],
  mistakes: [['Heel coming off the plate', 'Keep the heel pressed on the plate and the ball of the foot on the box.'], ['Leaning the trunk forward', 'Stay tall; the knee travels forward, not the chest.'], ['Knee caving in', 'Keep the knee over the second toe.'], ['Dropping onto the tapping heel', 'Only tap; keep the weight on the step leg.'], ['Hips dropping on one side', 'Keep the pelvis level.']],
  kin: [['Stance knee', 'Stance knee bends to about 60-80 degrees with the knee well forward over the toes (clinical opinion; Escamilla 1998)', ['escamilla1998']], ['Step height', 'About 15-20 cm step (clinical opinion)', ['boren2011']], ['Heel elevation', 'Heel raised a few centimetres (slant board or plate) so the knee can travel forward (clinical opinion)', []], ['Tempo', 'Slow down, light tap, controlled up (clinical opinion)', []]],
  safety: { cautions: ['Use a stable, non-slip step and a plate that cannot slide.', 'Knee pain: use a lower step or a shallower range.'], modify: ['Hold a wall or chair for balance.'], regressions: ['Patrick step (heel flat).', 'Lower step.', 'Partial range.'], progressions: ['Higher step.', 'Dumbbells in the hands.', 'Slower 4 s lowering.'] },
  act: { quads_l: [0.1, 0.65], glute_max_l: [0.08, 0.4], calves_l: [0.08, 0.3], glute_med_l: [0.15, 0.4], core: [0.1, 0.25], hip_flexors_r: [0.15, 0.22], quads_r: [0.1, 0.15], adductors_l: [0.08, 0.18] },
  guides: [{ id: 'kneePath', kind: 'path', joint: 'knee_l', from: 0.8, to: 2.8, label: 'Knee travels well forward over the toes' }],
  checks: { plantedContacts: ['leg_l'] },
});

const BH = 20, TOE = 4, ZL = -7, HEEL = +(process.env.HEEL ?? 18);
const contacts = [H.legC('l', { rot: H.footQ(HEEL, TOE), pole: [1, 0, -0.08] })];
// ankle target: the foot pitched HEEL degrees heel-up about the ball of the foot, which rests on the box top where the
// flat foot's ball would be (ball point found on the rig foot shape, as the standing calf raise does)
const footShape = L.rig.shapes.find((x) => x.id === 'foot_r');
const BALL_LX = 14, solY = (lx) => footShape.c[1] - footShape.r[1] * Math.sqrt(1 - ((lx - footShape.c[0]) / footShape.r[0]) ** 2);
const B_LOCAL = [BALL_LX, solY(BALL_LX), 0];
const FL0 = [0, BH + L.ANKLE_H, ZL];
const BALL = V.add(FL0, L.Q.rot(H.footQ(0, TOE), B_LOCAL));
const FL = V.sub(BALL, L.Q.rot(H.footQ(HEEL, TOE), B_LOCAL)).map((v) => +v.toFixed(3));
const st = L.POSES.standing({ stance: 7, toeOut: TOE }).pose;
function base(kL, f) {
  const p = clone(st); delete p.ik.leg_r;
  p.root.pos = [r1(2 - +(process.env.BX || 10) * f), 100, -4]; p.root.rot = { pitch: r1(-(+(process.env.PT || 18)) * f), roll: 0 };
  Object.assign(p.ch, { spine_l5: { rot: 0, flex: 0, latFlex: 0 }, spine_t12: { rot: 0, flex: 0, latFlex: 0 }, spine_t6: { rot: 0, flex: 2, latFlex: 0 } });
  p.ch.neck_c7 = { rot: 0, flex: r1(4 + 6 * f) }; p.ch.head_c1 = { rot: 0, flex: r1(4 + 6 * f) };
  p.ch.hip_r = { flex: r1(+(process.env.HR || 14) + 18 * f), abd: 2, rot: 0 }; p.ch.knee_r = { flex: 3 }; p.ch.ankle_r = { dorsi: 12 };
  p.ik = { leg_l: { target: FL.slice(), weight: 1 } };
  let a = 40, c = 120;
  for (let i = 0; i < 50; i++) { const y = (a + c) / 2; p.root.pos[1] = y; if (H.kneeOf(L.fk(p, contacts), 'l') > kL) a = y; else c = y; }
  p.root.pos[1] = r1((a + c) / 2);
  let q = H.fitLeg(p, 'l', contacts[0], FL, { rot: -TOE, handRot: H.qArr(H.footQ(HEEL, TOE)) });
  const hh = H.handsOnHips(q); Object.assign(q.ch, hh.ch);
  return q;
}
// bottom: the left knee bend at which the right heel just reaches the floor
let lo = 20, hi = 100;
for (let i = 0; i < 30; i++) { const k = (lo + hi) / 2; if (H.bottomOf(L.fk(base(k, 1), contacts), 'foot_r') > 0.4) lo = k; else hi = k; }
const KB = r1((lo + hi) / 2), KT = 5;
const poseAt = (f) => base(KT + (KB - KT) * f, f);
const S = C.seq().add(0, poseAt(0), 'top').ref(0.8, 'top').sweep(poseAt, 0.8, 2.8, 6, { eased: true, tag: 'dn' }).ref(3.1, 'dn6').sweep((u) => poseAt(1 - u), 3.1, 4.6, 6, { eased: true, tag: 'up' }).ref(5.2, 'top');
const Wt = L.fk(S.poses.top, contacts), Wb = L.fk(S.poses.dn6, contacts);
// box under the left foot: front edge 4 cm past the toes, back edge 14 cm behind the heel
const toeX = Math.max(Wt.toe_l.p[0], Wb.toe_l.p[0]) + 4;
const box = { id: 'stepbox', kind: 'box', center: [r1(toeX - 22), 0, ZL - 3], size: [44, BH, 26] };
// heel plate: under the back of the foot, its top just under the lowest heel point
const footG = L.R.shapeWorld(Wt, L.rig.shapes.find((x) => x.id === 'foot_l'));
let heelLow = { y: 1e9, x: 0 };
for (let a = 0; a <= 1; a += 0.02) { const ang = Math.PI * (0.5 + a), pt = V.add(footG.c, V.add(V.scale(footG.axes[0], Math.cos(ang)), V.scale(footG.axes[1], Math.sin(ang)))); if (pt[0] < Wt.ankle_l.p[0] + 1 && pt[1] < heelLow.y) heelLow = { y: pt[1], x: pt[0] }; }
const plateTop = r1(heelLow.y - 0.2), plateH = r1(plateTop - BH);
const plate = { id: 'heel_plate', kind: 'box', center: [r1(heelLow.x + 0.5 - 6), BH, ZL], size: [12, plateH, 14] };
C.finish({
  meta: m, contacts, poses: S.poses, keyframes: S.keyframes, props: [box, plate], planted: ['leg_l'], measure: 'kneeFlexion', label: 'bodyweight-poliquin-step',
  boxes: [{ box, skip: /^(hand|thumb|foot_l)/ }], freeFeet: ['r'], minFootFree: 0, kin: (set) => {
    set('Stance knee', 'setup', `≈${Math.round(H.kneeOf(Wt, 'l'))}°`); set('Stance knee', 'peak', `≈${Math.round(H.kneeOf(Wb, 'l'))}° at the heel tap; knee ${Math.round(Wb.knee_l.p[0] - Wb.toe_l.p[0])} cm relative to the toes`);
    set('Step height', 'setup', `${BH} cm box`); set('Step height', 'peak', `Right heel taps ${Math.round(Wb.ankle_r.p[0] - box.center[0] - 22)} cm in front of the box`);
    set('Heel elevation', 'setup', `Stance foot ${HEEL}° heel-up, heel on a ${plateH} cm plate`); set('Heel elevation', 'peak', 'Unchanged (foot planted)');
    set('Tempo', 'setup', '0.8 s stand'); set('Tempo', 'peak', '2.0 s down, 0.3 s tap, 1.5 s up');
  },
});
console.log('  KB', KB, 'box', JSON.stringify(box), 'plate', JSON.stringify(plate), 'heelLow', JSON.stringify(heelLow));
