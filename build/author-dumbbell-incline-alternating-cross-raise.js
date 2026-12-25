// Dumbbell Incline Alternating Cross Raise.
// Lying back on an adjustable bench with the back pad at 40 degrees, upper back and head on the pad, feet
// planted. Both arms hang straight down beside the bench, palms in, elbows soft. The right arm rises forward and up in
// one arc that finishes across the body, the dumbbell over the left shoulder, then lowers back beside the bench; then the
// left arm crosses to over the right shoulder. Bench base and arc from the incline front raise
// (author-incline-dumbbell-front-raise.js, b3-chest benchBase); the arc's sideways tilt runs from out to across.
// Bilateral, alternating.
const L = require('./lib');
const { V, r1, clone } = L;
const B = require('./families/b8-43');
const C = require('./families/b3-chest');
const { F, S } = B;

const meta = B.meta({
  id: 'dumbbell-incline-alternating-cross-raise', name: 'Dumbbell Incline Alternating Cross Raise', url: '',
  aliases: ['Incline alternating cross-body raise', 'Incline bench cross front raise'],
  bodyPart: 'Chest (upper pectoralis)', secondary: ['Shoulders (front deltoid)', 'Core'], equipment: ['Dumbbell', 'Adjustable bench'],
  difficulty: 'Beginner', mechanics: 'Isolation (shoulder flexion with horizontal adduction)', plane: 'Multiplanar', laterality: 'Bilateral (alternating)', side: 'bilateral',
  muscles: { target: ['pec*', 'ant_deltoid*'], synergist: ['serratus*', 'biceps*'], stabilizer: ['infraspinatus*', 'obliques*', 'core'] },
  notes: { 'pec*': 'The clavicular head flexes the arm and pulls it across the body (clinical opinion from anatomy; incline work favours the upper fibres, Rodriguez-Ridao 2020).', 'ant_deltoid*': 'Main shoulder flexor through the arc (Coratella 2020 frontal raise).',
    'serratus*': 'Protracts the shoulder blade as the arm crosses.', 'biceps*': 'Holds the soft elbow bend.', 'infraspinatus*': 'Rotator cuff: centres the humeral head.', 'obliques*': 'Resist the trunk turning toward the working arm.', core: 'Keeps the back on the pad.' },
  breathing: ['Breathe out as each arm rises across, breathe in as it lowers.', 'About 1.8 s up, short pause, about 2 s down per arm'],
  rx: ['3', '8-12 per arm', 'Controlled, about 2 s up and 2 s down', '1-2 times a week', 'Add reps, then weight'],
  phases: [['setup', 'Arms hanging', 0, 0.6, 'inhale', 0.15, 'Lie back on the 40-degree bench, feet flat. Arms hang straight down beside the bench, palms in.'],
    ['raiseR', 'Right arm up and across', 0.6, 2.4, 'exhale', 1, 'Raise the right dumbbell forward and up in an arc until it is over the left shoulder.'],
    ['holdR', 'Hold', 2.4, 2.7, 'hold', 0.85, 'Squeeze the upper chest; back and head stay on the pad.'],
    ['lowerR', 'Lower', 2.7, 4.7, 'inhale', 0.45, 'Lower along the same arc back beside the bench.'],
    ['raiseL', 'Left arm up and across', 4.7, 6.5, 'exhale', 1, 'Now the left dumbbell up and across to over the right shoulder.'],
    ['holdL', 'Hold', 6.5, 6.8, 'hold', 0.85, 'Squeeze; trunk square on the pad.'],
    ['lowerL', 'Lower', 6.8, 8.8, 'inhale', 0.45, 'Lower beside the bench.'],
    ['reset', 'Reset', 8.8, 9.4, 'hold', 0.15, 'Brief pause and repeat.']],
  mistakes: [['Lifting the shoulder off the pad', 'Keep both shoulder blades on the pad as the arm crosses.'], ['Bending the elbow into a press', 'Keep the same soft elbow bend.'], ['Swinging the dumbbell', 'Lift and lower slowly.']],
  kin: [['Back pad angle', 'About 30-45 degrees (Rodriguez-Ridao 2020 compared bench inclinations)', ['rodriguez2020']], ['Shoulder flexion', 'From hanging beside the bench to up over the opposite shoulder (clinical opinion)'], ['Elbow flexion', 'Soft and fixed (clinical opinion)']],
  sources: ['rodriguez2020', 'coratella2020'],
  safety: { cautions: ['Pain in the front of the shoulder as the arm crosses is a reason to stop at straight up.'], modify: ['Finish straight over the same shoulder (incline front raise).'], regressions: ['Incline front raise.', 'Standing alternating cross raise.'], progressions: ['Both arms crossing together.', 'Slower lowering.'] },
  camera: 'threeQuarter', planted: ['leg_r', 'leg_l'],
  guides: [{ id: 'dbPath', kind: 'path', joint: 'wrist_r', from: 0.6, to: 2.4, label: 'Up and across' }],
});
const ANGLE = 40;
const { B: bench, base, contacts } = C.benchBase(ANGLE);
const D2R = Math.PI / 180, FLEX = 12;
function armAt(th, out, guess, sc) {
  const p = clone(base); p.ch.sc_r = sc;
  const S0 = L.fk(p).shoulder_r.p, t = th * D2R, o = Math.tan(out * D2R);
  const d = V.norm([Math.cos(t), Math.sin(t), o]), tan = V.norm(V.sub([-Math.sin(t), Math.cos(t), 0], V.scale(d, V.dot([-Math.sin(t), Math.cos(t), 0], d))));
  const E = V.add(S0, V.scale(d, L.UA)), fd = V.add(V.scale(d, Math.cos(FLEX * D2R)), V.scale(tan, Math.sin(FLEX * D2R)));
  return F.solveArm(p, { wrist: V.add(E, V.scale(fd, L.FA)), elbow: E, wElbow: 1.5, palm: [0, 0, -1], wPalm: 4, guess });
}
const keysF = [['bottom', 0], ['r17', 1 / 6], ['r33', 2 / 6], ['r50', 3 / 6], ['r67', 4 / 6], ['r83', 5 / 6], ['top', 1]];
const OUT0 = 20, OUT1 = -24, TH1 = 82;
const P = {};
let g = { plane: -60, elev: 58, axial: 110, flex: FLEX, pron: 55 };
for (const [name, f] of keysF) {
  const k = f * f * (3 - 2 * f) * 0.3 + f * 0.7, th = -90 + (90 + TH1) * k, out = OUT0 + (OUT1 - OUT0) * B.ss(Math.max(0, (f - 0.4) / 0.6));
  const q = armAt(th, out, g, { protract: r1(-6 + 16 * f), elevate: r1(-2 + 6 * f * f) });
  delete q.__err; g = F.armGuess(q); P[name] = q;
}
const bp = { pose: base, contacts };
const poses = { both: B.bi(base, P.bottom) };
const R = ['r17', 'r33', 'r50', 'r67', 'r83', 'top'];
for (const k of R) { poses[`R_${k}`] = B.alt(base, P[k], P.bottom); poses[`L_${k}`] = B.alt(base, P.bottom, P[k]); }
const T = B.phaseT(meta);
const rep1 = (sd, a, h, l) => [...B.run(R.map((k) => `${sd}_${k}`), T[a].start, T[a].end), [T[h].end, `${sd}_top`], ...B.run(R.slice(0, -1).reverse().map((k) => `${sd}_${k}`).concat(['both']), T[l].start, T[l].end)];
const keyframes = B.kf([[0, 'both'], [0.6, 'both'], ...rep1('R', 'raiseR', 'holdR', 'lowerR'), ...rep1('L', 'raiseL', 'holdL', 'lowerL'), [9.4, 'both']]);
const W0 = L.fk(base, contacts), tf = V.angle(V.sub(W0.neck_c7.p, W0.pelvis.p), [0, 1, 0]);
const W = (n) => L.fk(poses[n], contacts);
const sw = { v: null };
B.finish(meta, bp, poses, keyframes, {
  props: [bench.prop, ...F.DUMBBELLS], pad: bench, box: { center: bench.prop.center, size: bench.prop.size }, measure: 'trunkFlexion', measurePad: 3, gate: { maxJump: 6 },
  probe: (ex) => { sw.v = C.sweep(ex, bench, { grips: [{ side: 'r', grip: 'handle' }, { side: 'l', grip: 'handle' }], n: 300 }); },
  get fails() { return [[sw.v.dbBench <= 0 && sw.v.bodyBench <= 2.5, `bench penetration ${JSON.stringify(sw.v)}`]]; },
  kin: (set) => {
    const Wt = W('R_top');
    set('Back pad angle', 'setup', `${ANGLE}° (trunk line ≈${Math.round(90 - tf)}° above horizontal)`); set('Back pad angle', 'peak', 'unchanged');
    set('Shoulder flexion', 'setup', 'arms hanging beside the bench'); set('Shoulder flexion', 'peak', `working hand ${r1(-Wt.wrist_r.p[2])} cm past the midline, ${r1(Wt.wrist_r.p[1] - Wt.shoulder_r.p[1])} cm above the shoulder`);
    set('Elbow flexion', 'setup', `≈${Math.round(S.elbowAng(W('both')))}°`); set('Elbow flexion', 'peak', `≈${Math.round(S.elbowAng(Wt))}°`);
  },
});
