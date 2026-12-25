// Cable Lying Close Grip Curl: lying face up on a
// mat, legs long, the feet toward a cable tower, both hands on a straight cable bar with a close underhand grip (about 22
// cm between the hands) on the cable from a pulley a little above the feet, so the cable runs above the legs. The upper
// arms lie still beside the trunk, elbows just off the mat (the elbow targets are fixed), and only the elbows bend: from
// the arms nearly straight with the bar just over the thighs, the bar curls up in an arc to above the chest, squeeze,
// then lowers under control. Bilateral (right arm solved, left mirrored). Built with build/families/b7-05.js supineBar
// (core-a lie base), after author-cable-lying-upright-row-sz-bar.js.
const L = require('./lib');
const { V, r1 } = L;
const H = require('./families/hips');
const C = require('./families/eq-cable');
const M = require('./families/b7-05');

const ID = 'cable-lying-close-grip-curl';
const meta = M.meta({
  id: ID, name: 'Cable Lying Close Grip Curl', url: '',
  aliases: ['Supine close-grip cable curl', 'Lying cable bar curl (close grip)', 'Floor cable curl, narrow grip'], bodyPart: 'Upper arms (biceps)', secondary: ['Forearm flexors (brachialis, brachioradialis)'], equipment: ['Cable machine (low pulley)', 'Straight bar', 'Mat'],
  mechanics: 'Isolation (elbow flexion)', plane: 'Sagittal', side: 'bilateral', cam: 'side',
  muscles: { target: ['biceps_r', 'biceps_l'], synergist: ['forearm_flexors_r', 'forearm_flexors_l'], stabilizer: ['ant_deltoid_r', 'ant_deltoid_l', 'core'], lengthened: ['biceps_r', 'biceps_l'] },
  notes: { biceps_r: 'Prime mover of elbow flexion; lying down removes trunk swing (clinical opinion).', biceps_l: 'Prime mover of elbow flexion (clinical opinion).', forearm_flexors_r: 'Brachialis and brachioradialis help flex the elbow and grip the bar (clinical opinion).', forearm_flexors_l: 'Help flex the elbow and grip the bar (clinical opinion).', ant_deltoid_r: 'Keeps the upper arm still beside the trunk (clinical opinion).', ant_deltoid_l: 'Keeps the upper arm still beside the trunk (clinical opinion).', core: 'Keeps the body flat on the mat (clinical opinion).' },
  breathing: { pattern: 'Exhale as the bar curls up, inhale as it lowers.', cadence: 'About 1.4 s up, 0.5 s squeeze, 1.9 s down' },
  rx: { reps: '10-15', tempo: '1.5-0.5-2-0.5', progression: 'Add a plate on the stack once 15 strict reps are easy' },
  phases: M.phases5(['setup', 'curl', 'squeeze', 'lower', 'reset'], ['Arms long', 'Curl up', 'Squeeze', 'Lower slowly', 'Bottom'],
    ['Lie on your back, feet toward the tower; hold the bar underhand with the hands close, arms long, bar just over the thighs.', 'Breathe out and curl the bar up toward the chest, upper arms still beside the body.', 'Squeeze the biceps with the bar over the chest.', 'Breathe in and lower the bar slowly back over the thighs.', 'Keep the bar just off the thighs; repeat.']),
  mistakes: [['Lifting the elbows off the floor line', 'Keep the upper arms still beside the trunk.'], ['Bending the wrists', 'Keep the wrists straight and firm.'], ['Cutting the lowering short', 'Lower until the arms are nearly straight.'], ['Arching the back', 'Keep the trunk flat on the mat.']],
  kin: [['Elbow flexion', 'From nearly straight to about 130-140 degrees (clinical opinion)', []], ['Upper arm', 'Still beside the trunk, just off the mat (clinical opinion)', []], ['Grip', 'Close underhand grip, about 20-25 cm (clinical opinion)', []], ['Cable', 'Low pulley past the feet (standard setup)', []], ['Tempo', 'Controlled, slower lowering (clinical opinion)', []]],
  safety: { cautions: ['Use a load you can control without the elbows lifting.'], modify: ['Wrist discomfort: an EZ bar or a rope.'], regressions: ['Band lying curl.'], progressions: ['Heavier stack.', 'Pause at the top.'] },
  act: { biceps_r: [0.1, 0.78], biceps_l: [0.1, 0.78], forearm_flexors_r: [0.15, 0.4], forearm_flexors_l: [0.15, 0.4], ant_deltoid_r: [0.05, 0.12], ant_deltoid_l: [0.05, 0.12], core: [0.06, 0.1] },
  guides: [{ id: 'handPath', kind: 'path', joint: 'wrist_r', from: 0.6, to: 2.0, label: 'Bar curls up' }],
  checks: { stillJoints: ['pelvis', 'elbow_r', 'elbow_l'] },
});

const ENV = (k, v) => +(process.env[k] ?? v);
const Z = ENV('Z', 11), TH0 = ENV('TH0', 20), TH1 = ENV('TH1', 132), D2R = Math.PI / 180, RF = L.FA + 7.2;
const EDIR = V.norm([0.98, ENV('EY', 0), ENV('EZ', 0.18)]);
const elbowAt = (k, W) => V.add(W.shoulder_r.p, V.scale(EDIR, L.UA));
const gripAt = (k, W) => { const E = elbowAt(k, W), rr = Math.sqrt(RF * RF - (E[2] - Z) ** 2), a = (TH0 + (TH1 - TH0) * k) * D2R; return [E[0] + rr * Math.cos(a), E[1] + rr * Math.sin(a), Z]; };
const palmAt = (k) => { const a = (TH0 + (TH1 - TH0) * k) * D2R; return [-Math.sin(a), Math.cos(a), 0]; };
const r = M.supineBar({ meta, id: ID, gripAt, palmAt, elbowAt, wElbowAt: () => 8, guess: { plane: 80, elev: 12, axial: 0, pron: 0, flex: 10 }, pulleyY: ENV('PY', 40), barLen: 44, half: 22, N: 12 });
const { ex, poses, contacts } = r;
if (r.elbowFloor < 4) M.fail(ID, `elbow on / through the mat (${r.elbowFloor.toFixed(1)})`);
const Ws = L.fk(poses.start, contacts), We = L.fk(poses.end, contacts), set = H.setKin(ex), d = M.deg;
let drift = 0; { const tl = L.R.buildTimeline(ex); for (let i = 0; i <= 100; i++) { const W = L.R.evalPose(L.rig, tl.pose(tl.duration * i / 100), contacts); drift = Math.max(drift, V.len(V.sub(W.elbow_r.p, Ws.elbow_r.p))); } }
if (drift > 0.04) M.fail(ID, `elbow moves ${drift.toFixed(3)} cm`);
set('Elbow flexion', 'setup', d(C.elbowAng(Ws))); set('Elbow flexion', 'peak', d(C.elbowAng(We)));
set('Upper arm', 'setup', 'Beside the trunk, elbows just off the mat'); set('Upper arm', 'peak', `Unchanged (elbow moves ${drift.toFixed(2)} cm)`);
set('Grip', 'setup', `Underhand, hands ${r.width[0]} cm apart`); set('Grip', 'peak', 'Unchanged');
set('Cable', 'setup', `Pulley ${r.A[1]} cm high past the feet`); set('Cable', 'peak', `Clears the body by at least ${r.rep.lineMin} cm; bar ${r.barClr.d} cm clear`);
set('Tempo', 'setup', 'Pause 0.6 s at the bottom'); set('Tempo', 'peak', '1.4 s up, 0.5 s squeeze, 1.9 s down');
console.log(`${ID}: wrote ${L.write(ex)}\n  err ${M.maxErr(r.err)} ${JSON.stringify(r.err.end)} ${JSON.stringify(r.rep.lines)} bar ${JSON.stringify(r.barClr)} width ${r.width} jump ${JSON.stringify(r.jump)} elbowY ${r.elbowFloor.toFixed(1)} drift ${drift.toFixed(3)} elbow ${C.elbowAng(Ws).toFixed(0)}-${C.elbowAng(We).toFixed(0)}`);
