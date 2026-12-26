// V Sit against Wall:
// sit on the mat with the upper back leaning on a wall (trunk about 62 degrees from the floor), hands on
// the mat beside the hips, legs straight. Lift both straight legs together to about 40 degrees from the floor into a V,
// hold it with steady breathing, then lower the heels back to the mat. The wall supports the trunk so
// the hip flexors and abdominals hold the legs. Bilateral. Seated base from author-ab-tuck.js (core-b lie pitched to the
// trunk angle, buttocks on the mat, core-a hand contacts); the wall face touches the rearmost point of the upper back.
const K = require('./families/b8-24');
const { L, V, r1, clone, both } = K;
const C = require('./families/core-b');
const CA = require('./families/core-a');
const ID = 'v-sit-against-wall';
const meta = K.meta({
  id: ID, name: 'V Sit against Wall', url: '',
  aliases: ['Wall-supported V-sit', 'Back-to-wall V hold', 'Seated straight-leg raise hold against a wall'], bodyPart: 'Waist (abdominals)', secondary: ['Hips (hip flexors)', 'Thighs (quadriceps)'], equipment: ['Body weight', 'Wall', 'Exercise mat'],
  mechanics: 'Isolation (isometric hip flexion with a supported trunk)', side: 'bilateral', cam: 'side', camPresets: { side: { yaw: -10, pitch: 8, label: 'Side' }, threeQuarter: { yaw: 40, pitch: 16, label: '3/4' } },
  muscles: { target: ['core', ...both('hip_flexors')], synergist: both('quads', 'obliques'), stabilizer: both('adductors', 'triceps') },
  act: { core: [0.1, 0.55], hip_flexors: [0.1, 0.7], quads: [0.08, 0.45], obliques: [0.08, 0.3], adductors: [0.05, 0.2], triceps: [0.05, 0.15] },
  notes: { core: 'Rectus abdominis holds the pelvis against the pull of the hip flexors (Andersson 1997).', hip_flexors: 'Lift and hold the straight legs (iliopsoas and rectus femoris).', quads: 'Keep the knees straight; rectus femoris also flexes the hip.', obliques: 'Help hold the pelvis.', adductors: 'Hold the legs together.', triceps: 'The hands steady the body on the mat.' },
  breathing: { pattern: 'Breathe out as the legs lift, then keep breathing in small breaths through the hold.', cadence: '1 s up, about 3.5 s hold, 1 s down' },
  rx: { sets: '3', reps: '4-6 lifts with a 3-10 s hold', tempo: 'Slow lift, steady hold', progression: 'Longer holds, then move away from the wall (V-sit hold)' },
  phases: [
    { id: 'setup', label: 'Sit against the wall', end: 0.8, cue: 'Sit with the upper back on the wall, hands on the mat beside the hips, legs straight in front.', w: 0.1 },
    { id: 'lift', label: 'Lift the legs', end: 1.8, breath: 'exhale', cue: 'Brace and lift both straight legs together into a V.', w: 0.85 },
    { id: 'hold', label: 'Hold the V', end: 5.3, cue: 'Hold: legs straight and together, chest tall against the wall; keep breathing.', w: 1 },
    { id: 'lower', label: 'Lower', end: 6.3, breath: 'inhale', cue: 'Lower the legs slowly to the mat.', w: 0.25 },
    { id: 'rest', label: 'Rest', end: 7.0, cue: 'Rest briefly; repeat.', w: 0.1 },
  ],
  mistakes: [['Bending the knees as the legs tire', 'Lower the legs a little but keep them straight, or bend both a little on purpose.'], ['Slumping down the wall', 'Sit tall with the upper back on the wall.'], ['Holding the breath', 'Keep breathing in small breaths.'], ['Pushing hard on the hands', 'Hands only steady you.']],
  kin: [['Trunk lean', 'Upper back on the wall, trunk about 60-65 degrees from the floor (clinical opinion)'], ['Leg angle', 'Straight legs about 35-45 degrees from the floor in the hold (V-sit; clinical opinion)'], ['Hip flexion', 'About 100-110 degrees between trunk and legs (clinical opinion)'], ['Tempo', '1 s up, about 3.5 s hold, 1 s down (clinical opinion)']],
  sources: ['andersson1997', 'escamilla2006', 'mcgill1998'],
  safety: { cautions: ['Low-back discomfort: bend the knees or lift the legs less.', 'Tight hamstrings: sit a little farther from the wall or bend the knees.'], modify: ['Knees bent (tuck V-sit).', 'One leg at a time.'], regressions: ['Seated single-leg raise against the wall.'], progressions: ['Longer hold.', 'V-sit hold away from the wall.', 'V-up.'] },
  props: [{ id: 'mat', kind: 'mat', center: [20, 0, 0], size: [170, 0.6, 70] }],
  checks: { stillJoints: ['pelvis', 'neck_c7'], plantedContacts: ['arm_r', 'arm_l'] },
});
const lie = C.lie({ kneeFlex: 0, spine: { l5: 2, t12: 2, t6: 3 }, pitch: 93 });
const P0 = lie.root.rot.pitch, TRUNK = 62;
const sitBottom = (W) => Math.min(C.bottomOf(W, 'buttock_r'), C.bottomOf(W, 'buttock_l'), C.bottomOf(W, 'pelvis'));
const leg = (p, s, [thigh, knee], P, dorsi) => { p.ch[`hip_${s}`] = { flex: r1(thigh + (P0 - P)), abd: -2, rot: 0 }; p.ch[`knee_${s}`] = { flex: knee }; p.ch[`ankle_${s}`] = { dorsi }; };
const T = clone(lie);
T.ch.spine_l5 = { rot: 0, latFlex: 0, flex: r1(lie.ch.spine_l5.flex + 1) }; T.ch.spine_t12 = { rot: 0, latFlex: 0, flex: r1(lie.ch.spine_t12.flex + 2) }; T.ch.spine_t6 = { rot: 0, latFlex: 0, flex: r1(lie.ch.spine_t6.flex + 2) };
C.neck(T, 8);
{ let lo = 0, hi = P0; for (let i = 0; i < 50; i++) { const P = (lo + hi) / 2; T.root.rot.pitch = P; if (CA.trunkFromFloor(L.fk(T)) > TRUNK) lo = P; else hi = P; } T.root.rot.pitch = r1((lo + hi) / 2); }
const P = T.root.rot.pitch;
leg(T, 'r', [3, 4], P, -15); leg(T, 'l', [3, 4], P, -15);
T.root.pos[1] = r1(T.root.pos[1] - sitBottom(L.fk(T)));
// legs resting: heels just on the mat
{ let lo = -10, hi = 10; for (let i = 0; i < 40; i++) { const th = (lo + hi) / 2, q = clone(T); leg(q, 'r', [th, 4], P, -15); if (C.bottomOf(L.fk(q), 'foot_r') > 0.3) hi = th; else lo = th; } leg(T, 'r', [r1(hi), 4], P, -15); leg(T, 'l', [r1(hi), 4], P, -15); }
const TH0 = r1(T.ch.hip_r.flex - (P0 - P));
const contacts = CA.handContacts();
const W0 = L.fk(T);
const tgt = (s) => { const Hp = W0[`hip_${s}`].p, sg = s === 'r' ? 1 : -1; return [r1(Hp[0] - 6), 2.4, r1(Hp[2] + 15 * sg)]; };
const targets = { r: tgt('r'), l: tgt('l') };
T.ch.sc_r = { protract: -2, elevate: 6 }; T.ch.sc_l = { protract: -2, elevate: 6 };
const base = CA.plantHands(T, targets, contacts);
// wall face at the rearmost point of the upper back
const BACK = ['chest', 'traps_r', 'traps_l', 'ribcage'];
const backX = (W) => Math.min(...BACK.map((id) => { const g = L.R.shapeWorld(W, L.rig.shapes.find((x) => x.id === id)); return g.kind === 'capsule' ? Math.min(g.a[0] - g.r[0], g.b[0] - g.r[1]) : g.c[0] - Math.hypot(g.axes[0][0], g.axes[1][0], g.axes[2][0]); }));
const WALL_X = r1(backX(L.fk(base, contacts)));
function legs(thigh) { const p = clone(base); leg(p, 'r', [thigh, 4], P, -18); leg(p, 'l', [thigh, 4], P, -18); return p; }
const UP = 40;
const poses = { rest: legs(TH0), l25: legs(TH0 + (UP - TH0) * 0.25), l50: legs(TH0 + (UP - TH0) * 0.5), l75: legs(TH0 + (UP - TH0) * 0.8), top: legs(UP), sag: legs(UP - 1.5) };
const ph = K.F38.phaseEnds(meta);
const keyframes = [[0, 'rest'], [ph.setup, 'rest'], [ph.setup + 0.3, 'l25'], [ph.setup + 0.55, 'l50'], [ph.setup + 0.8, 'l75'], [ph.lift, 'top'], [ph.lift + 0.9, 'sag'], [ph.lift + 1.8, 'top'], [ph.lift + 2.7, 'sag'], [ph.hold, 'top'], [ph.hold + 0.3, 'l75'], [ph.hold + 0.55, 'l50'], [ph.hold + 0.8, 'l25'], [ph.lower, 'rest'], [ph.rest, 'rest']].map(([t, pose]) => ({ t: +t.toFixed(3), pose }));
const ex = K.H.module_(meta, contacts, poses, keyframes);
ex.props.push({ id: 'wall', kind: 'wall', center: [r1(WALL_X - 5), 0, 0], size: [10, 200, 160] });
const Wr = L.fk(poses.rest, contacts), Wt = L.fk(poses.top, contacts);
const set = K.F39.setKin(ex);
set('Trunk lean', `${K.deg(CA.trunkFromFloor(Wr))} from the floor, upper back on the wall`, 'Held');
set('Leg angle', `Heels on the mat (thighs ${K.deg(TH0)})`, `${K.deg(CA.legFromFloor(Wt, 'r'))} from the floor, knees straight; heels ${Math.round(K.H.bottomOf(Wt, 'foot_r'))} cm up`);
set('Hip flexion', K.deg(poses.rest.ch.hip_r.flex), K.deg(poses.top.ch.hip_r.flex));
set('Tempo', '0.8 s set', '1 s up, 3.5 s hold with breathing settles, 1 s down');
K.done(ex, ID, { measure: 'hipFlexion', fns: { wall: (W) => backX(W) - WALL_X, foot: (W) => C.bottomOf(W, 'foot_r') } });
console.log('  trunk', CA.trunkFromFloor(Wr).toFixed(1), 'wall', WALL_X, 'pelvis x', Wr.pelvis.p[0].toFixed(1), 'TH0', TH0);
