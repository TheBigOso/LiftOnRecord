// Dumbbell Step Back Lunge and Row.
// Stand tall with a dumbbell in each hand at the sides (palms in). Step the left foot back into a reverse
// lunge, sinking until the back knee is just above the floor while the trunk hinges forward with a flat back and the
// dumbbells hang under the shoulders; row both dumbbells to the hips (elbows back, shoulder blades squeezed), lower them,
// then drive through the front foot and step back in to stand. The right foot stays planted. Authored with the right leg
// in front (the player mirrors). Lunge from author-dumbbell-rear-lunge-to-single-arm-shoulders-press.js (lunge family).
const L = require('./lib');
const { V, r1, clone } = L;
const { makeFamily } = require('./families/lunge');
const BL = require('./families/b3-legs');
const B = require('./families/b8-43');
const { F: FS, S: S2, H } = B;

const meta = B.meta({
  id: 'dumbbell-step-back-lunge-and-row', name: 'Dumbbell Step Back Lunge and Row', url: '',
  aliases: ['Reverse lunge to bent-over row', 'Dumbbell rear lunge and row', 'Step-back lunge with row'],
  bodyPart: 'Thighs (quadriceps)', secondary: ['Hips (glutes)', 'Back (lats, rhomboids)', 'Upper arms (biceps)', 'Core'], equipment: ['Dumbbell'],
  difficulty: 'Intermediate', mechanics: 'Compound (lunge plus row)', plane: 'Sagittal', laterality: 'Unilateral legs (switch sides), bilateral row', side: 'right',
  muscles: { target: ['quads_r', 'glute_max_r', 'lats*', 'rhomboids_midtrap*'], synergist: ['hamstrings_r', 'adductors_r', 'post_deltoid*', 'biceps*', 'calves_r'], stabilizer: ['glute_med_r', 'spinal_extensors*', 'core', 'quads_l'], lengthened: ['hip_flexors_l'] },
  notes: { quads_r: 'Front-leg knee extensor in the lunge (lunge2015).', glute_max_r: 'Front-leg hip extensor; the forward trunk lean raises its demand (Farrokhi 2008).', 'lats*': 'Pull the elbows back in the row (Lehman 2004).',
    'rhomboids_midtrap*': 'Squeeze the shoulder blades together at the top of the row.', hamstrings_r: 'Hip extension with the trunk leaning forward.', 'post_deltoid*': 'Extend the shoulder as the elbows pass the trunk.', 'biceps*': 'Bend the elbows in the row.',
    'spinal_extensors*': 'Hold the flat back in the forward lean.', glute_med_r: 'Keeps the front knee in line over the foot.', core: 'Braces the trunk through the lean and the row.' },
  breathing: ['Breathe in as you step back and lower, out as you row; in as the dumbbells lower, out as you drive up.', 'Lunge down about 1.6 s, row 0.8 s up and 0.7 s down, about 1.5 s up and in'],
  rx: ['3', '6-10 each side', 'Controlled; pause 0.3 s at the top of the row', '1-2 times a week', 'Heavier dumbbells, then two rows per lunge'],
  phases: [['setup', 'Stand, dumbbells at the sides', 0, 0.6, 'natural', 0.2, 'Stand tall, feet hip width, a dumbbell in each hand at your sides, palms in.'],
    ['step', 'Step back', 0.6, 1.4, 'inhale', 0.35, 'Step the left foot straight back and land on its ball.'],
    ['lower', 'Lunge and hinge', 1.4, 2.4, 'inhale', 0.7, 'Sink until the back knee is just above the floor, hinging forward with a flat back; dumbbells hang under the shoulders.'],
    ['row', 'Row', 2.4, 3.2, 'exhale', 1, 'Row both dumbbells to the hips, elbows back, shoulder blades together.'],
    ['hold', 'Squeeze', 3.2, 3.5, 'hold', 0.9, 'Brief squeeze at the top; back stays flat.'],
    ['lowerRow', 'Lower the dumbbells', 3.5, 4.2, 'inhale', 0.5, 'Lower the dumbbells until the arms are straight again.'],
    ['rise', 'Drive up and step in', 4.2, 6.1, 'exhale', 0.85, 'Drive through the front heel, stand up tall and step the left foot back in.'],
    ['reset', 'Reset', 6.1, 6.7, 'natural', 0.2, 'Stand tall and reset.']],
  mistakes: [['Rounding the back in the hinge', 'Hinge from the hips and keep the chest proud; lighter dumbbells.'], ['Front heel lifting', 'Step back far enough and keep the weight through the front heel.'], ['Shrugging the row', 'Lead with the elbows toward the hips, shoulders down.'], ['Front knee caving in', 'Keep the knee over the middle of the foot.']],
  kin: [['Step length', 'Long enough that the front shin stays near vertical (common coaching)'], ['Front knee', 'About 90 degrees at the bottom (lunge2015)', ['lunge2015']], ['Trunk lean', 'Forward lean with a flat back for the row; a forward trunk raises hip extensor demand (Farrokhi 2008)', ['farrokhi2008']], ['Row', 'Elbows back past the trunk (Lehman 2004)', ['lehman2004']]],
  sources: ['lunge2015', 'farrokhi2008', 'lehman2004'],
  safety: { cautions: ['Low back discomfort in the leaning row: stay more upright and row lighter.'], modify: ['Lunge and row as separate moves (stand, then row bent over).'], regressions: ['Reverse lunge with dumbbells at the sides.', 'Bent-over dumbbell row.'], progressions: ['Two or three rows at the bottom of each lunge.', 'Heavier dumbbells.'] },
  camera: 'side', planted: ['leg_r'],
  guides: [{ id: 'kneeAngle', kind: 'jointAngle', joint: 'knee_r', normBand: [85, 100], label: 'Front knee about 90' }],
});
const F = makeFamily({ toe: 6, half: 9 });
const BACK = -82;
const S = F.split('r', 0, BACK, { pitchTop: -18, pitchBottom: -52, kneeBottom: 90, backKneeY: 14 });
const stand = F.stand({ r: { c: 'flat', x: 0 }, l: { c: 'flat', x: 0 } }, { knee: 4 });
const hang = (p) => { const q = BL.armsHang(p, { out: 8, fwd: 1, elbow: 8 }); delete q.__armCost; return q; };
const P = (s, arms = hang) => F.pose(Object.assign(clone(s), { arms }));
const swing = (lf, x, knee, z = 1.5, pitch = -6) => F.rootY({ root: [x, 85, z], pitch, spine: { l5: -1, t12: 0, t6: 0 }, feet: { r: { c: 'flat', x: 0 }, l: lf } }, knee, 'r');
const poses = {
  stand: P(stand),
  lift: P(swing({ c: 'flat', x: -8, lift: 5, w: 0 }, -1, 8)),
  reach: P(swing({ c: 'ball', x: -55, lift: 6, w: 0 }, r1(S.top.root[0] * 0.6), 14, 1, -12)),
  touch: P(Object.assign(clone(S.top), { feet: { r: { c: 'flat', x: 0 }, l: { c: 'ball', x: BACK, w: 0 } } })),
  top: P(S.top), d33: P(S.at(0.33)), d66: P(S.at(0.66)), bottom: P(S.bottom), r50: P(S.at(0.5)),
  unload: P(Object.assign(clone(S.top), { root: [r1(S.top.root[0] + 4), S.top.root[1], 0], feet: { r: { c: 'flat', x: 0 }, l: { c: 'ball', x: BACK + 2, lift: 2, w: 0 } } })),
  swingIn: P(swing({ c: 'flat', x: -35, lift: 8, w: 0 }, -6, 12, 1.5, -9)),
  preLand: P(swing({ c: 'flat', x: 0, lift: 0.8, w: 0 }, -1, 6)),
};
// row keys on the bottom pose: wrist from under the shoulder to beside the hip (in the trunk's frame), elbow back and up
const bot = poses.bottom, Wb = L.fk(bot, F.contacts), Sh = Wb.shoulder_r.p;
const wHang = Wb.wrist_r.p, hipPt = (() => { const q = V.add(V.lerp(Wb.shoulder_r.p, Wb.hip_r.p, 0.5), [2, -9, 0]); q[2] = wHang[2] + 3; return q; })();
const row = (f) => (W, S0) => {
  const w = V.add(V.lerp(wHang, hipPt, B.ss(f)), [0, 0, 5 * Math.sin(Math.PI * f)]);
  return { wrist: w, hint: B.arc([0.2, -1, 0.15], [-0.5, 0.6, 0.25], f), wElbow: 1, palm: [0, 0, -1], wPalm: 3, thumb: [1, 0, 0], wThumb: 1 };
};
const RK = [['w0', 0], ['w33', 0.33], ['w66', 0.66], ['w100', 1]];
const sol = B.armSeq(bot, RK.map(([n, f]) => [n, row(f), { protract: r1(2 - 12 * f), elevate: -2 }]), { plane: 80, elev: 50, axial: 0, flex: 8, pron: 80 });
for (const [n] of RK.slice(1)) poses[n] = B.bi(bot, sol.P[n]);
poses.squeeze = clone(poses.w100); poses.squeeze.ch.sc_r.protract = poses.squeeze.ch.sc_l.protract = r1(poses.w100.ch.sc_r.protract - 2);
const keyframes = B.kf([[0, 'stand'], [0.6, 'stand'], [0.8, 'lift'], [1.05, 'reach'], [1.25, 'touch'], [1.4, 'top'], [1.75, 'd33'], [2.1, 'd66'], [2.4, 'bottom'],
  ...B.run(['w33', 'w66', 'w100'], 2.4, 3.2), [3.35, 'squeeze'], [3.5, 'w100'], ...B.run(['w66', 'w33', 'bottom'], 3.5, 4.2), [4.6, 'r50'], [5.0, 'top'],
  [5.25, 'unload'], [5.55, 'swingIn'], [5.9, 'preLand'], [6.1, 'stand'], [6.7, 'stand']]);
const base = { pose: poses.stand, contacts: F.contacts };
const Ws = L.fk(poses.stand, F.contacts), Wr = L.fk(poses.w100, F.contacts);
const lean = (W) => Math.round(V.angle(V.sub(W.neck_c7.p, W.pelvis.p), [0, 1, 0]));
B.finish(meta, base, poses, keyframes, {
  props: [BL.heldProp('r'), BL.heldProp('l')], planted: ['leg_r'], measure: 'kneeFlexion', measurePad: 3, info: { rowErr: sol.maxErr, legs: F.report({ ...meta, contacts: F.contacts, poses, keyframes, timeline: meta.timeline }) },
  kin: (set) => {
    set('Step length', 'setup', 'Feet together (hip width)'); set('Step length', 'peak', `${-BACK} cm back between ankle centres`);
    set('Front knee', 'setup', `≈${Math.round(F.kneeOf(Ws, 'r'))}° standing`); set('Front knee', 'peak', `≈${Math.round(F.kneeOf(Wb, 'r'))}°`);
    set('Trunk lean', 'setup', `≈${lean(Ws)}° from vertical`); set('Trunk lean', 'peak', `≈${lean(Wb)}° from vertical at the bottom`);
    set('Row', 'setup', `arms hanging, elbows ≈${Math.round(S2.elbowAng(Wb))}°`); set('Row', 'peak', `elbows ≈${Math.round(S2.elbowAng(Wr))}°, wrists beside the hips`);
  },
});
