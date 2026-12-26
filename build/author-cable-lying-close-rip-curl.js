// Cable Lying Close Grip Curl:
// lying face up on a mat, legs long, feet toward a low pulley (pulley about 35 cm high so the cable runs
// above the legs). Both hands hold a straight cable bar with a close underhand grip (hands about 16 cm apart). The upper
// arms rest on the floor at the sides and stay still while the elbows bend, bringing the bar from just above the thighs
// up over the chest, then lowering under control. Lying down takes any swing out of the curl. Bilateral (right arm solved
// about a fixed elbow, left mirrored). Family build/families/b8-33.js (curlKeys); supine body from core-a.js lie.
const P = require('./families/b8-33');
const { K, L, V, r1, clone } = P;
const CA = require('./families/core-a');

const ID = 'cable-lying-close-rip-curl';
const meta = P.meta({
  id: ID, name: 'Cable Lying Close Grip Curl', url: '',
  aliases: ['Cable Lying Close ?rip Curl (catalogue title)', 'Supine close-grip cable curl', 'Lying cable bar curl, narrow grip'],
  bodyPart: 'Upper arms (biceps)', secondary: ['Forearms'], equipment: ['Cable machine (low pulley)', 'Straight cable bar', 'Mat'],
  mechanics: 'Isolation (elbow)', plane: 'Sagittal',
  muscles: { target: ['biceps*'], synergist: ['forearm_flexors*', 'forearm_extensors*'], stabilizer: ['ant_deltoid*', 'core'] },
  notes: { biceps: 'Prime mover with the brachialis (drawn with the biceps): bends the elbows.', forearm_flexors: 'Grip the bar and help bend the elbows.', forearm_extensors: 'Brachioradialis (drawn with the forearm extensors) helps.', ant_deltoid: 'Holds the upper arms on the floor against the pull of the cable.', core: 'Little demand: the floor holds the trunk.' },
  phases: [
    ['setup', 'Bar above the thighs', 0.5, 'Lie on your back on a mat, legs long, feet toward a low pulley. Hold the bar underhand, hands about 16 cm apart, upper arms on the floor at your sides, bar just above the thighs.'],
    ['curl', 'Curl up', 1.5, 'Breathe out and bend the elbows, bringing the bar up over the chest; upper arms stay on the floor.'],
    ['top', 'Bar over the chest', 0.4, 'Squeeze the biceps with the bar over the chest.'],
    ['lower', 'Lower', 2.0, 'Breathe in and lower the bar back toward the thighs under control.'],
    ['reset', 'Bar above the thighs', 0.5, 'Short pause with the bar just above the thighs, then curl again.'],
  ],
  mistakes: [['Lifting the elbows off the floor', 'Keep the upper arms down; only the forearms move.'], ['Letting the bar rest on the thighs', 'Stop just above the thighs to keep the cable taut.'], ['Wrists curling', 'Keep the wrists straight.'], ['Dropping the bar', 'Lower in about 2 s.']],
  kin: [['Elbow flexion', 'From about 25-30 degrees (bar above the thighs) to about 130-140 degrees (clinical opinion)'], ['Grip', 'Close underhand (supinated), hands about 16 cm apart (Oliveira 2009; Coratella 2023)', ['oliveira2009', 'coratella2023']], ['Upper arm', 'On the floor at the sides, held (clinical opinion)'], ['Cable', 'Low pulley past the feet, about 35 cm high so the cable clears the legs (clinical opinion)'], ['Tempo', 'Controlled, slower down (clinical opinion)']],
  sources: ['oliveira2009', 'coratella2023'],
  safety: { cautions: ['Hand the bar back toward the pulley at the end of the set rather than letting it fly.'], modify: ['Knees bent, feet flat, if the low back is uncomfortable.'], regressions: ['Lighter stack.', 'Seated cable curl.'], progressions: ['Pause at the top.', 'Slower lowering (3 s).'] },
  measure: ['trunkFlexion', 80, 100], planted: [], cameraOver: { threeQuarter: { yaw: 60, pitch: 30, label: '3/4' } },
});

const pose = CA.lie({ kneeFlex: 0 }).pose; delete pose.ik;
pose.ch.sc_r = { protract: 2, elevate: 0 }; pose.ch.sc_l = clone(pose.ch.sc_r);
const contacts = [], base = pose;
const W0 = L.fk(base), S = W0.shoulder_r.p;
const E = [r1(S[0] + 23.2), r1(Math.max(5.5, S[1] - 5)), r1(S[2] + 3)], GZ = 8;
const flexes = [28, 44, 62, 82, 100, 116, 128, 136];
const { keys, err } = P.curlKeys({ base, contacts, E, u0: [1, 0, 0], u1: [0, 1, 0], flexes, gz: GZ, mirror: true,
  palm: (th, c) => [-c[1], c[0], 0], guess: { plane: 10, elev: 15, axial: 0, pron: 0, flex: 16 } });
const feetX = Math.max(W0.toe_r.p[0], W0.toe_l.p[0]);
const ANCHOR = [r1(feetX + 60), 35, 0], BAR = 40;
const ex = K.assemble(meta, contacts, keys, [{ id: 'mat', kind: 'mat', center: [r1(S[0] + 70), 0, 0], size: [200, 0.6, 75] }, K.tower(ANCHOR, [12, 0]), K.bar(ANCHOR, BAR)], { linear: true });
P.autoMeasure(ex, 3);
let elbowY = 1e9;
const rep = K.check(ID, ex, { minLine: 1, width: true, planted: [], items: [K.barClear(BAR)], probe: (W) => { elbowY = Math.min(elbowY, W.elbow_r.p[1]); } });
if (elbowY < 3) { console.error(`FAIL ${ID}: elbow through the mat ${elbowY}`); process.exitCode = 1; }
const Wb = L.fk(keys[0]), Wt = L.fk(keys[keys.length - 1]);
P.finish(ID, meta.exercise.name, ex, rep, {
  'Elbow flexion': [K.deg(K.elbowAng(Wb)), K.deg(K.elbowAng(Wt))], Grip: [`Close underhand, hands ${r1(P.EQ.barAt(Wb).width)} cm apart`, `Width unchanged (${rep.width.join('-')} cm)`],
  'Upper arm': [`On the floor at the sides (elbow ${r1(elbowY)} cm up)`, `Elbow moved ${r1(V.len(V.sub(Wt.elbow_r.p, Wb.elbow_r.p)))} cm`], Cable: [`Low pulley ${ANCHOR[1]} cm high, ${r1(ANCHOR[0] - feetX)} cm past the feet`, `Clear of the body by at least ${rep.lines.bar.d} cm`], Tempo: K.tempoText(meta),
}, Object.fromEntries(Object.entries(err).map(([k, e]) => [k, [e.grip, e.elbow]])));
