// Decline Diamond Push-up: feet on
// a 45 cm bench on the balls of the feet, hands together on the floor under the sternum with the thumbs and index fingers
// touching in a diamond (fingers turned in about 40 degrees), body in one straight line sloping down toward the head;
// lower as one piece with the elbows travelling back close to the ribs until the chest is just above the hands, then press
// up. Bilateral. Palms planted (arm contacts, palms turned in), feet planted on the bench top (leg contacts). Built from
// author-decline-push-up.js (b4-floorpush makePushG with the feet raised) with the hands of author-diamond-push-up.js.
const L = require('./lib');
const B = require('./families/b4-floorpush');
const X = require('./families/b6-14');
const H = require('./families/b8-59');

const m = H.meta({
  id: 'decline-diamond-push-up', name: 'Decline Diamond Push-up', url: '',
  aliases: ['Feet-elevated diamond push-up', 'Decline triangle push-up', 'Feet-on-bench close-hand push-up'],
  bodyPart: 'Chest', secondary: ['Triceps', 'Front of the shoulders', 'Core'], equipment: ['Body weight', 'Flat bench'], difficulty: 'Advanced',
  mechanics: 'Compound (shoulder and elbow)', plane: 'Sagittal', laterality: 'Bilateral', side: 'bilateral',
  muscles: { target: ['triceps*', 'pec*', 'ant_deltoid*'], synergist: ['serratus*'], stabilizer: ['core', 'obliques*', 'rhomboids_midtrap*', 'infraspinatus*', 'glute_max*', 'quads*', 'spinal_extensors*'] },
  notes: { triceps: 'Diamond hands give the highest triceps activation of the common push-up hand positions (Intziegianni 2026; ACE triangle push-up).', pec: 'Main pusher; raising the feet adds load on the hands (Wurm et al., Ebben lab).', ant_deltoid: 'Works harder as the feet go up and the press turns more overhead (clinical opinion).', core: 'Bracing keeps the hips from sagging: the body moves as one plank.' },
  breathing: ['Inhale as you lower, exhale as you press up.', 'About 1.8 s down, short pause, about 1.1 s up'],
  rx: ['3', '5-12 (stop 1-2 reps before form breaks)', '2-0-1-0', '2 times a week', 'More reps, then a slower lowering or a weighted vest'],
  phases: [['setup', 'Feet on the bench, arms straight', 0, 0.8, 'natural', 0.3, 'Feet on the bench on the balls of the feet, hands together under the chest in a diamond, body in one straight line.'],
    ['lower', 'Lower', 0.8, 2.6, 'inhale', 0.7, 'Breathe in and bend the elbows back along the ribs, lowering the chest toward the hands as one piece.'],
    ['bottom', 'Chest near the hands', 2.6, 2.9, 'hold', 0.75, 'Chest just above the hands, hips in line, neck long.'],
    ['press', 'Press up', 2.9, 4.0, 'exhale', 1, 'Breathe out and push the floor away until the arms are straight.'],
    ['reset', 'Reset at the top', 4.0, 5.0, 'natural', 0.3, 'Keep bracing at the top; do not let the hips sag.']],
  mistakes: [['Hips sagging', 'Brace the abs and squeeze the glutes: the raised feet make sagging more likely.'], ['Elbows flaring straight out', 'Keep the elbows travelling back close to the ribs.'],
    ['Hands too far forward', 'Hands under the lower chest, not under the face.'], ['Feet slipping off the bench', 'Use a stable bench, toes tucked on its top.']],
  kin: [['Hand width', 'Thumbs and index fingers touching under the sternum (Intziegianni 2026; ACE)', ['intziegianni2026', 'ace2011']], ['Elbow flexion', 'Arms straight but not locked at the top; about 90 degrees or more at the bottom (clinical opinion)', []],
    ['Elbow tuck (upper arm from the trunk)', 'Elbows close to the ribs (clinical opinion)', []], ['Body line', 'Head, trunk, hips and ankles in one straight line, sloping down to the head (clinical opinion)', []],
    ['Load on the hands', 'Higher with the feet raised: 70% (feet on 30.5 cm) and 74% (61 cm) of body mass versus 64% on the floor (Wurm et al.)', ['wurm2010']], ['Tempo', 'Controlled, about 2 s down and 1 s up (clinical opinion)', []]],
  sources: ['intziegianni2026', 'ace2011', 'wurm2010'],
  safety: { cautions: ['Wrist pain: the turned-in hands load the wrists; widen the hands slightly or stop.', 'Shoulder or elbow pain: go back to the floor diamond push-up.', 'Use a bench or box that cannot slide or tip.'], modify: ['Lower box (30 cm).'], regressions: ['Diamond push-up on the floor.', 'Decline push-up with normal hands.'], progressions: ['Weighted vest.', 'Higher box.'] },
  camera: 'threeQuarter', cameraOver: { threeQuarter: { yaw: 38, pitch: 14, label: '3/4' } },
  guides: [{ id: 'elbowAngle', kind: 'jointAngle', joint: 'elbow_r', normBand: [90, 140], label: 'Elbows bend to 90 or more' }],
  planted: ['arm_r', 'arm_l', 'leg_r', 'leg_l'], measure: 'trunkFlexion',
});

const BENCH_H = 45, BENCH_W = 30, BENCH_L = 110;
const HAND_X = 46, HAND_Z = 12.5, YAW = 40, BOT_CHEST = 12, FOOT_TILT = -35;
const F = B.makePushG({ handY: 0, handZ: HAND_Z, footY: BENCH_H, ankleZ: 8, footTilt: FOOT_TILT, flarePole: [-1, 0.3, 0.8] });
F.contacts[0].handRot = X.handYaw('r', YAW); F.contacts[1].handRot = X.handYaw('l', YAW);
const W0 = L.fk(F.topKey(HAND_X, { topElbow: 8 }).pose, F.contacts);
const EDGE = +(Math.min(W0.toe_r.p[0], W0.toe_l.p[0]) - 1.5).toFixed(1);
const mat = { id: 'mat', kind: 'mat', center: [-10, 0, 0], size: [183, 0.6, 61] };
const bench = { id: 'bench', kind: 'bench', center: [EDGE + BENCH_W / 2, 0, 0], size: [BENCH_W, BENCH_H, BENCH_L] };
const T = X.T5(m);
const { poses, keyframes } = F.rep(HAND_X, { topElbow: 8, botChest: BOT_CHEST, T });
const ex = H.assemble(m, { contacts: F.contacts, poses, keyframes, props: [mat, bench] });
const sw = F.sweep(ex, [{ prop: bench, skip: /^foot_/ }]), top = F.stats(poses.top), bot = F.stats(poses.bottom);
const tl = L.R.buildTimeline(ex); let tipZ = 1e9;
for (let i = 0; i <= 100; i++) { const W = L.R.evalPose(L.rig, tl.pose((i / 100) * tl.duration), ex.contacts); tipZ = Math.min(tipZ, W.handtip_r.p[2]); }
const d = (v) => `≈${Math.round(v)}°`;
H.kin(ex, {
  'Hand width': [`Wrists ${2 * HAND_Z} cm apart, fingers turned in ${YAW}° so the thumbs and index fingers meet (shoulder joints ${Math.round(top.shW)} cm apart)`, 'Unchanged (hands planted)'],
  'Elbow flexion': [`${d(top.elbow)} (arms straight, not locked)`, `${d(bot.elbow)} at the bottom (chest ${BOT_CHEST} cm above the floor)`],
  'Elbow tuck': [d(top.flare), `${d(bot.flare)} at the bottom`],
  'Body line': [`Trunk ${d(top.bodyAng)} from horizontal at the top (feet on a ${BENCH_H} cm bench)`, `${d(Math.abs(bot.bodyAng))} head-down at the bottom; trunk-to-leg bend ${bot.bend.toFixed(1)}°`],
  'Load on the hands': [`Feet ${BENCH_H} cm up: roughly 72% of body mass by interpolation of the measured values (estimate)`, '–'],
  Tempo: [`Top ${T.hold} s`, `${T.down.toFixed(1)} s down, ${T.pause.toFixed(1)} s pause, ${T.up.toFixed(1)} s up, ${(T.D - T.hold - T.down - T.pause - T.up).toFixed(1)} s at the top`],
});
H.finish(ex, m, { pad: 3, extra: { sw, tipZ: +tipZ.toFixed(2), edge: EDGE }, fails: [sw.arm > 0.05 || sw.leg > 0.05 ? 'slide' : null, sw.prop < -0.5 ? 'into the bench' : null, tipZ < -0.6 ? 'hands overlap' : null].filter(Boolean) });
