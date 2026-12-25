// Landmine Squat and Press:
// standing tall, feet about shoulder width and planted, facing a landmine pivot on
// the floor; both hands hold the end of the bar's sleeve in front of the chest (right hand at the end, left hand just
// behind it, one plate on the sleeve). Squat down with the chest up, the bar end riding down its arc in front of the
// chest, to thighs about parallel; drive up, and as the legs straighten press the bar end up and forward with both arms
// until they are long, then lower it back to the chest. The hands ride the bar's sphere about the pivot and the sleeve
// points at the pivot (gear-bars sphere and grip helpers, gear-g3-bars two-hand sleeve grip, as
// author-landmine-shoulder-to-shoulder-press.js). Squat legs from squat.js. Bilateral.
const L = require('./lib');
const { V, R, r1, clone } = L;
const F = require('./families/squat');
const G = require('./families/gear-bars');
const X = require('./families/gear-g3-bars');
const B = require('./families/b8-11');
const EQ = B.EQ;
const ENV = (k, d) => +(process.env[k] ?? d);
const PH = [['setup', 'Bar end at the chest', 0, 0.8, 'inhale'], ['lower', 'Squat down', 0.8, 2.4, 'hold'], ['bottom', 'Bottom', 2.4, 2.6, 'hold'], ['rise', 'Drive up', 2.6, 3.5, 'exhale'],
  ['press', 'Press up and forward', 3.5, 4.3, 'exhale'], ['top', 'Arms long', 4.3, 4.6, 'natural'], ['return', 'Bar back to the chest', 4.6, 5.7, 'inhale'], ['reset', 'Reset', 5.7, 6.3, 'natural']];
const DUR = 6.3;
const meta = B.meta('landmine-shoulder-to-shoulder-press', {
  id: 'landmine-squat-and-press', name: 'Landmine Squat and Press', phases: PH, duration: DUR,
  aliases: ['Landmine squat to press', 'Landmine thruster', 'Two-hand landmine squat press'],
  exercise: { type: 'Strength (compound: squat plus press)', difficulty: 'Intermediate', bodyPart: 'Shoulders and thighs', secondaryBodyParts: ['Hips (glutes)', 'Upper arms (triceps)', 'Chest (upper)', 'Core'], plane: 'Sagittal', laterality: 'Bilateral', authoredSide: 'bilateral' },
  cues: ['Face the pivot, feet about shoulder width; hold the end of the bar in both hands at the chest, elbows down.',
    'Breathe in and sit down between the heels, chest up; the bar end rides down in front of the chest.',
    'Thighs about parallel, heels down, bar still at the chest.',
    'Drive up through the whole foot.',
    'As the legs straighten, press the bar up and forward until the arms are long.',
    'Arms long, ribs down, glutes tight.',
    'Lower the bar end back to the chest under control.',
    'Reset and repeat.'],
  mistakes: [['Pressing before standing', 'Let the legs finish, then press: one smooth handover.'], ['Chest dropping in the squat', 'Keep the bar at the chest and the elbows down; sit between the heels.'], ['Leaning back to press', 'Ribs down, glutes tight; press along the bar arc.'], ['Heels lifting', 'Keep the whole foot on the floor; squat only as deep as the heels stay down.']],
  safety: { cautions: ['Secure the bar in the landmine pivot and load it evenly; keep the space around the bar clear.', 'Stop if sharp knee, back or shoulder pain occurs.'], modify: ['Shoulder discomfort: press less far forward.', 'Knee discomfort: squat to a box.'], regressions: ['Landmine goblet squat.', 'Landmine press.'], progressions: ['Heavier plate.', 'Single-arm landmine squat to press.'] },
  prescription: { sets: '3-4', reps: '6-10', tempo: '2-0-1-0', rest: '60-120 s', load: 'User-chosen plate on the landmine', progression: 'Add reps, then load' },
  breathing: { pattern: 'Breathe in at the top and brace for the squat, breathe out as you drive up and press, breathe in as the bar comes back.', cadence: 'About 1.6 s down, 0.9 s up, 0.8 s press, 1.1 s back' },
  kinematics: [['Knee flexion', 'Thighs about parallel, knee flexion about 100-120 degrees (clinical opinion)'], ['Trunk inclination', 'Fairly upright: the bar in front counterbalances (clinical opinion)'], ['Bar arc', 'The bar end moves on a sphere about the pivot (geometry)'], ['Tempo', 'Controlled squat, smooth drive into the press (clinical opinion)']],
  muscles: { target: B.both(['quads', 'glute_max', 'ant_deltoid']), synergist: B.both(['adductors', 'triceps', 'pec', 'serratus', 'lat_deltoid', 'hamstrings']), stabilizer: ['core', ...B.both(['spinal_extensors', 'obliques', 'upper_traps', 'forearm_flexors', 'calves'])] },
  activation: B.act(Object.assign({ core: [0.3, 0.55, [[0.8, 5.7]]] }, ...['r', 'l'].map((s) => ({ [`quads_${s}`]: [0.15, 0.8, [[1.2, 3.4]]], [`glute_max_${s}`]: [0.15, 0.75, [[1.8, 3.4]]], [`ant_deltoid_${s}`]: [0.25, 0.8, [[3.4, 4.7]]],
    [`adductors_${s}`]: [0.1, 0.45, [[1.6, 3.2]]], [`triceps_${s}`]: [0.15, 0.7, [[3.7, 4.7]]], [`pec_${s}`]: [0.15, 0.55, [[3.5, 4.6]]], [`serratus_${s}`]: [0.15, 0.55, [[3.8, 4.7]]], [`lat_deltoid_${s}`]: [0.1, 0.4, [[3.6, 4.6]]], [`hamstrings_${s}`]: [0.1, 0.35, [[2.0, 3.2]]],
    [`spinal_extensors_${s}`]: [0.2, 0.45, [[1.2, 3.4]]], [`obliques_${s}`]: [0.15, 0.35, [[0.8, 5.7]]], [`upper_traps_${s}`]: [0.15, 0.4, [[3.8, 4.7]]], [`forearm_flexors_${s}`]: [0.3, 0.45, [[0.8, 5.7]]], [`calves_${s}`]: [0.1, 0.3, [[2.6, 3.5]]] }))), DUR),
  guides: [{ id: 'barPath', kind: 'path', joint: 'wrist_r', from: 3.5, to: 4.3, label: 'Up and forward along the bar arc' }, { id: 'kneeAngle', kind: 'jointAngle', joint: 'knee_r', normBand: [100, 125], label: 'Thighs about parallel' }],
  checks: { stillJoints: [], plantedContacts: ['leg_r', 'leg_l'] },
  camera: { default: 'threeQuarter', presets: { threeQuarter: { yaw: -40, pitch: 12, label: '3/4' }, side: { yaw: 0, pitch: 6, label: 'Side' }, front: { yaw: 90, pitch: 8, label: 'Front' }, back: { yaw: -120, pitch: 16, label: 'Back' }, top: { yaw: 60, pitch: 70, label: 'Top' } } },
});
const STANCE = 19.5, TOE = 15;
const { ex, report: r, contacts, poses } = F.author({
  stance: STANCE, toe: TOE, kneeTop: 3, kneeBottom: ENV('KB', 112), pitchBottom: ENV('PB', -26), backBottom: -14, kneeOut: 1.5,
  spine: { l5: -4, t12: -3, t6: 0 }, arms: 'none', lead: 1.5, settle: 0,
  depths: { stand: 0, l33: 0.33, l66: 0.66, bottom: 1, rise50: 0.5 }, keyframes: [],
}, meta);
// the pivot: the bar end sits SX cm in front of and SY cm below the right shoulder at the standing chest hold
const GAP = 8;
const S0 = L.fk(poses.stand, contacts).shoulder_r.p;
const chestTip = (W) => [W.spine_t6.p[0] + ENV('CX', 30), W.shoulder_r.p[1] + ENV('SY', -10), 0];
const anchor = G.landmineAnchorFor(chestTip(L.fk(poses.stand, contacts)), { y: G.LM.pivotY, z: 0 });
const onSphere = (y, z) => [anchor[0] - Math.sqrt(G.LM.R ** 2 - (y - anchor[1]) ** 2 - (z - anchor[2]) ** 2), y, z];
const TOP = onSphere(r1(S0[1] + ENV('CY', 18)), 0);
const GD = [[30, 80, 0, 10, 0], [60, 70, -30, 10, 90], [20, 60, 30, 5, -60], [0, 45, 0, 10, 0], [10, 40, 20, 10, 60], [40, 55, 10, 20, -30], [100, 60, 40, 20, 0], [120, 60, 60, 10, 30], [40, 40, -60, 120, 90], [60, 30, -40, 130, 60]];
let gR = GD.slice(), gL = GD.slice(); const err = [];
let prev = null;
function hands(p, tip) {
  const sh = X.unit(V.sub(anchor, tip)), gl = V.add(tip, V.scale(sh, GAP));
  const o = { grip: 'handle', thumb: sh, wDir: 1.2, contacts };
  let q = G.armTo(p, tip, { ...o, guesses: gR }); if (q.__err > 0.4) q = G.armTo(p, tip, { ...o, guesses: [...gR, ...GD] });
  err.push(q.__err); if (process.env.DBG) console.log('R', r1(q.__err)); delete q.__err; delete q.__cost; gR = [G.guessOf(q)];
  let q2 = X.armToL(q, gl, { ...o, guesses: gL }); if (q2.__err > 0.4) q2 = X.armToL(q, gl, { ...o, guesses: [...gL, ...GD] });
  err.push(q2.__err); if (process.env.DBG) console.log('hands', tip.map(r1), q.__err ?? '', r1(q2.__err)); delete q2.__err; delete q2.__cost; gL = [X.guessOfL(q2)];
  const out = X.unwrapArms(q2, prev); prev = out; return out;
}
// squat keys: the bar end stays at the chest line, on the sphere (its x follows from the height)
const sq = {};
for (const n of ['stand', 'l33', 'l66', 'bottom', 'rise50']) { const p = clone(poses[n]); p.ch.sc_r = { protract: 8, elevate: 2 }; p.ch.sc_l = { protract: 8, elevate: 2 }; const W = L.fk(p, contacts), c = chestTip(W); sq[n] = hands(p, onSphere(c[1], 0)); }
// press keys on the standing legs: along the arc from the chest hold to the top
const from = onSphere(chestTip(L.fk(poses.stand, contacts))[1], 0), PK = [0.25, 0.5, 0.75, 1];
prev = sq.stand; gR = GD.slice(); gL = GD.slice();
const pr = {};
PK.forEach((k, i) => { const p = clone(poses.stand); p.ch.sc_r = p.ch.sc_l = { protract: r1(8 + 2 * k), elevate: r1(2 + 14 * k) }; pr[`p${i + 1}`] = hands(p, G.sphereArc(anchor, G.LM.R, from, TOP, k)); });
for (const k of Object.keys(poses)) delete poses[k];
Object.assign(poses, sq, pr);
ex.poses = poses;
ex.keyframes = B.keysFrom([[0, 'stand'], [0.8, 'stand'], [1.3, 'l33'], [1.85, 'l66'], [2.4, 'bottom'], [2.6, 'bottom'], [3.05, 'rise50'], [3.5, 'stand'], [3.7, 'p1'], [3.9, 'p2'], [4.1, 'p3'], [4.3, 'p4'],
  [4.6, 'p4'], [4.9, 'p3'], [5.2, 'p2'], [5.45, 'p1'], [5.7, 'stand'], [6.3, 'stand']]);
ex.props = G.landmineProps({ anchor });
ex.props[1].attach.with = 'wrist_l'; ex.props[1].params.plateAt = -26;
B.T.finishRef(ex);
// loop: hands on the sleeve (constant gap), on the sphere, bar clear of the body
const tl = R.buildTimeline(ex); const lm = { gap: [1e9, -1e9], dist: 0, clear: { d: 1e9 } };
for (let i = 0; i <= 500; i++) {
  const t = DUR * i / 500, W = R.evalPose(L.rig, tl.pose(t), contacts);
  const a = EQ.gripPoint(W, 'r', 'handle').p, b = EQ.gripPoint(W, 'l', 'handle').p, gap = V.len(V.sub(a, b));
  lm.gap = [Math.min(lm.gap[0], gap), Math.max(lm.gap[1], gap)]; lm.dist = Math.max(lm.dist, Math.abs(V.len(V.sub(anchor, a)) - G.LM.R));
  const caps = [[anchor, b, 1.4, 'shaft']], discs = [{ c: V.add(a, V.scale(X.unit(V.sub(anchor, a)), 26 + 4.5)), ax: X.unit(V.sub(anchor, a)), r: G.LM.plateD / 2, w: 5 }];
  const c = G.geomClear(W, { caps, discs }, /^(hand|thumb|forearm)_/); if (c.d < lm.clear.d) lm.clear = { ...c, d: r1(c.d), t: +t.toFixed(2) };
}
const extra = [Math.max(...err) > 0.8 && `hands off their grip points (${r1(Math.max(...err))} cm)`, lm.gap[1] - lm.gap[0] > 1.5 && `hands drift on the sleeve ${lm.gap.map(r1)}`, lm.dist > 1.5 && `bar end off its arc ${r1(lm.dist)}`, lm.clear.d < 0 && `bar into the body ${JSON.stringify(lm.clear)}`];
const Wt = L.fk(poses.stand, contacts), Wb = L.fk(poses.bottom, contacts), set = B.T.setKin(ex);
set('Knee flexion', 'setup', `≈${Math.round(F.kneeOf(Wt, 'r'))}°`); set('Knee flexion', 'peak', `≈${r.knee[1]}°`);
set('Trunk inclination', 'setup', `≈${Math.round(r.trunkTop)}°`); set('Trunk inclination', 'peak', `≈${Math.round(r.trunkBottom)}° forward`);
set('Bar arc', 'setup', `Bar end at the chest, ${Math.round(Wt.shoulder_r.p[1] - from[1])} cm below the shoulders`); set('Bar arc', 'peak', `Pressed to ${Math.round(TOP[1] - Wt.shoulder_r.p[1])} cm above the shoulders, ${Math.round(TOP[0] - Wt.shoulder_r.p[0])} cm in front`);
set('Tempo', 'setup', 'Stand 0.8 s'); set('Tempo', 'peak', '1.6 s down, 0.2 s pause, 0.9 s up, 0.8 s press, 0.3 s at the top, 1.1 s back');
console.log(`  anchor ${anchor.map(r1)} err ${r1(Math.max(...err))} ${JSON.stringify({ gap: lm.gap.map(r1), dist: r1(lm.dist), clear: lm.clear })}`);
B.done(ex, 'Landmine Squat and Press', { planted: ['leg_r', 'leg_l'], extra }, { name: 'kneeFlexion', pad: 6 });
