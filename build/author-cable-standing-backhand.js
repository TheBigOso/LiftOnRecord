// Cable Standing Backhand: standing side-on to a
// cable tower on the LEFT with the pulley at about hip height, feet a little wider than the hips, knees soft (lunge
// family planted feet). The right hand holds a D-handle. Start turned toward the pulley (pelvis and ribs turned left) with
// the right hand in front of the left hip, arm across the body; then the pelvis and ribs turn right together while the
// arm sweeps across the front of the body and out to the right, back of the hand leading, finishing with the arm long out
// to the right at about shoulder height like a tennis backhand follow-through; return under control. The left arm hangs
// relaxed at the side. Authored right (the player mirrors it). Body turn from build/families/b7-07.js chopModule (lunge
// family root yaw over the planted feet, spine rotation split mostly thoracic); right arm solved per key with
// b5-cablepull pullKeys.
const L = require('./lib');
const { V, R, r1, clone } = L;
const H = require('./families/hips');
const EQ = require('./families/equip');
const C = require('./families/eq-cable');
const B = require('./families/b5-cablepull');
const M = require('./families/b7-05');
const G = require('./families/b6-10');
const { makeFamily } = require('./families/lunge');

const ID = 'cable-standing-backhand';
const meta = M.meta({
  id: ID, name: 'Cable Standing Backhand', url: '',
  aliases: ['Cable backhand swing', 'Single-arm cable rotational backhand', 'Standing cable tennis backhand'], bodyPart: 'Waist (obliques)', secondary: ['Rear deltoid', 'Upper back', 'Hips (rotation)'], equipment: ['Cable machine (pulley at hip height)', 'D-handle'],
  difficulty: 'Intermediate', mechanics: 'Compound (trunk rotation, shoulder horizontal abduction)', plane: 'Transverse', side: 'right', cam: 'front',
  muscles: { target: ['obliques_r', 'obliques_l'], synergist: ['post_deltoid_r', 'rhomboids_midtrap_r', 'lat_deltoid_r', 'infraspinatus_r', 'glute_max_r', 'glute_med_r'], stabilizer: ['core', 'spinal_extensors_r', 'spinal_extensors_l', 'triceps_r', 'forearm_extensors_r', 'quads_r', 'quads_l'], lengthened: ['obliques_r', 'obliques_l'] },
  notes: { obliques_r: 'Turn the ribs right with the opposite-side oblique (clinical opinion; Escamilla 2006 for oblique activation).', obliques_l: 'Turn the ribs right; the left external oblique works with the right internal oblique (clinical opinion).', post_deltoid_r: 'Sweeps the arm across and out, back of the hand leading (Schoenfeld 2013).', rhomboids_midtrap_r: 'Draw the shoulder blade back at the finish (clinical opinion).', lat_deltoid_r: 'Lifts the arm to shoulder height (clinical opinion).', infraspinatus_r: 'Turns the arm out through the follow-through (clinical opinion).', glute_max_r: 'Drives the hip turn from the ground (clinical opinion).', glute_med_r: 'Steadies the pelvis as it turns (clinical opinion).', core: 'Links the hips and ribs so they turn together (clinical opinion).', spinal_extensors_r: 'Keep the trunk tall (clinical opinion).', spinal_extensors_l: 'Keep the trunk tall (clinical opinion).', triceps_r: 'Keeps the elbow long (clinical opinion).', forearm_extensors_r: 'Hold the wrist firm, back of the hand leading (clinical opinion).', quads_r: 'Hold the soft knee bend (clinical opinion).', quads_l: 'Hold the soft knee bend (clinical opinion).' },
  breathing: { pattern: 'Exhale as you turn and swing out, inhale as you return.', cadence: 'About 1 s out, 0.4 s hold, 1.6 s back' },
  rx: { reps: '10-12 per side', tempo: '1-0.4-1.6-0.5', progression: 'Add a plate on the stack once 12 controlled reps are easy' },
  phases: [
    { id: 'setup', label: 'Turned to the pulley', end: 0.5, cue: 'Stand side-on with the pulley on your left at hip height; right hand on the handle in front of the left hip, turned toward the tower; left arm relaxed at the side.', w: 0.3 },
    { id: 'lift', label: 'Turn and swing out', end: 1.5, breath: 'exhale', cue: 'Breathe out, turn the hips and ribs right together and sweep the arm across and out to the right, back of the hand leading.', w: 1 },
    { id: 'hold', label: 'Follow-through', end: 1.9, cue: 'Arm long out to the right at about shoulder height; chest turned right, feet planted.', w: 0.9 },
    { id: 'lower', label: 'Return', end: 3.5, breath: 'inhale', cue: 'Breathe in and let the cable turn you back slowly to the start.', w: 0.4 },
    { id: 'reset', label: 'Reset', end: 4.0, cue: 'Settle turned toward the pulley, then swing again; switch sides after the set.', w: 0.3 },
  ],
  mistakes: [['Swinging with the arm only', 'Lead with the hips and ribs; the arm follows.'], ['Bending the elbow to pull', 'Keep the arm long with a soft elbow.'], ['Lifting the heels or sliding the feet', 'Keep both feet planted and turn over them.'], ['Flicking the wrist', 'Keep the wrist firm, back of the hand leading.']],
  kin: [['Trunk rotation', 'From about 40-50 degrees toward the pulley to about 30-40 degrees away (clinical opinion; Escamilla 2006 for oblique activation)', ['escamilla2006']], ['Knee flexion', 'Soft, about 10-20 degrees (clinical opinion)', []], ['Elbow flexion', 'From bent across the body to long at the finish (clinical opinion)', []], ['Hand path', 'From in front of the left hip across and out to the right at about shoulder height (clinical opinion)', []], ['Tempo', 'Brisk out, slower return (clinical opinion)', []]],
  safety: { cautions: ['Turn over the hips; do not twist hard at the lower back.'], modify: ['Back discomfort: a smaller turn and a lighter stack.'], regressions: ['Band backhand.'], progressions: ['Heavier stack.', 'Faster swing out with a slow return.'] },
  act: { obliques_r: [0.12, 0.65], obliques_l: [0.12, 0.65], post_deltoid_r: [0.1, 0.55], rhomboids_midtrap_r: [0.08, 0.4], lat_deltoid_r: [0.08, 0.4], infraspinatus_r: [0.06, 0.3], glute_max_r: [0.08, 0.3], glute_med_r: [0.08, 0.25], core: [0.12, 0.35], spinal_extensors_r: [0.1, 0.2], spinal_extensors_l: [0.1, 0.2], triceps_r: [0.06, 0.2], forearm_extensors_r: [0.1, 0.25], quads_r: [0.12, 0.18], quads_l: [0.12, 0.18] },
  guides: [{ id: 'handPath', kind: 'path', joint: 'wrist_r', from: 0.5, to: 1.5, label: 'Hand sweeps across and out' }],
  checks: { stillJoints: [], plantedContacts: ['leg_r', 'leg_l'] },
});

const ENV = (k, v) => +(process.env[k] ?? v);
const FAM = makeFamily({ toe: 8, half: 17 });
const feet = { r: { c: 'flat', x: 0 }, l: { c: 'flat', x: 0 } };
const K = { yaw: [ENV('Y0', -28), ENV('Y1', 22)], rot: [ENV('R0', -40), ENV('R1', 30)], knee: [16, 12], pitch: [-6, -3] };
const SPLIT = { spine_l5: 0.12, spine_t12: 0.44, spine_t6: 0.44 };
const lerp = (a, f) => a[0] + (a[1] - a[0]) * f;
const body = (f) => {
  const sp = FAM.rootY({ root: [0, 88, 0], pitch: lerp(K.pitch, f), rot: { yaw: lerp(K.yaw, f) }, spine: { l5: 0, t12: 0, t6: 0 }, feet }, lerp(K.knee, f));
  const p = FAM.pose(sp), th = lerp(K.rot, f);
  for (const j of Object.keys(SPLIT)) p.ch[j] = Object.assign({}, p.ch[j], { rot: r1(th * SPLIT[j]) });
  p.ch.neck_c7 = Object.assign({}, p.ch.neck_c7, { rot: r1(-th * 0.25) });
  p.ch.head_c1 = Object.assign({}, p.ch.head_c1, { rot: r1(-th * 0.3) });
  p.ch.sc_r = { protract: r1(14 - 22 * f), elevate: r1(4 * f) }; p.ch.sc_l = { protract: 2, elevate: 0 };
  return p;
};
const contacts = FAM.contacts, Qm = L.Q;
// right hand: start in front of the left hip (trunk frame), end out to the right at shoulder height; both relative to the
// right shoulder in the upper-trunk frame (spine_t6), radius from reach0 to reach1
const D0 = V.norm([ENV('D0X', 0.75), ENV('D0Y', -0.85), ENV('D0Z', -0.85)]), D1 = V.norm([ENV('D1X', 0.25), ENV('D1Y', 0.02), 1]);
const R0 = ENV('RE0', 46), R1 = L.reach(10) + 7;
const slerp = require('./families/b3-chest').slerpV;
const gripAt = (f, k, W) => V.add(W.shoulder_r.p, V.scale(Qm.rot(W.spine_t6.q, slerp(D0, D1, k)), R0 + (R1 - R0) * k));
const palmAt = (f, k, W) => Qm.rot(W.spine_t6.q, V.norm([-1, -0.3 * (1 - k), 0]));
const { poses, err, names } = B.pullKeys({ N: 10, contacts, trunkAt: (f, k) => body(k), gripAt, palmAt, wPalm: 1, guess: { plane: 110, elev: 50, axial: -30, pron: 90, flex: 60 }, mirror: false, post: (q) => { q.ch.shoulder_l = { plane: 30, elev: 18, axial: 0 }; q.ch.elbow_l = { flex: 25 }; q.ch.wrist_l = { pron: 80, flex: 0, dev: 0 }; return q; } });
const keyframes = B.pullFrames(meta, names, { go: 'lift', hold: 'hold', back: 'lower', rest: 'reset' });
const ex = H.module_(meta, contacts, poses, keyframes);
const W0 = L.fk(poses.start, contacts), WN = L.fk(poses.end, contacts), g0 = EQ.gripPoint(W0, 'r').p;
// pulley on the line of the arm at the start (forward-left, about hip height)
const toward = V.norm(V.sub(g0, W0.shoulder_r.p)), A = [r1(g0[0] + toward[0] * ENV('AD', 60)), r1(ENV('AY', 92)), r1(g0[2] + toward[2] * ENV('AD', 60))];
ex.props = [EQ.cableTower(A, { offset: [6, -14] }), { id: 'handle', kind: 'cable', attachment: 'handle', anchor: A, attach: { joint: 'wrist_r' } }];
let hb = { d: 1e9 };
const rep = M.lineChecks(ex, [{ anchor: A, side: 'r' }], { planted: ['leg_r', 'leg_l'], extra: (W, pz, t) => { const g = EQ.gripPoint(W, 'r').p; for (const sid of ['abdomen', 'pelvis', 'thigh_l', 'quad_l', 'thigh_r', 'quad_r', 'chest', 'ribcage']) { const dd = EQ.pointShape(W, g, sid) - 3; if (dd < hb.d) hb = { d: +dd.toFixed(2), id: sid, t: +t.toFixed(2) }; } } });
const jump = M.jumps(ex);
M.gate(ID, rep, { jump, maxJump: 6 });
C.limits(poses);
if (M.maxErr(err) > 1.5) M.fail(ID, `grip off target ${M.maxErr(err)}`);
if (hb.d < 0) M.fail(ID, `handle into the body ${JSON.stringify(hb)}`);
const rot = (c) => c.spine_l5.rot + c.spine_t12.rot + c.spine_t6.rot, rs = rot(poses.start.ch), re = rot(poses.end.ch), d0 = G.d0;
ex.checks.measure = { name: 'kneeFlexion', min: 8, max: 22 };
const set = H.setKin(ex);
set('Trunk rotation', 'setup', `Turned ${d0(-(K.yaw[0] + rs))} toward the pulley (pelvis ${d0(-K.yaw[0])}, spine ${d0(-rs)})`); set('Trunk rotation', 'peak', `Turned ${d0(K.yaw[1] + re)} away (pelvis ${d0(K.yaw[1])}, spine ${d0(re)})`);
set('Knee flexion', 'setup', d0(H.kneeOf(W0, 'r'))); set('Knee flexion', 'peak', d0(H.kneeOf(WN, 'r')));
set('Elbow flexion', 'setup', d0(C.elbowAng(W0))); set('Elbow flexion', 'peak', d0(C.elbowAng(WN)));
const gN = EQ.gripPoint(WN, 'r').p;
set('Hand path', 'setup', `Hand in front of the left hip, ${Math.round(g0[1])} cm high; pulley ${A[1]} cm high, forward left`); set('Hand path', 'peak', `Arm long out to the right, hand ${Math.round(gN[1])} cm high (shoulder ${Math.round(WN.shoulder_r.p[1])} cm); cable clear by ${rep.lineMin} cm`);
set('Tempo', 'setup', 'Settle 0.5 s'); set('Tempo', 'peak', '1 s out, 0.4 s hold, 1.6 s back');
console.log(`${ID}: wrote ${L.write(ex)}\n  err ${M.maxErr(err)} ${JSON.stringify(rep)} hb ${JSON.stringify(hb)} jump ${JSON.stringify(jump)} g0 ${g0.map(r1)} gN ${gN.map(r1)} A ${A}`);
