// Single Leg Heel Touch Squat:
// bodyweight step-down heel tap. Stand on an 18 cm box near its front edge, arms reaching forward. Shift onto the right
// foot, then bend the right knee slowly while the left foot reaches forward over the edge and down until its heel lightly
// touches the floor in front of the box; straighten the right leg and bring the left foot back onto the box. The right
// foot stays planted; the centre of mass stays over it. Authored right leg working (the player mirrors). Same solve as
// author-dumbbell-step-down.js (single.js) with the arms forward instead of dumbbells.
const L = require('./lib');
const { r1, clone } = L;
const { makeSingle, com, dorsiOf } = require('./families/single');
const H = require('./families/hips');
const B = require('./families/b3-legs');
const K = require('./families/b4-squats2');
const F7 = require('./families/b7-22');
const ID = 'single-leg-heel-touch-squat';
const meta = F7.meta({
  id: ID, name: 'Single Leg Heel Touch Squat', url: '',
  aliases: ['Step-down heel tap', 'Single-leg heel tap squat', 'Bodyweight step-down'], bodyPart: 'Hips and thighs (quadriceps, glutes)', secondary: ['Glutes (gluteus medius)', 'Hamstrings', 'Calves and ankle stabilisers', 'Core'],
  equipment: ['Box or step'], difficulty: 'Beginner', mechanics: 'Compound (single-leg knee and hip flexion and extension)', plane: 'Sagittal', side: 'right', cam: 'threeQuarter',
  muscles: { target: ['quads_r', 'glute_max_r'], synergist: ['glute_med_r', 'hamstrings_r', 'calves_r'], stabilizer: ['core', 'adductors_r', 'obliques_r', 'obliques_l', 'ant_deltoid_r', 'ant_deltoid_l'], lengthened: [] },
  notes: { quads_r: 'Control the knee bend as the other heel reaches the floor (Boren 2011: step-down style exercises load the hip and thigh).', glute_max_r: 'Extends the hip to stand back up (Boren 2011).', glute_med_r: 'Keeps the pelvis level and the knee over the foot (Boren 2011).', hamstrings_r: 'Help control the hip (clinical opinion).', calves_r: 'Balance on the box (clinical opinion).', core: 'Holds the trunk steady over one foot (clinical opinion).', adductors_r: 'Steady the stance hip (clinical opinion).', obliques_r: 'Keep the pelvis level (clinical opinion).', obliques_l: 'Keep the pelvis level (clinical opinion).', ant_deltoid_r: 'Hold the arms forward for balance (clinical opinion).', ant_deltoid_l: 'Hold the arms forward for balance (clinical opinion).' },
  breathing: { pattern: 'Breathe in on the way down, breathe out as you stand.', cadence: 'About 2 s down, 1 s up' },
  rx: { sets: '2-3', reps: '8-12 per leg', tempo: '2-0-1-1', rest: '60 s', load: 'Bodyweight', progression: 'Higher box, then hold dumbbells' },
  phases: [
    { id: 'setup', label: 'Stand on the box', end: 0.8, cue: 'Stand on the box near its front edge, arms forward.', w: 0.2 },
    { id: 'shift', label: 'Shift', end: 1.2, cue: 'Shift onto the right foot.', w: 0.4 },
    { id: 'lower', label: 'Lower', end: 3.2, breath: 'inhale', cue: 'Bend the right knee slowly; the left foot reaches forward and down.', w: 1 },
    { id: 'tap', label: 'Heel tap', end: 3.4, cue: 'Lightly touch the left heel to the floor; no weight on it.', w: 1 },
    { id: 'rise', label: 'Stand', end: 4.6, breath: 'exhale', cue: 'Straighten the right leg and bring the left foot back onto the box.', w: 0.5 },
    { id: 'reset', label: 'Reset', end: 6.0, cue: 'Stand tall on both feet.', w: 0.2 },
  ],
  mistakes: [['Knee collapsing inward', 'Keep the stance knee over the middle toes.'], ['Dropping onto the tapping heel', 'Only touch the floor; keep the weight on the box leg.'], ['Hip hiking', 'Keep the pelvis level.'], ['Pushing off the floor foot', 'Stand up with the box leg only.']],
  kin: [['Box height', 'About 15-25 cm (clinical opinion)', []], ['Standing knee flexion', 'Near straight to about 60-90 degrees at the tap (clinical opinion)', []], ['Standing hip', 'Pelvis level (clinical opinion)', []], ['Trunk inclination', 'A little forward lean (clinical opinion)', []], ['Free foot', 'Heel taps the floor in front of the box (clinical opinion)', []], ['Tempo', 'About 2 s down, 1 s up (clinical opinion)', []]],
  safety: { cautions: ['Use a stable box that cannot slide (clinical opinion).', 'Knee pain: use a lower box.'], modify: ['Lower box.', 'Hold a support.'], regressions: ['Partial range step-down.', 'Bodyweight squat.'], progressions: ['Higher box.', 'Dumbbell step-down.'] },
  act: { quads_r: [0.1, 0.7], glute_max_r: [0.05, 0.5], glute_med_r: [0.2, 0.55], hamstrings_r: [0.05, 0.3], calves_r: [0.15, 0.35], core: [0.15, 0.3], adductors_r: [0.05, 0.25], obliques_r: [0.1, 0.25], obliques_l: [0.1, 0.25], ant_deltoid_r: [0.1, 0.15], ant_deltoid_l: [0.1, 0.15] },
  cite: ['boren2011'],
  guides: [{ id: 'kneePath', kind: 'path', joint: 'knee_r', from: 1.2, to: 3.2, label: 'Knee tracks over the foot' }],
  checks: { plantedContacts: ['leg_r'], stillJoints: ['ankle_r', 'toe_r'] },
});
meta.checks.measure = { name: 'kneeFlexion', min: 60, max: 100 };

const F = makeSingle({ toe: 6, half: 9 });
const BOX_H = +(process.env.BH ?? 18), EDGE = +(process.env.EDGE ?? 17);  // box top; its front edge 17 cm in front of the right ankle (toes just at the edge)
const LIFT = BOX_H + +(process.env.MESH_DZ ?? 0);  // ankle lift for a foot on the box (skinned sole on the box top)
const box = { id: 'box', kind: 'box', center: [EDGE - 22.5, 0, 0], size: [45, BOX_H, 40] };
const fl = (x, z, o = {}) => Object.assign({ c: 'flat', x, z }, o);
const ON_R = fl(0, 9, { lift: LIFT }), ON_L = fl(0, -9, { lift: LIFT });
const hang = (p) => F.armsForward(p);
const sp = (root, pitch, feet, spine = { l5: -2, t12: 0, t6: 0 }) => ({ root, pitch, spine, feet, arms: hang });
const CX = 4, CZ = 9;                              // centre of mass over the middle of the right foot
const tall = (lf, knee = 4, pitch = -2) => F.balanceTall(sp([0, 88 + LIFT, 6], pitch, { r: ON_R, l: lf }), { knee, cx: CX, cz: CZ });
const bent = (lf, knee, pitch) => F.balance(sp([-6, 80 + LIFT, 8], pitch, { r: ON_R, l: lf }), { knee, cx: CX, cz: CZ });
// both feet on the box: centre of mass between the feet
const standOn = () => { let s = sp([-2, 88 + LIFT, 0], 0, { r: ON_R, l: ON_L }, { l5: 0, t12: 0, t6: 0 });
  for (let i = 0; i < 6; i++) { s = F.rootY(s, 4); s.root[0] = r1(s.root[0] - (com(F.fk(F.pose(s)))[0] - CX)); } return F.rootY(s, 4); };
// heel tap: left foot toes up 20 degrees, the heel (lowest point of the foot) 0.3 cm over the floor just in front of
// the box edge (12 cm, so the rig v2 foot and shank clear the box front; ankle target from H.heelRaise); the right knee is found by bisection so the left leg (nearly straight,
// about 6 degrees) just reaches it
const TAP_PITCH = -20, TAP_Z = -8, HEEL_X = EDGE + +(process.env.HX ?? 16);
// ankle target for the toes-up foot: the lowest point of the foot shape 0.3 cm over the floor at x = HEEL_X
const heelC = H.legC('l', { rot: H.footQ(TAP_PITCH, 6), id: 'heel_l' });
const TAP = (() => {
  const res = (x) => { const p = clone(F.st.pose); p.root.pos = [HEEL_X, 70, 0]; p.ik = { heel_l: { target: [x[0], x[1], TAP_Z], weight: 1 } }; const lp = H.lowPoint(L.fk(p, [heelC]), 'foot_l'); return [(lp[0] - HEEL_X) * 3, (lp[1] - 0.3) * 3]; };
  const x = L.R.solveLM([HEEL_X + 2, 7], res, { iters: 200 }).x;
  return { target: [r1(x[0]), r1(x[1]), TAP_Z] };
})();
const TH = L.V.len(L.rig.byId.knee_r.offset), SH = L.V.len(L.rig.byId.ankle_r.offset);   // rig v2 thigh and shank
const legReach = (kn) => Math.sqrt(TH * TH + SH * SH + 2 * TH * SH * Math.cos(kn * Math.PI / 180));
const tapPitch = (k) => -22 - (k - 40) * 0.25;   // rig v2: a little more trunk lean keeps the stance ankle inside its dorsiflexion limit (35)
// the swinging left foot spec while the heel is near the floor (its channels are refitted to the toes-up foot below)
const tapFoot = () => fl(TAP.target[0], TAP_Z, { lift: r1(TAP.target[1] - L.ANKLE_H + 2), w: 0, pitch: TAP_PITCH });
function tapSpec() {
  let lo = 20, hi = 110, k = 60;
  for (let i = 0; i < 24; i++) {
    k = (lo + hi) / 2; const W = F.fk(F.build(bent(tapFoot(), k, tapPitch(k))));
    if (L.V.len(L.V.sub(W.hip_l.p, TAP.target)) < legReach(8)) hi = k; else lo = k; // left leg reaches with the knee bent about 8 degrees
  }
  return bent(tapFoot(), r1((lo + hi) / 2), tapPitch((lo + hi) / 2));
}
const heelFit = (p) => H.fitLeg(p, 'l', heelC, TAP.target, { rot: 0, abd: 0 });
const S = {};
S.stand = standOn();
S.shift = tall(fl(3, -8, { lift: LIFT + 2, w: 0, pitch: 4 }), 5, -3);
S.over = tall(fl(15, -8, { lift: LIFT + 4, w: 0, pitch: 2 }), 14, -7);        // left toes past the edge, foot above the box top
S.edge = tall(fl(28, -8, { lift: LIFT + 2, w: 0, pitch: -6 }), 26, -10);       // heel past the edge before the foot drops

S.tap = tapSpec();
const kTap = F.kneeOf(F.fk(F.pose(S.tap)), 'r');
S.past = bent(fl(TAP.target[0] + 1, -8, { lift: LIFT * 0.45, w: 0, pitch: -14 }), r1(kTap * 0.62), tapPitch(kTap * 0.62));
S.clearR = tall(fl(28, -8, { lift: LIFT + 3, w: 0, pitch: -4 }), 24, -9);     // on the way up the foot rises in front of the edge first
S.r60 = bent(fl(TAP.target[0] + 1, -8, { lift: LIFT * 0.4, w: 0, pitch: -12 }), r1(kTap * 0.6), tapPitch(kTap * 0.6));
S.back = tall(fl(10, -8, { lift: LIFT + 3.5, w: 0, pitch: 4 }), 8, -4);
S.preLand = tall(fl(1, -9, { lift: LIFT + 1.8, w: 0, pitch: 0 }), 4, -1);
const poses = {};
for (const [k, s] of Object.entries(S)) poses[k] = F.pose(s);
poses.land = clone(poses.stand);
poses.tap = heelFit(poses.tap);
poses.tapHold = heelFit(F.pose(Object.assign(clone(S.tap), { arms: S.tap.arms, root: [S.tap.root[0], r1(S.tap.root[1] - 0.2), S.tap.root[2]] })));
const keyframes = [{ t: 0, pose: 'stand' }, { t: 0.8, pose: 'stand' }, { t: 1.2, pose: 'shift' }, { t: 1.65, pose: 'over' }, { t: 2.1, pose: 'edge' }, { t: 2.65, pose: 'past' }, { t: 3.2, pose: 'tap' },
  { t: 3.3, pose: 'tapHold' }, { t: 3.4, pose: 'tap' }, { t: 3.75, pose: 'r60' }, { t: 4.05, pose: 'clearR' }, { t: 4.3, pose: 'back' }, { t: 4.5, pose: 'preLand' }, { t: 4.6, pose: 'land' }, { t: 6.0, pose: 'stand' }];
const ex = { schemaVersion: '1.0.0', rig: { ref: L.rigDef.rigId }, exercise: clone(meta.exercise), camera: meta.camera, props: [box], contacts: F.contacts,
  timeline: meta.timeline, poses, keyframes, activation: meta.activation, guides: meta.guides, checks: meta.checks };

// the free foot must stay out of the box: lowest point of the left foot shape over the box footprint vs the box top
let footBox = 1e9, footBoxAt = null;
const rep = K.scan(ex, { planted: ['leg_r'], box: { center: box.center, size: box.size }, probe: (W, pz, t) => {
  if (t < 0.85 || t > 4.55) return;
  const g = L.R.shapeWorld(W, L.rig.shapes.find((s) => s.id === 'foot_l'));
  for (let a = -1; a <= 1; a += 0.1) { const pnt = L.V.add(g.c, L.V.scale(g.axes[0], a)); if (pnt[0] < EDGE) { const d = pnt[1] - Math.hypot(g.axes[0][1], g.axes[1][1], g.axes[2][1]) * 0 - 3.6 - BOX_H; if (d < footBox) { footBox = d; footBoxAt = +t.toFixed(2); } } }
} });
// free shank and foot shapes vs the box (rig shapes = what the viewer draws): surface samples, box distance
let legBox = 1e9, legBoxAt = null;
{ const lo = [box.center[0] - box.size[0] / 2, 0, box.center[2] - box.size[2] / 2], hi = [box.center[0] + box.size[0] / 2, BOX_H, box.center[2] + box.size[2] / 2], tl = L.R.buildTimeline(ex), V = L.V;
  for (let i = 0; i <= 400; i++) { const t = (meta.timeline.duration * i) / 400; if (t < 0.9 || t > 4.55) continue; const W = L.R.evalPose(L.rig, tl.pose(t), ex.contacts);
    for (const s of L.rig.shapes.filter((x) => x.id === 'foot_l' || x.id === 'shank_l')) { const g = L.R.shapeWorld(W, s), pts = [];
      if (g.kind === 'capsule') for (let k = 0; k <= 10; k++) pts.push([V.add(g.a, V.scale(V.sub(g.b, g.a), k / 10)), g.r[0] + ((g.r[1] - g.r[0]) * k) / 10]);
      else for (let a = 0; a < 16; a++) for (let b = -3; b <= 3; b++) { const th = (a / 16) * 2 * Math.PI, ph = (b / 3) * (Math.PI / 2); pts.push([V.add(g.c, V.add(V.scale(g.axes[0], Math.cos(ph) * Math.cos(th)), V.add(V.scale(g.axes[1], Math.cos(ph) * Math.sin(th)), V.scale(g.axes[2], Math.sin(ph))))), 0]); }
      for (const [q, r] of pts) { const d = Math.max(...[0, 1, 2].map((k) => Math.max(lo[k] - q[k], q[k] - hi[k]))) - r; if (d < legBox) { legBox = d; legBoxAt = [s.id, +t.toFixed(2)]; } } } } }
const Ws = F.fk(poses.stand), Wt = F.fk(poses.tap);
const set = (p, f, v) => { const k = ex.exercise.kinematics.find((x) => x.measure.startsWith(p)); if (k) k[f] = v; };
set('Box height', 'setup', `${BOX_H} cm box, right toes about 2 cm from its front edge`); set('Box height', 'peak', 'Right foot stays flat on the box');
set('Standing knee flexion', 'setup', `≈${Math.round(F.kneeOf(Ws, 'r'))}°`); set('Standing knee flexion', 'peak', `≈${Math.round(kTap)}° at the heel tap (ankle dorsiflexion ≈${Math.round(dorsiOf(Wt, 'r'))}°)`);
set('Standing hip', 'setup', `flexion ≈${Math.round(poses.stand.ch.hip_r.flex)}°`); set('Standing hip', 'peak', `flexion ≈${Math.round(poses.tap.ch.hip_r.flex)}° at the tap (joint channel), pelvis level`);
set('Trunk inclination', 'setup', `≈${Math.round(F.trunkLean(Ws))}°`); set('Trunk inclination', 'peak', `≈${Math.round(F.trunkLean(Wt))}° forward at the tap`);
set('Free foot', 'setup', 'On the box beside the right'); set('Free foot', 'peak', `Heel touches the floor ${HEEL_X - EDGE} cm in front of the box edge, toes up ${-TAP_PITCH}°`);
set('Tempo', 'setup', 'Stand 0.8 s'); set('Tempo', 'peak', 'Shift 0.4 s, 2.0 s down, 0.2 s tap, 1.2 s up, 1.4 s on both feet');
const c = (k) => com(F.fk(poses[k])).map(Math.round);
console.log(`Single Leg Heel Touch Squat: wrote ${L.write(ex)} kneeTap ${r1(kTap)} tap ${TAP.target}\n  ${JSON.stringify(rep)}\n  footOverBox ${r1(footBox)} at ${footBoxAt} legBox ${r1(legBox)} ${legBoxAt} com stand ${c('stand')} tap ${c('tap')}`);
K.gate(ID, rep, { maxJump: 6 });
{ const v = require('./families/b7-22').peakOf(ex, (W) => F.kneeOf(W, 'r')); ex.checks.measure = { name: 'kneeFlexion', min: Math.floor(v - 6), max: Math.ceil(v + 4) }; L.write(ex); console.log('  measure', JSON.stringify(ex.checks.measure)); }
if (footBox < 0 || legBox < -0.3) { console.error('FAIL: free foot passes through the box'); process.exitCode = 1; }
