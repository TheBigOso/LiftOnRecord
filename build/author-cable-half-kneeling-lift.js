// Cable Half Kneeling Lift: half kneeling side-on
// to a cable column, the knee nearer the column (right) down under the hip with the toes tucked, the left foot flat in
// front (planted leg contacts), trunk tall. A rope runs from a low pulley out to the right; both hands hold it close
// together, thumbs up. From the hands low beside the right hip, the rope is lifted diagonally across the body (pulled
// toward the chest, then pressed on) until the hands are up and in front of the left shoulder, while the trunk and pelvis
// stay square and still (the core resists the diagonal pull); then the hands return along the same line under control.
// Authored with the column on the right (the player mirrors for the other side). Both arms are solved together on the
// rope grip line (constant hand gap; solver below, after b6-06 twoHands) on the b4-shoulders3 halfKneel base.
const L = require('./lib');
const { V, r1, clone } = L;
const H = require('./families/hips');
const K = require('./families/b4-shoulders3');
const EQ = require('./families/equip');
const C = require('./families/eq-cable');
const B = require('./families/b5-cablepull');
const M = require('./families/b7-05');

const ID = 'cable-half-kneeling-lift';
const meta = M.meta({
  id: ID, name: 'Cable Half Kneeling Lift', url: '',
  aliases: ['Half-kneeling cable lift', 'Low-to-high cable lift (half kneeling)', 'Kneeling diagonal rope lift'], bodyPart: 'Chest and core (anti-rotation)', secondary: ['Shoulders', 'Triceps', 'Obliques'], equipment: ['Cable machine (low pulley)', 'Rope attachment', 'Mat'],
  difficulty: 'Intermediate', mechanics: 'Compound (diagonal pull and press with an anti-rotation trunk)', plane: 'Multiplanar', side: 'right', cam: 'front',
  muscles: { target: ['obliques_r', 'obliques_l', 'core'], synergist: ['ant_deltoid_l', 'ant_deltoid_r', 'pec_l', 'triceps_l', 'triceps_r', 'serratus_l', 'lat_deltoid_l'], stabilizer: ['glute_med_l', 'glute_max_r', 'spinal_extensors_r', 'spinal_extensors_l', 'forearm_flexors_r', 'forearm_flexors_l'], lengthened: [] },
  notes: { obliques_r: 'Resist the trunk turning and side-bending as the load crosses the body (Pezarat-Correia 2020; Oliva-Lozano 2020).', obliques_l: 'Resist the trunk turning and side-bending (Pezarat-Correia 2020).', core: 'Holds the trunk still over the narrow half-kneeling base (Oliva-Lozano 2020).', ant_deltoid_l: 'Raises the arms up and across (clinical opinion).', ant_deltoid_r: 'Raises the arms up and across (clinical opinion).', pec_l: 'Clavicular fibres help lift across the body (clinical opinion).', triceps_l: 'Press the rope up at the end (clinical opinion).', triceps_r: 'Press the rope up at the end (clinical opinion).', serratus_l: 'Upward rotation of the shoulder blade (clinical opinion).', lat_deltoid_l: 'Assists as the arm rises (clinical opinion).', glute_med_l: 'Steadies the pelvis over the front foot (clinical opinion).', glute_max_r: 'Keeps the down-side hip extended (clinical opinion).', spinal_extensors_r: 'Keep the trunk tall (clinical opinion).', spinal_extensors_l: 'Keep the trunk tall (clinical opinion).', forearm_flexors_r: 'Grip the rope (clinical opinion).', forearm_flexors_l: 'Grip the rope (clinical opinion).' },
  breathing: { pattern: 'Exhale as the rope lifts across, inhale as it returns.', cadence: 'About 1.4 s up, 0.5 s hold, 1.9 s down' },
  rx: { reps: '8-12 per side', tempo: '1-0.5-2-0', progression: 'Add a plate on the stack, or narrow the base' },
  phases: M.phases5(['setup', 'lift', 'hold', 'return', 'reset'], ['Hands low by the hip', 'Lift across', 'Hold high', 'Return with control', 'Reset'],
    ['Half kneel side-on to the column, right knee down nearer to it; rope in both hands, hands low beside the right hip, trunk tall.', 'Breathe out and lift the rope diagonally across the body to above the left shoulder, pulling then pressing; keep the hips and chest square.', 'Hold with the hands high; do not let the trunk turn or lean.', 'Breathe in and bring the rope back down the same line slowly.', 'Hands low by the hip; repeat, then switch sides.']),
  mistakes: [['Turning the trunk with the rope', 'Keep the chest and hips facing forward; the arms travel, the trunk resists.'], ['Leaning away from the column', 'Stay tall over the down knee.'], ['Arching the back at the top', 'Brace the abs and squeeze the back glute.'], ['Letting the cable pull the rope down fast', 'Return in about 2 s.']],
  kin: [['Hand path', 'From low beside the near hip to high in front of the far shoulder (clinical opinion)', []], ['Trunk', 'Tall and square in half kneeling; the trunk muscles resist rotation (Pezarat-Correia 2020; Oliva-Lozano 2020)', ['pezarat2020', 'oliva2020']], ['Stance', 'Half kneeling, the knee nearer the column down (clinical opinion)', []], ['Cable', 'Low pulley out to the side (standard setup)', []], ['Tempo', 'Controlled, slower return (clinical opinion)', []]],
  safety: { cautions: ['Kneel on a mat or pad.', 'Start light: the challenge is keeping the trunk still.'], modify: ['Knee discomfort: tall kneeling or standing split stance.'], regressions: ['Half-kneeling Pallof press.'], progressions: ['Heavier stack.', 'Narrower base (knee and foot in line).'] },
  act: { obliques_r: [0.12, 0.6], obliques_l: [0.12, 0.55], core: [0.15, 0.55], ant_deltoid_l: [0.08, 0.5], ant_deltoid_r: [0.08, 0.42], pec_l: [0.06, 0.32], triceps_l: [0.06, 0.38], triceps_r: [0.06, 0.32], serratus_l: [0.06, 0.32], lat_deltoid_l: [0.06, 0.3], glute_med_l: [0.15, 0.32], glute_max_r: [0.15, 0.3], spinal_extensors_r: [0.12, 0.26], spinal_extensors_l: [0.12, 0.26], forearm_flexors_r: [0.15, 0.28], forearm_flexors_l: [0.15, 0.28] },
  guides: [{ id: 'handPath', kind: 'path', joint: 'wrist_l', from: 0.6, to: 2.0, label: 'Hands lift across the body' }],
  checks: { plantedContacts: ['leg_r', 'leg_l'], stillJoints: ['pelvis'] },
});

// Both hands on one short bar / rope grip line: grip points GAP apart along `ax` about `c`, each hand's handle axis along
// the bar (it wraps the bar), forearm rotation kept inside its natural range, soft wrist and axial regularisation, joint
// limits. The free palm direction lets each arm take its natural branch (cf. b6-06 twoHands, which fixes the palms).
const RIG = L.rig;
const ARMP = (sd) => [`ch.shoulder_${sd}.plane`, `ch.shoulder_${sd}.elev`, `ch.shoulder_${sd}.axial`, `ch.elbow_${sd}.flex`, `ch.wrist_${sd}.pron`, `ch.wrist_${sd}.flex`, `ch.wrist_${sd}.dev`];
function bothOnBar(pose, c, ax, gap, guess) {
  const a = V.norm(ax), tgt = { r: V.add(c, V.scale(a, gap / 2)), l: V.sub(c, V.scale(a, gap / 2)) };
  const paths = [...ARMP('r'), ...ARMP('l')];
  const lim = (W, q) => paths.map((pth) => { const [, j, ch] = pth.split('.'), l = RIG.byId[j].limits && RIG.byId[j].limits[ch], v = L.getPath(q, pth); return l ? (Math.max(0, l[0] + 1 - v) + Math.max(0, v - l[1] + 1)) * 3 : 0; });
  const objs = [lim];
  for (const sd of ['r', 'l']) {
    objs.push((W) => V.sub(EQ.gripPoint(W, sd).p, tgt[sd]).map((v) => v * 4));
    objs.push((W) => [(1 - Math.abs(V.dot(EQ.gripPoint(W, sd).ax, a))) * 6]);
    objs.push((W, q) => { const v = q.ch[`wrist_${sd}`].pron; return [(Math.max(0, -10 - v) + Math.max(0, v - 170)) * 3]; });
    objs.push(L.obj.reg(`ch.wrist_${sd}.flex`, 0, 0.1), L.obj.reg(`ch.wrist_${sd}.dev`, 0, 0.1), L.obj.reg(`ch.shoulder_${sd}.axial`, guess ? guess.ch[`shoulder_${sd}`].axial : 0, 0.01), L.obj.reg(`ch.wrist_${sd}.pron`, guess ? guess.ch[`wrist_${sd}`].pron : 90, 0.01));
  }
  const seeds = guess ? [guess] : [[60, 40, 0, 40, 90], [40, 30, 20, 30, 120], [80, 50, -20, 50, 60]].map((sd) => { const q = clone(pose); for (const s2 of ['r', 'l']) { q.ch[`shoulder_${s2}`] = { plane: sd[0], elev: sd[1], axial: sd[2] }; q.ch[`elbow_${s2}`] = { flex: sd[3] }; q.ch[`wrist_${s2}`] = { pron: sd[4], flex: 0, dev: 0 }; } return q; });
  let best = null;
  for (const sd of seeds) { const q0 = clone(pose); for (const s2 of ['r', 'l']) for (const j of ['shoulder', 'elbow', 'wrist']) q0.ch[`${j}_${s2}`] = clone(sd.ch[`${j}_${s2}`]); const r = L.solvePose(q0, paths, objs, { iters: 500 }); if (!best || r.cost < best.cost) best = r; }
  const q = best.pose, W = L.fk(q);
  for (const s2 of ['r', 'l']) for (const [j, ch] of [['shoulder', 'plane'], ['shoulder', 'elev'], ['shoulder', 'axial'], ['elbow', 'flex'], ['wrist', 'pron'], ['wrist', 'flex'], ['wrist', 'dev']]) q.ch[`${j}_${s2}`][ch] = r1(q.ch[`${j}_${s2}`][ch]);
  q.__err = +Math.max(V.len(V.sub(EQ.gripPoint(W, 'r').p, tgt.r)), V.len(V.sub(EQ.gripPoint(W, 'l').p, tgt.l))).toFixed(2);
  return q;
}
const ENV = (k, v) => +(process.env[k] ?? v);
const kn = K.halfKneel({ down: 'r', width: 11, toePitch: 80 }), contacts = kn.contacts;
const base = clone(kn.pose); base.ch.neck_c7 = { rot: 0, flex: 0 }; base.ch.head_c1 = { rot: 0, flex: -2 };
const C0 = [ENV('C0X', 36), ENV('C0Y', 60), ENV('C0Z', 22)], C1 = [ENV('C1X', 40), ENV('C1Y', 116), ENV('C1Z', -22)], GAP = 20;
const N = ENV('N', 12), poses = {}, err = {}, names = [];
let guess = null;
for (let i = 0; i <= N; i++) {
  const f = i / N, k = B.ease(f), name = i === 0 ? 'start' : i === N ? 'end' : `k${i}`;
  const c = V.add(C0, V.scale(V.sub(C1, C0), k)); c[0] += ENV('BOW', 14) * Math.sin(Math.PI * k); // the hands come in toward the chest mid-lift (pull, then press)
  const ax = V.norm([0, ENV('AXY', 0.25), 1]);
  const p = clone(base); p.ch.sc_r = { protract: r1(4 + 6 * k), elevate: r1(6 * k) }; p.ch.sc_l = clone(p.ch.sc_r);
  const q = bothOnBar(p, c, ax, GAP, guess);
  if (guess) for (const sd of ['r', 'l']) for (const [j, c] of [['wrist', 'pron'], ['shoulder', 'axial']]) q.ch[`${j}_${sd}`][c] = r1(C.near(q.ch[`${j}_${sd}`][c], guess.ch[`${j}_${sd}`][c])); // unwrap against the previous key
  err[name] = q.__err; delete q.__cost; delete q.__err; guess = q;
  poses[name] = q;
}
for (let i = 0; i <= N; i++) names.push(i === 0 ? 'start' : i === N ? 'end' : `k${i}`);
poses.endHold = clone(poses.end); poses.startHold = clone(poses.start);
const keyframes = B.pullFrames(meta, names, { go: 'lift', hold: 'hold', back: 'return', rest: 'reset' });
const ex = H.module_(meta, contacts, poses, keyframes);
const A = [ENV('AX', 50), 14, ENV('AZ', 95)];
ex.props = [{ id: 'mat', kind: 'mat', center: [10, 0, 0], size: [110, 0.6, 70] }, EQ.cableTower(A, { offset: [0, 12], id: 'tower' }), { id: 'rope', kind: 'cable', attachment: 'rope', anchor: A, attach: { joint: 'wrist_r', with: 'wrist_l' } }];
const knot = (W) => EQ.attachPoint(W, { two: true, rope: true, anchor: A });
let ropeClr = { d: 1e9 }, w = [1e9, -1e9];
const rep = M.lineChecks(ex, [{ anchor: A, point: knot, skip: /^(hand|thumb|forearm)_/ }], { planted: ['leg_r', 'leg_l'], extra: (W, pz, t) => {
  const rc = B.ropeClear(W, A); if (rc.d < ropeClr.d) ropeClr = { d: +rc.d.toFixed(2), id: rc.id, t: +t.toFixed(2) };
  const wd = V.len(V.sub(EQ.gripPoint(W, 'r').p, EQ.gripPoint(W, 'l').p)); w = [Math.min(w[0], wd), Math.max(w[1], wd)];
} });
const jump = M.jumps(ex);
M.gate(ID, rep, { jump });
C.limits(poses);
const maxE = Math.max(...Object.values(err));
if (maxE > 1.5) M.fail(ID, `hands off the rope targets ${maxE}`);
if (ropeClr.d < 0) M.fail(ID, `rope into the body ${JSON.stringify(ropeClr)}`);
if (w[1] - w[0] > 1.2) M.fail(ID, `hand gap varies ${w.map(r1)}`);
const kl = K.kneeLow(L.fk(poses.start, contacts), 'r');
if (kl < -0.5 || kl > 1.5) M.fail(ID, `knee ${kl.toFixed(2)} cm off the floor`);
const Ws = L.fk(poses.start, contacts), We = L.fk(poses.end, contacts), set = H.setKin(ex);
const mid = (W) => V.scale(V.add(EQ.gripPoint(W, 'r').p, EQ.gripPoint(W, 'l').p), 0.5).map(r1);
set('Hand path', 'setup', `Hands at ${mid(Ws)} (low beside the right hip)`); set('Hand path', 'peak', `Hands at ${mid(We)} (up in front of the left shoulder)`);
set('Trunk', 'setup', `Tall, ${M.deg(Math.abs(M.trunkDeg(Ws)))} from vertical`); set('Trunk', 'peak', 'Unchanged (pelvis and trunk still)');
set('Stance', 'setup', `Half kneeling, right knee down, left knee ${M.deg(kn.info.kneeU)}`); set('Stance', 'peak', 'Unchanged');
set('Cable', 'setup', `Low pulley ${A[1]} cm high out to the right`); set('Cable', 'peak', `Clears the body by at least ${rep.lineMin} cm; rope strands ${ropeClr.d} cm clear; hands ${r1(w[0])}-${r1(w[1])} cm apart`);
set('Tempo', 'setup', 'Pause 0.6 s low'); set('Tempo', 'peak', '1.4 s up, 0.5 s hold, 1.9 s down');
console.log(`${ID}: wrote ${L.write(ex)}\n  err ${JSON.stringify(err)} ${JSON.stringify(rep.lines)} rope ${JSON.stringify(ropeClr)} width ${w.map(r1)} jump ${JSON.stringify(jump)} knee ${kl.toFixed(2)}`);
