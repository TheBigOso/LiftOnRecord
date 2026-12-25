// Cable Pallof Press with Glute Bridge: lying face
// up on a mat side-on to a cable tower (pulley low on the athlete's right, level with the chest), knees bent, feet flat
// and hip width (planted leg contacts). Both hands hold one D-handle together over the middle of the chest (attach
// wrist_r with wrist_l). The hips drive up into a glute bridge (knees, hips and shoulders in one line), then, holding the
// bridge, the hands press the handle straight up over the chest to arm's length and hold square against the cable's
// sideways pull (anti-rotation), bring it back to the chest, and the hips lower. Head resting. Authored with the tower on
// the right (the player mirrors). Body: the glute bridge roll of author-dumbbell-glute-bridge-chest-press.js; arms:
// both hands solved onto the shared handle (b5-bandcore armSide) along the trunk normal.
const L = require('./lib');
const { V, r1, clone } = L;
const H = require('./families/hips');
const C = require('./families/b3-chest');
const B5 = require('./families/b5-bandcore');
const EQ = require('./families/equip');
const CC = require('./families/eq-cable');
const K = require('./families/b7-06');
const UB = (W) => Math.min(H.bottomOf(W, 'chest'), H.bottomOf(W, 'traps_r'), H.bottomOf(W, 'traps_l'));

const ID = 'cable-pallof-press-with-glute-bridge';
const lie = H.lieBase();
const W00 = L.fk(lie), SX = W00.shoulder_r.p[0], P0 = lie.root.rot.pitch, L5 = lie.ch.spine_l5.flex;
function trunk(dP, l5) {
  const p = clone(lie); p.root.rot.pitch = r1(P0 + dP); p.ch.spine_l5.flex = r1(l5);
  return L.solvePose(p, ['root.pos.0', 'root.pos.1', 'ch.neck_c7.flex', 'ch.head_c1.flex'], [
    (W) => [(UB(W) - 0.2) * 2, Math.min(0, H.bottomOf(W, 'neck') - 0.5) * 6, Math.min(0, UB(W)) * 6, Math.min(0, H.bottomOf(W, 'buttock_r') - 0.1) * 4, Math.min(0, H.bottomOf(W, 'hair') - 0.3) * 6, Math.min(0, H.bottomOf(W, 'thigh_r') - 0.05) * 8, (W.shoulder_r.p[0] - SX) * 2],
    (W, q) => [(q.ch.head_c1.flex - q.ch.neck_c7.flex * 0.5) * 0.3, (q.ch.neck_c7.flex - (-22 + dP * 0.6)) * 0.1, Math.max(0, q.ch.neck_c7.flex - 39) * 3, Math.max(0, q.ch.head_c1.flex - 29) * 3, Math.max(0, -27 - q.ch.neck_c7.flex) * 3, Math.max(0, -27 - q.ch.head_c1.flex) * 3]], { iters: 400 }).pose;
}
const l5At = (f) => L5 + (0 - L5) * f;
const sagBelow = (W) => { const a = W.shoulder_r.p, k = W.knee_r.p, h = W.hip_r.p, d = V.norm([k[0] - a[0], k[1] - a[1], 0]); return -((h[0] - a[0]) * -d[1] + (h[1] - a[1]) * d[0]); };
const Z_FOOT = 10;
const contacts = [H.legC('r', { pole: [0.15, 1, 0.04] }), H.legC('l', { pole: [0.15, 1, -0.04] })];
const withFeet = (p, ax) => { const q = clone(p); q.ik = { leg_r: { target: [ax, L.ANKLE_H, Z_FOOT], weight: 1 }, leg_l: { target: [ax, L.ANKLE_H, -Z_FOOT], weight: 1 } }; return q; };
function topFor(ax) { let lo = 5, hi = 70; for (let i = 0; i < 40; i++) { const m = (lo + hi) / 2, W = L.fk(withFeet(trunk(m, l5At(1)), ax), contacts); if (sagBelow(W) > 0) lo = m; else hi = m; } return r1((lo + hi) / 2); }
let a = 30, b = 60, AX = 45, DP_TOP = 0;
for (let i = 0; i < 25; i++) { AX = (a + b) / 2; DP_TOP = topFor(AX); const W = L.fk(withFeet(trunk(DP_TOP, l5At(1)), AX), contacts); if (H.kneeOf(W, 'r') > 90) a = AX; else b = AX; }
AX = r1(AX); DP_TOP = topFor(AX);
function body(f) {
  let p = withFeet(trunk(DP_TOP * f, l5At(f)), AX);
  p.ch.sc_r = { protract: 6, elevate: 0 }; p.ch.sc_l = clone(p.ch.sc_r);
  for (const s of ['r', 'l']) p = H.fitLeg(p, s, contacts.find((c) => c.id === `leg_${s}`), p.ik[`leg_${s}`].target);
  return p;
}
// hands: handle over the sternum (just off the chest) -> straight out along the trunk normal to arm's length
const GZ = 2.6;
const handAt = (p, f) => {
  const W = L.fk(p, contacts), Fr = C.trunkFrame(W), n = Fr.v; // n: trunk normal (out of the chest; up when lying)
  const nU = n[1] > 0 ? n : V.scale(n, -1);
  const st = B5 && W.spine_t6.p, chestTop = H.bottomOf(W, 'chest') + 0;
  const base0 = [W.spine_t6.p[0] + 4, 0, 0];
  const top = ['chest', 'pecs_r'].map((id) => require('./families/b5-cablepull').extreme(W, id, nU)).reduce((x, y) => (V.dot(y, nU) > V.dot(x, nU) ? y : x));
  const c0 = V.add([top[0] + 2, top[1], 0], V.scale(nU, 9)), out = V.add(c0, V.scale(nU, 30));
  const g = V.add(V.scale(c0, 1 - f), V.scale(out, f)); g[2] = GZ;
  return { g, nU };
};
let gPrev = null;
function arms(p, f) {
  const { g, nU } = handAt(p, f);
  const palm = V.norm(V.add(V.scale([0, 0, -1], 0.9), V.scale(nU, -0.3 * (1 - f))));
  const sp = () => Object.assign({ grip: g, palm, wPalm: 2 }, { guess: gPrev ? { ...gPrev } : { plane: 60, elev: 60, axial: 10, pron: 70, flex: 120 } });
  let q = B5.armSide(p, contacts, 'r', sp); const e = q.__err;
  q = B5.armSide(q, contacts, 'l', sp); delete q.__err; gPrev = CC.guessOf(q);
  return { q, e };
}
const poses = {}, errs = [];
const add = (n, bf, af) => { const r = arms(body(bf), af); poses[n] = r.q; errs.push(r.e.grip); };
add('lie', 0, 0); add('u33', 0.33, 0); add('u67', 0.67, 0); add('br', 1, 0);
for (const [i, f] of [[1, 0.2], [2, 0.4], [3, 0.6], [4, 0.8], [5, 1]]) add(`p${i}`, 1, f);
poses.hold = clone(poses.p5);
const meta = K.writeMeta({
  id: ID, name: 'Cable Pallof Press with Glute Bridge', url: '',
  aliases: ['Glute bridge Pallof press', 'Supine bridge cable anti-rotation press', 'Bridge hold with cable Pallof press'],
  bodyPart: 'Waist (core, obliques)', secondary: ['Hips (glutes)', 'Hamstrings', 'Shoulders'], equipment: ['Cable machine (low pulley)', 'D-handle', 'Mat'],
  difficulty: 'Intermediate', mechanics: 'Compound (anti-rotation hold)', plane: 'Transverse', camera: 'threeQuarter',
  muscles: { target: ['obliques*', 'core', 'glute_max*'], synergist: ['hamstrings*', 'ant_deltoid*', 'pec*'], stabilizer: ['spinal_extensors*', 'triceps*', 'serratus*', 'glute_med*'], lengthened: [] },
  notes: { obliques: 'Resist the cable twisting the trunk toward the tower while the arms are out (anti-rotation).', core: 'Braces the trunk in the bridge and against the sideways pull.', glute_max: 'Holds the hips up in the bridge (Lehecka et al. 2017).', hamstrings: 'Help hold the bridge.', ant_deltoid: 'Presses the handle up.', pec: 'Helps press the handle up.', spinal_extensors: 'Hold the trunk straight in the bridge.', triceps: 'Straighten the elbows.', serratus: 'Steadies the shoulder blades at arm\'s length.', glute_med: 'Keeps the hips level against the pull.' },
  breathing: ['Breathe out as the hips rise and as you press, breathe steadily during the hold.', 'Bridge 1.2 s, press 1 s, hold 1.5 s, back 1 s, hips down 1.2 s'],
  rx: ['3', '6-10 presses per side', '1.2 up, 1 out, 1.5 hold, 1 in, 1.2 down (seconds)', '2-3 times a week', 'Longer holds, then load'],
  phases: [
    ['setup', 'Handle at the chest', 0.6, 'Lie side-on to a low pulley, knees bent, feet flat, both hands on the handle over the middle of the chest.'],
    ['bridge', 'Hips up', 1.2, 'Drive through the heels and lift the hips until knees, hips and shoulders form a line.'],
    ['press', 'Press up', 1.0, 'Holding the bridge, breathe out and press the handle straight up to arm\'s length.'],
    ['hold', 'Hold square', 1.5, 'Hold the handle over the chest; do not let the cable turn the hips or ribs.'],
    ['return', 'Handle to the chest', 1.0, 'Bring the handle back to the chest under control.'],
    ['lower', 'Hips down', 1.2, 'Lower the hips slowly to the mat.'],
    ['reset', 'Rest', 0.5, 'Reset, repeat; switch sides after the set.'],
  ],
  breaths: ['natural', 'exhale', 'exhale', 'hold', 'inhale', 'inhale', 'natural'], efforts: [0.15, 0.7, 0.9, 1, 0.7, 0.4, 0.15],
  mistakes: [['Hips sagging or rotating toward the tower', 'Squeeze the glutes and keep both hips level.'], ['Arching the low back at the top', 'Ribs down; stop the hips at a straight line.'], ['Letting the arms drift toward the tower', 'Keep the handle over the middle of the chest.'], ['Holding the breath through the hold', 'Breathe behind a braced trunk.']],
  kin: [['Hip extension', 'Knees, hips and shoulders in one line in the bridge (clinical opinion)', ['lehecka2017']], ['Knee flexion', 'About 90 degrees in the bridge (clinical opinion)'], ['Hand travel', 'Straight up from the chest to arm\'s length, over the midline (clinical opinion)'], ['Trunk rotation', 'None: the trunk resists the cable (anti-rotation; clinical opinion)', ['mcgill1998']], ['Tempo', 'Steady, long hold (clinical opinion)']],
  sources: ['lehecka2017', 'mcgill1998', 'saeterbakken2012'],
  safety: { cautions: ['Neck or low-back discomfort: lower the bridge height.', 'Lie far enough from the tower that the cable runs level and clear of the body.'], modify: ['Hold the bridge only, or press without the bridge.'], regressions: ['Glute bridge.', 'Half-kneeling Pallof press.'], progressions: ['Single-leg bridge.', 'Longer holds.'] },
  measure: ['rootTravel', 0, 99],
});
const ph = Object.fromEntries(meta.timeline.phases.map((p) => [p.id, p])), D = meta.timeline.duration;
const seg = (t0, t1, names) => names.map((n, i) => ({ t: +(t0 + ((t1 - t0) * i) / (names.length - 1)).toFixed(3), pose: n }));
const keyframes = [{ t: 0, pose: 'lie' }, ...seg(ph.bridge.start, ph.bridge.end, ['lie', 'u33', 'u67', 'br']), ...seg(ph.press.start, ph.press.end, ['br', 'p1', 'p2', 'p3', 'p4', 'p5']).slice(1), { t: ph.hold.end, pose: 'hold' },
  ...seg(ph.return.start, ph.return.end, ['hold', 'p4', 'p3', 'p2', 'p1', 'br']).slice(1), ...seg(ph.lower.start, ph.lower.end, ['br', 'u67', 'u33', 'lie']).slice(1), { t: D, pose: 'lie' }];
const ex = H.module_(meta, contacts, poses, keyframes);
const Wb = L.fk(poses.br, contacts), Wo = L.fk(poses.p5, contacts), Wl = L.fk(poses.lie, contacts);
const midG = (W) => V.scale(V.add(EQ.gripPoint(W, 'r').p, EQ.gripPoint(W, 'l').p), 0.5);
const ANCHOR = [r1(midG(Wb)[0]), r1(midG(Wl)[1] + 4), 115];
ex.props = [{ id: 'mat', kind: 'mat', center: [r1(Wl.pelvis.p[0] - 5), 0, 0], size: [190, 0.6, 70] }, K.tower(ANCHOR, [0, 12], 'tower'), { id: 'handle', kind: 'cable', attachment: 'handle', anchor: ANCHOR, attach: { joint: 'wrist_r', with: 'wrist_l' } }];
const rep = K.check(ID, ex, { minLine: 0.5, planted: ['leg_r', 'leg_l'], maxJump: 8 });
const travel = V.len(V.sub(Wb.pelvis.p, Wl.pelvis.p));
ex.checks.measure = { name: 'rootTravel', min: Math.floor(travel - 2), max: Math.ceil(travel + 2) };
const lineAt = (W) => { const xy = (v) => [v[0], v[1], 0]; return V.angle(xy(V.sub(W.knee_r.p, W.hip_r.p)), xy(V.sub(W.shoulder_r.p, W.hip_r.p))); };
K.fill(ex, {
  'Hip extension': [`Hip ${K.deg(poses.lie.ch.hip_r.flex)} flexed lying`, `Knee-hip-shoulder line ${K.deg(lineAt(Wb))} in the bridge; hip joint +${r1(Wb.hip_r.p[1] - Wl.hip_r.p[1])} cm`],
  'Knee flexion': [K.deg(H.kneeOf(Wl, 'r')), `${K.deg(H.kneeOf(Wb, 'r'))} in the bridge`],
  'Hand travel': [`Handle ${r1(midG(Wb)[1])} cm high over the chest in the bridge`, `${r1(V.len(V.sub(midG(Wo), midG(Wb))))} cm straight out to arm's length (elbows ${K.deg(K.elbowAng(Wo))}); pulley ${ANCHOR[2]} cm to the side, ${ANCHOR[1]} cm high`],
  'Trunk rotation': ['Square', 'None: hips and shoulders stay square while the arms are out'],
  Tempo: ['Rest 0.6 s', '1.2 s bridge, 1 s press, 1.5 s hold, 1 s back, 1.2 s down'],
});
console.log(K.summary('Cable Pallof Press with Glute Bridge', ex, rep), '\n  grip err', JSON.stringify(errs), 'feet', AX, 'roll', DP_TOP);
if (Math.max(...errs) > 1.2) { console.error(`FAIL ${ID}: hands off the handle`); process.exitCode = 1; }
