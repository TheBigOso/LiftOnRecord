// Back Lever Tuck: a static straight-arm hold on a
// pull-up bar: hanging face down under the bar with the trunk level, knees tucked to the chest, arms straight behind the
// body. From a tilted start (hips about 20 degrees higher than the shoulders, reached from an inverted hang) the
// athlete slowly lowers the hips until the trunk is level, holds about 3 s, and lifts back out. Built directly: the body
// turns rigidly about the hands (root pitch -110 to -90 degrees, the root shifted each key so both grip points stay
// exactly on the bar; keys every 2.5 degrees). The arms are solved once onto the bar (overhand, bar along the hands) at
// the rig's shoulder-plane limit (-60 degrees: a grip somewhat wider than the shoulders, since the rig cannot put the arms
// straight back) and mirrored. Bilateral.
const L = require('./lib');
const { R, V, r1, clone } = L;
const H = require('./families/hips');
const C = require('./families/eq-cable');
const EQ = require('./families/equip');
const G = require('./families/gear-g3lower');
const G3 = require('./families/gear-g3m');
const B7 = require('./families/b7-01');
const PH = [['setup', 'Tucked, hips above the bar line', 0, 0.8, 'natural'], ['lower', 'Lower the hips to level', 0.8, 2.4, 'inhale'], ['hold', 'Hold the tuck back lever', 2.4, 5.4, 'hold'], ['lift', 'Lift back out', 5.4, 6.4, 'exhale'], ['reset', 'Reset', 6.4, 7.0, 'natural']];
const D = 7.0;
const meta = B7.metaFrom({
  id: 'back-lever-tuck', name: 'Back Lever Tuck', base: 'l-sit',
  url: '',
  aliases: ['Tuck back lever', 'Tucked back lever hold', 'Back lever progression (tuck)'],
  set: {
    'exercise.bodyPart': 'Back', 'exercise.secondaryBodyParts': ['Shoulders', 'Core', 'Biceps (straight-arm)'],
    'exercise.equipment': ['Pull-up bar (or rings)'], 'exercise.difficulty': 'Advanced', 'exercise.mechanics': 'Isometric (straight-arm hold)', 'exercise.plane': 'Sagittal',
    'exercise.muscles': { target: ['lats_r', 'lats_l', 'post_deltoid_r', 'post_deltoid_l'], synergist: ['rhomboids_midtrap_r', 'rhomboids_midtrap_l', 'biceps_r', 'biceps_l', 'pec_r', 'pec_l', 'spinal_extensors_r', 'spinal_extensors_l'], stabilizer: ['core', 'forearm_flexors_r', 'forearm_flexors_l', 'glute_max_r', 'glute_max_l', 'triceps_r', 'triceps_l'] },
    'exercise.muscleNotes': { lats_r: 'Hold the straight arms down against the body\'s weight behind the shoulders.', lats_l: 'Hold the straight arms down against the body\'s weight behind the shoulders.', post_deltoid_r: 'Holds the shoulder in extension.', post_deltoid_l: 'Holds the shoulder in extension.', biceps_r: 'Loaded at the front of the straight elbow and shoulder; build up slowly.', biceps_l: 'Loaded at the front of the straight elbow and shoulder; build up slowly.', core: 'Keeps the trunk level and the back flat.', spinal_extensors_r: 'Keep the back from rounding.', spinal_extensors_l: 'Keep the back from rounding.' },
    'exercise.breathing': { pattern: 'Breathe in on the way down, keep breathing shallowly in the hold, breathe out as you lift out.', cadence: 'About 1.5 s down, 3 s hold, 1 s out' },
    'exercise.prescription': { sets: '3-6', reps: '1 hold per set', tempo: 'Hold 3-10 s, build toward 15-20 s', frequency: '2-3 times a week', progression: 'Tuck back lever, then advanced tuck (hips open), then one leg straight, then straddle and full back lever', load: 'Body weight; the tighter the tuck, the easier the hold.', effort: 'Stop the hold before the back rounds or the arms bend' },
    'exercise.safety': { cautions: ['Stop if sharp pain in the front of the shoulder or the elbow, numbness or tingling occurs.', 'The straight-arm position strains the biceps tendon and the front of the shoulder: build up hold time over weeks and warm up the shoulders first (clinical opinion).', 'Use a bar low enough to step down safely, with a mat underneath.', 'Muscle glow colours and activation curves are illustrative, not measured EMG.'], modify: ['Shoulder discomfort: hold higher (hips above level) and shorten the hold.', 'Not ready: practise German hangs and skin-the-cat to build the shoulder range.'], regressions: ['Skin-the-cat to a German hang.', 'Hips-high tuck hold.'], progressions: ['Advanced tuck back lever (back flat, hips open).', 'Straddle back lever.'] },
    timeline: { duration: D, fps: 60, loop: true, interpolation: 'monotoneCubic', phases: PH.map(([id, label, start, end, breath], i) => ({ id, label, start, end, breath, cue: `c${i + 1}` })) },
    'exercise.cues': [
      { id: 'c1', phase: 'setup', text: 'From an inverted tuck hang under the bar (overhand grip, arms straight), let the hips start to come down behind the hands, knees tucked to the chest.' },
      { id: 'c2', phase: 'lower', text: 'Slowly lower the hips until the trunk is level and facing the floor; arms stay straight, shoulders pressed down.' },
      { id: 'c3', phase: 'hold', text: 'Hold with the back flat, knees tucked, arms locked straight; breathe shallowly.' },
      { id: 'c4', phase: 'lift', text: 'Breathe out and lift the hips back up to come out of the hold.' },
      { id: 'c5', phase: 'reset', text: 'Return to the inverted hang or step down; rest before the next hold.' },
    ],
    'exercise.mistakes': [{ id: 'm1', mistake: 'Bending the arms', fix: 'Lock the elbows; a bent-arm hold is a different, easier exercise.' }, { id: 'm2', mistake: 'Rounding the back with the hips sagging', fix: 'Squeeze the glutes and keep the trunk level.' }, { id: 'm3', mistake: 'Holding too long too soon', fix: 'Short holds, many sets; add time gradually.' }, { id: 'm4', mistake: 'Shrugging the shoulders to the ears', fix: 'Press the shoulders down away from the ears.' }],
    guides: [], 'checks.plantedContacts': [], 'checks.measure': { name: 'hipFlexion', min: 0, max: 0 },
  },
  kin: [['Trunk', 'Level and facing the floor in the hold (common coaching)'], ['Shoulder extension', 'Arms straight behind the trunk, about 40-50 degrees from it (common coaching)'], ['Elbow', 'Locked straight (common coaching)'], ['Tuck', 'Knees pulled to the chest; opening the hips makes it harder (common coaching)'], ['Tempo', 'Slow entry, 3-10 s hold (common coaching)']],
});
// activation: a ramp into the hold
const lv = { target: 0.8, synergist: 0.45, stabilizer: 0.3 };
meta.activation = {};
for (const cls of ['target', 'synergist', 'stabilizer']) for (const m of meta.exercise.muscles[cls]) { const k = lv[cls]; meta.activation[m] = [[0, +(k * 0.6).toFixed(2)], [0.8, +(k * 0.65).toFixed(2)], [2.4, k], [5.4, k], [6.4, +(k * 0.6).toFixed(2)], [D, +(k * 0.6).toFixed(2)]]; }
const BAR_H = 205;
const st = L.POSES.standing();
function body(pitch) {
  const p = clone(st.pose); delete p.ik;
  p.root.pos = [0, 100, 0]; p.root.rot = { pitch };
  for (const j of ['spine_l5', 'spine_t12', 'spine_t6']) p.ch[j] = { rot: 0, flex: 2, latFlex: 0 };
  p.ch.neck_c7 = { rot: 0, flex: -6 }; p.ch.head_c1 = { rot: 0, flex: -10 };
  p.ch.sc_r = { protract: -6, elevate: -8 }; p.ch.sc_l = clone(p.ch.sc_r);
  for (const s of ['r', 'l']) { p.ch[`hip_${s}`] = { flex: 125, abd: 8, rot: 0 }; p.ch[`knee_${s}`] = { flex: 135 }; p.ch[`ankle_${s}`] = { dorsi: -30 }; }
  return p;
}
// arms: one solve at the hold (pitch -90): straight arm at the plane limit, grip axis along z
const P0 = body(-90);
P0.ch.shoulder_r = { plane: -58, elev: 45, axial: 0 }; P0.ch.elbow_r = { flex: 2 }; P0.ch.wrist_r = { pron: 90, flex: 0, dev: 0 };
const g0 = EQ.gripPoint(L.fk(P0), 'r', G.GRIP).p;
let A = G.armTo(P0, 'r', [g0[0], g0[1], g0[2]], { axis: [0, 0, 1], elbow: L.fk(P0).elbow_r.p, elbowW: 1.2, guesses: [[-58, 45, 0, 2, 0], [-58, 45, 90, 2, 90], [-58, 45, -90, 2, 90], [-58, 45, 180, 2, 90]] });
const gripErr = A.__err; delete A.__err;
A = C.mirrorArm(A);
const arms = {}; for (const s of ['r', 'l']) for (const j of ['shoulder', 'elbow', 'wrist']) arms[`${j}_${s}`] = clone(A.ch[`${j}_${s}`]);
const gR = EQ.gripPoint(L.fk(A), 'r', G.GRIP).p, gL = EQ.gripPoint(L.fk(A), 'l', G.GRIP).p;
const GZ = r1((gR[2] - gL[2]) / 2), target = [0, BAR_H, 0];
const PB = EQ.pullupBar({ height: BAR_H, width: Math.max(120, 2 * GZ + 40) });
function at(pitch) {
  const p = body(pitch); Object.assign(p.ch, clone(arms));
  const W = L.fk(p), m = V.scale(V.add(EQ.gripPoint(W, 'r', G.GRIP).p, EQ.gripPoint(W, 'l', G.GRIP).p), 0.5);
  p.root.pos = V.add(p.root.pos, V.sub([PB.bar.c[0], BAR_H, 0], m)).map((v) => +v.toFixed(3));
  return p;
}
const poses = {}, keyframes = [];
const P_START = -110, P_HOLD = -90, steps = 8;
const keyAt = (name, pitch) => { poses[name] = at(pitch); return name; };
keyframes.push({ t: 0, pose: keyAt('start', P_START) }, { t: 0.8, pose: 'start' });
for (let i = 1; i < steps; i++) { const f = i / steps, e = f * f * (3 - 2 * f); keyframes.push({ t: +(0.8 + 1.6 * f).toFixed(3), pose: keyAt(`d${i}`, r1(P_START + (P_HOLD - P_START) * e)) }); }
keyframes.push({ t: 2.4, pose: keyAt('hold', P_HOLD) }, { t: 5.4, pose: 'hold' });
for (let i = 1; i < steps; i++) { const f = i / steps, e = f * f * (3 - 2 * f); keyframes.push({ t: +(5.4 + 1.0 * f).toFixed(3), pose: keyAt(`u${i}`, r1(P_HOLD + (P_START - P_HOLD) * e)) }); }
keyframes.push({ t: 6.4, pose: 'start' }, { t: D, pose: 'start' });
const ex = H.module_(meta, [], poses, keyframes);
ex.props = [PB.prop];
// checks: grips on the bar over the loop, body clear of the bar, floor
const tl = R.buildTimeline(ex); let off = 0, clear = { d: 1e9 }, floor = 1e9;
for (let i = 0; i <= 700; i++) { const t = (i / 700) * D, W = R.evalPose(L.rig, tl.pose(t), []);
  for (const s of ['r', 'l']) { const g = EQ.gripPoint(W, s, G.GRIP).p; off = Math.max(off, Math.hypot(g[0] - PB.bar.c[0], g[1] - BAR_H)); }
  const c = EQ.segmentClear(W, V.sub(PB.bar.c, [0, 0, 60]), V.add(PB.bar.c, [0, 0, 60]), PB.bar.r, { skip: /^(hand|thumb)_/, n: 24 }); if (c.d < clear.d) clear = Object.assign(c, { t: +t.toFixed(2) });
  floor = Math.min(floor, L.shapeMinY(W).y); }
const Wh = L.fk(poses.hold), hipF = poses.hold.ch.hip_r.flex;
ex.checks.measure = { name: 'hipFlexion', min: Math.floor(hipF - 10), max: Math.ceil(hipF + 10) };
const set = H.setKin(ex), d = G3.deg, lean = (W) => V.angle(V.sub(W.neck_c7.p, W.pelvis.p), [1, 0, 0]);
set('Trunk', 'setup', `Hips ${Math.abs(P_START - P_HOLD)}° above level`); set('Trunk', 'peak', `Level in the hold (trunk line ${d(lean(Wh))} from horizontal)`);
set('Shoulder extension', 'setup', `Arms ${d(V.angle(V.sub(Wh.wrist_r.p, Wh.shoulder_r.p), V.sub(Wh.pelvis.p, Wh.neck_c7.p)))} from the trunk line`); set('Shoulder extension', 'peak', `Grip points ${r1(2 * GZ)} cm apart (shoulder plane ${d(arms.shoulder_r.plane)}, the rig limit)`);
set('Elbow', 'setup', `${d(C.elbowAng(Wh))} (straight)`); set('Elbow', 'peak', 'Unchanged');
set('Tuck', 'setup', `Hips ${d(hipF)}, knees ${d(poses.hold.ch.knee_r.flex)}`); set('Tuck', 'peak', 'Unchanged');
set('Tempo', 'setup', '0.8 s start, 1.6 s down'); set('Tempo', 'peak', '3 s hold, 1 s out');
G3.fillDash(ex);
C.limits(ex.poses);
console.log(`Back Lever Tuck: wrote ${L.write(ex)}\n  arms ${JSON.stringify(arms.shoulder_r)} elbow ${arms.elbow_r.flex} wrist ${JSON.stringify(arms.wrist_r)} gripErr ${gripErr.toFixed(2)} GZ ${GZ}\n  gripOff ${off.toFixed(2)} clear ${JSON.stringify(clear)} floor ${floor.toFixed(1)}`);
if (off > 0.6) { console.error('FAIL: hands off the bar'); process.exitCode = 1; }
if (clear.d < 0.5) { console.error('FAIL: body through the bar'); process.exitCode = 1; }
if (floor < 1) { console.error('FAIL: body on the floor'); process.exitCode = 1; }
