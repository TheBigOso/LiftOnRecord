// Tip Toe Glute Bridge: supine
// glute bridge with the heels lifted, on the balls of both feet (feet planted with leg contacts at a world foot
// orientation pitched 26 degrees toes-down, ankle height set so the forefoot rests on the mat). Press through the balls
// of the feet and lift the hips until knees, hips and shoulders line up, squeeze, lower; the heels stay up throughout,
// which shifts work toward the quadriceps and calves. Hands planted beside the hips. Bridge solve: b6-14 makeBridge with
// footRot / ankleY.
const B = require('./families/b8-57');
const { L, Q, H, X, r1, deg, clone } = B;
const G = require('./families/gear-g3attach');

const meta = B.bm({
  id: 'tip-toe-glute-bridge', name: 'Tip Toe Glute Bridge', url: '',
  aliases: ['Glute bridge on the toes', 'Heels-up glute bridge', 'Tiptoe hip bridge'],
  mechanics: 'Isolation (hip extension) with isometric ankle plantarflexion', secondary: ['Thighs (quadriceps)', 'Calves', 'Core'],
  muscles: { target: ['glute_max*'], synergist: ['quads*', 'hamstrings*', 'calves*'], stabilizer: ['core', 'glute_med*', 'spinal_extensors*'] },
  notes: { 'glute_max*': 'Extend the hips (Lehecka 2017; Neto 2020).', 'quads*': 'Work more with the heels up and the load over the forefoot (clinical opinion).', 'hamstrings*': 'Assist hip extension (Lehecka 2017).', 'calves*': 'Hold the heels up (clinical opinion).', core: 'Keeps the ribs down and the pelvis steady (clinical opinion).', 'glute_med*': 'Keep the knees in line over the feet (Distefano 2009).', 'spinal_extensors*': 'Hold the bridge (clinical opinion).' },
  breathing: ['Exhale as the hips lift, inhale as they lower.', 'About 1.2 s up, 0.5 s squeeze, 1.8 s down'],
  rx: ['2-3', '12-15', '1-0.5-2 (up, squeeze, down)', '2-3 times a week', 'Longer squeeze at the top, then single-leg tiptoe bridges'],
  phases: [['setup', 'Lie back, heels up', 0, 0.8, 'natural', 0.2, 'Lie on your back, knees bent, rise onto the balls of the feet, hands by the hips.'],
    ['up', 'Bridge up', 0.8, 2.0, 'exhale', 1, 'Press through the balls of the feet and lift the hips until knees, hips and shoulders line up.'],
    ['hold', 'Squeeze', 2.0, 2.5, 'hold', 1, 'Squeeze the glutes; heels stay high.'],
    ['down', 'Lower', 2.5, 4.3, 'inhale', 0.25, 'Breathe in and lower slowly, heels still up.'],
    ['reset', 'Reset', 4.3, 5.0, 'natural', 0.2, 'Touch down lightly and repeat.']],
  mistakes: [['Heels dropping as the hips rise', 'Keep pressing up onto the balls of the feet.'], ['Arching the low back', 'Ribs down; stop when knees, hips and shoulders line up.'], ['Knees falling in', 'Keep the knees over the toes.']],
  kin: [['Hip extension', 'Lift until knee, hip and shoulder line up (Lehecka 2017)', ['lehecka2017']], ['Knee flexion', 'About 90 degrees at the top (clinical opinion)'], ['Heel height', 'Heels lifted, on the balls of the feet throughout (clinical opinion)'], ['Tempo', 'Controlled (clinical opinion)']],
  sources: ['lehecka2017', 'neto2020', 'distefano2009'],
  safety: { cautions: ['Calf or foot cramp: lower the heels and rest.'], modify: ['Neck discomfort: a thin pad under the head.'], regressions: ['Glute bridge.'], progressions: ['Single-leg tiptoe bridge.'] },
  planted: ['leg_r', 'leg_l', 'arm_r', 'arm_l'],
});

const PF = 26;
const rot = { r: Q.mul(Q.axis([0, 0, 1], -PF), L.footRot(0)) }; rot.l = Q.mirrorZ(rot.r);
// ankle height for that foot orientation: forefoot 0.1 cm above the mat
const AY = (() => { const lie = H.lieBase(), c = H.legC('r', { rot: rot.r }), p = clone(lie); p.ik = { leg_r: { target: [40, 30, 10], weight: 1 } }; return r1(30 - H.bottomOf(L.fk(p, [c]), 'foot_r') + 0.1); })();
const Bq = X.makeBridge({ kneeTop: 100, footRot: (s) => rot[s], ankleY: () => AY, poles: { r: [0.15, 1, 0.06], l: [0.15, 1, -0.06] } });
const { poses, keyframes } = G.rep((f) => Bq.poseAt(f));
const Wl = L.fk(poses.rest, Bq.contacts), Wt = L.fk(poses.top, Bq.contacts);
const heel = (W) => r1(W.ankle_r.p[1]);
B.run(meta, Bq.contacts, poses, keyframes, {
  kin: {
    'Hip extension': [`Hip ≈${Math.round(poses.rest.ch.hip_r.flex)}° flexed, lying`, `Hip ≈${Math.round(poses.top.ch.hip_r.flex)}°, line ${Math.round(Bq.lineAt(Wt))}°, hip joint ${r1(Wt.hip_r.p[1])} cm up`],
    'Knee flexion': [deg(H.kneeOf(Wl, 'r')), deg(H.kneeOf(Wt, 'r'))],
    'Heel height': [`Foot pitched ${PF}° toes-down, ankle joint ${heel(Wl)} cm up (flat foot ${L.ANKLE_H} cm)`, 'Unchanged (feet planted on the balls)'],
    'Tempo': ['Lying 0.8 s', '1.2 s up, 0.5 s squeeze, 1.8 s down'],
  },
});
console.log('  ankle height', AY, 'dorsi', poses.rest.ch.ankle_r.dorsi, poses.top.ch.ankle_r.dorsi);
