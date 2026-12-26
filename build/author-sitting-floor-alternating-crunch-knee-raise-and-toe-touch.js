// Sitting Floor Alternating Crunch Knee Raise and Toe Touch:
// sitting on the mat balanced on the buttocks, trunk leaning back about 40 degrees, knees
// bent with the feet flat, arms reaching forward. Draw the right knee in toward the chest as the trunk curls in and both
// hands touch the knee (crunch knee raise); then straighten the right leg up and reach both hands to the right toes (toe
// touch); bend the knee back in and set the foot down. Then the left leg. The planted foot keeps its floor contact; the
// working leg is released (contact weight 0) and channel-driven. Base: b7-38 seat (pelvis rolled back, feet planted).
const F = require('./families/b7-38');
const { L, V, r1, clone, CB } = F;
const F7 = require('./families/b7-22');
const F39 = require('./families/b7-39');
const K = require('./families/b8-52');
const ID = 'sitting-floor-alternating-crunch-knee-raise-and-toe-touch';
const meta = F7.meta({
  id: ID, name: 'Sitting Floor Alternating Crunch Knee Raise and Toe Touch', url: K.GV(22741, ID),
  aliases: ['Seated knee tuck to toe reach, alternating', 'Lean-back knee raise and single-leg toe touch', 'Seated alternating tuck and reach'], bodyPart: 'Waist (abdominals)', secondary: ['Hips (hip flexors)', 'Thighs (quadriceps)'],
  equipment: ['Body weight', 'Exercise mat'], difficulty: 'Intermediate', mechanics: 'Compound (trunk flexion with single-leg hip flexion and knee extension, balanced on the buttocks)', plane: 'Sagittal', side: 'bilateral', cam: 'threeQuarter',
  camPresets: { threeQuarter: { yaw: 40, pitch: 14, label: '3/4' }, side: { yaw: 0, pitch: 6, label: 'Side' } },
  muscles: { target: ['core', ...F7.both('hip_flexors')], synergist: F7.both('quads', 'obliques', 'ant_deltoid'), stabilizer: F7.both('spinal_extensors'), lengthened: F7.both('hamstrings') },
  notes: { core: 'Rectus abdominis holds the lean-back balance and curls the trunk toward the knee (Escamilla 2006).', hip_flexors_r: 'Raise the knee and hold the straight leg up (clinical opinion).', hip_flexors_l: 'Raise the knee and hold the straight leg up (clinical opinion).', quads_r: 'Straighten the knee for the toe touch (clinical opinion).', quads_l: 'Straighten the knee for the toe touch (clinical opinion).', hamstrings_r: 'Lengthen as the leg straightens up (clinical opinion).', hamstrings_l: 'Lengthen as the leg straightens up (clinical opinion).' },
  breathing: { pattern: 'Breathe out on the knee raise and the toe touch, in as the foot goes back down.', cadence: 'About 2.4 s per leg' },
  rx: { sets: '2-3', reps: '6-10 per side', tempo: 'Controlled', rest: '45-60 s', load: 'Bodyweight', progression: 'Keep the resting foot just off the floor' },
  phases: [
    { id: 'setup', label: 'Lean back', end: 0.6, cue: 'Sit tall, lean back on the buttocks, feet flat, arms reaching forward.', w: 0.4 },
    { id: 'kneeR', label: 'Right knee in', end: 1.3, breath: 'exhale', cue: 'Draw the right knee in and curl in to touch it with both hands.', w: 0.8 },
    { id: 'toeR', label: 'Right toe touch', end: 2.1, breath: 'exhale', cue: 'Straighten the right leg up and reach both hands to the toes.', w: 1 },
    { id: 'downR', label: 'Foot down', end: 3.0, breath: 'inhale', cue: 'Bend the knee back in and set the foot down.', w: 0.4 },
    { id: 'kneeL', label: 'Left knee in', end: 3.7, breath: 'exhale', cue: 'Draw the left knee in and curl in to touch it with both hands.', w: 0.8 },
    { id: 'toeL', label: 'Left toe touch', end: 4.5, breath: 'exhale', cue: 'Straighten the left leg up and reach both hands to the toes.', w: 1 },
    { id: 'downL', label: 'Foot down', end: 5.4, breath: 'inhale', cue: 'Bend the knee back in, set the foot down and keep alternating.', w: 0.4 },
  ],
  mistakes: [['Rounding into a slump', 'Keep the chest lifted; curl from the ribs.'], ['Falling back', 'Brace the abs; lean back only as far as you can hold.'], ['Bending the knee for the toe touch', 'Straighten the leg as much as the hamstrings allow; reach the shin if needed.']],
  kin: [['Trunk lean', 'About 35-45 degrees back from vertical, balanced on the buttocks (clinical opinion)', []], ['Knee raise', 'Knee drawn in toward the chest, both hands on the knee (clinical opinion)', ['escamilla2006']], ['Toe touch', 'Leg straight and raised; hands reach the toes (clinical opinion)', []], ['Tempo', 'About 0.7 s knee in, 0.8 s toe touch, 0.9 s down per leg (clinical opinion)', []]],
  safety: { cautions: ['Low-back pain: sit more upright and keep the reach small.', 'Tight hamstrings: keep a slight bend in the knee for the toe touch.'], modify: ['Hands on the floor behind for support.'], regressions: ['Seated knee raise.'], progressions: ['Resting foot off the floor.', 'V-up toe touch.'] },
  act: Object.assign({ core: [0.25, 0.6] }, F7.act2({ hip_flexors: [0.2, 0.5], quads: [0.05, 0.35], obliques: [0.1, 0.3], ant_deltoid: [0.1, 0.25], spinal_extensors: [0.1, 0.2], hamstrings: [0.02, 0.06] })),
  cite: ['escamilla2006'],
  props: [{ id: 'mat', kind: 'mat', center: [0, 0, 0], size: [190, 0.6, 70] }],
  guides: [{ id: 'toePath', kind: 'path', joint: 'ankle_r', from: 0.6, to: 2.1, label: 'Right leg: knee in, then straight up' }],
  checks: { stillJoints: [], plantedContacts: [] },
});
const LEAN = 40;
const S = F.seat({ lean: LEAN, knee: 95 });
let base = S.setLean(S.base, LEAN); base = S.plant(base);
const H0 = clone(base.ch.hip_r), KN0 = base.ch.knee_r.flex, AN0 = clone(base.ch.ankle_r);
const HAND = 9;
// both wrists on targets (the right and left hand either side of a point), arms straight-ish
function arms(p, pt, spread = 6) {
  const tr = [pt[0], pt[1], pt[2] + spread], tl = [pt[0], pt[1], pt[2] - spread];
  return F39.armsTo(p, tr, tl, { guess: [90, 80, 0], flex: 6, wrist: { pron: 80, flex: 0, dev: 0 } });
}
function key(stage, u = 1) {
  // stage 'rest' | 'knee' (u: 0..1 knee raise) | 'toe' (u: 0..1 knee raise -> straight leg)
  let p = clone(base);
  const curl = stage === 'rest' ? 0 : stage === 'knee' ? 10 * u : 10 + 4 * u;
  p = S.setLean(p, LEAN - (stage === 'rest' ? 0 : 6 * (stage === 'knee' ? u : 1)));
  for (const [j, a] of [['spine_t12', 0.55], ['spine_t6', 0.45]]) p.ch[j] = Object.assign({}, p.ch[j], { flex: r1((base.ch[j].flex || 0) + curl * a) });
  p = S.plant(p);
  if (stage !== 'rest') {
    p.ik.leg_r.weight = 0;
    const hk = stage === 'knee' ? { hip: H0.flex + 40 * u, knee: KN0 + 20 * u, dorsi: AN0.dorsi } : { hip: H0.flex + 40 + 8 * u, knee: (KN0 + 20) * (1 - u) + 6 * u, dorsi: AN0.dorsi - 10 * u };
    p.ch.hip_r = { flex: r1(hk.hip), abd: H0.abd, rot: H0.rot }; p.ch.knee_r = { flex: r1(hk.knee) }; p.ch.ankle_r = { dorsi: r1(hk.dorsi) };
  }
  p.ch.sc_r = { protract: 12, elevate: 4 }; p.ch.sc_l = { protract: 12, elevate: 4 };
  const W = L.fk(p, S.contacts);
  let tgt;
  if (stage === 'rest') { const Km = V.scale(V.add(W.knee_r.p, W.knee_l.p), 0.5); tgt = [Km[0] - 6, Km[1] + 12, 0]; return arms(p, tgt, 10); }
  if (stage === 'knee') { const Kn = W.knee_r.p, Km = V.scale(V.add(W.knee_r.p, W.knee_l.p), 0.5); const a = [Km[0] - 6, Km[1] + 12, 0], b = [Kn[0] - 3, Kn[1] + 9, Kn[2]]; tgt = V.add(a, V.scale(V.sub(b, a), u)); return arms(p, tgt, 10 + 1 * u); }
  // toe: wrists a hand length short of the toes along the shoulder-to-toe line, blended from the knee
  const S0 = V.scale(V.add(W.shoulder_r.p, W.shoulder_l.p), 0.5), toe = W.toe_r.p, d = V.norm(V.sub(toe, S0));
  const wT = V.add(S0, V.scale(d, Math.min(L.reach(5), V.len(V.sub(toe, S0)) - HAND)));
  const Kn = W.knee_r.p, kT = [Kn[0] - 3, Kn[1] + 9, Kn[2]];
  tgt = V.add(kT, V.scale(V.sub(wT, kT), u));
  return arms(p, tgt, 11 - 3 * u);
}
const R0 = key('rest'), k5 = key('knee', 0.5), k1 = key('knee', 1), t25 = key('toe', 0.25), t5 = key('toe', 0.5), t75 = key('toe', 0.75), t1 = key('toe', 1), tH = key('toe', 1.03);
const M = F39.mirrorPose;
const poses = { rest: R0, k5R: k5, kR: k1, t25R: t25, t5R: t5, t75R: t75, tR: t1, tHR: tH, k5L: M(k5), kL: M(k1), t25L: M(t25), t5L: M(t5), t75L: M(t75), tL: M(t1), tHL: M(tH) };
const keyframes = F39.byPhases(meta, 'rest', [['setup', 'rest'], ['kneeR', 'kR', 'k5R'], ['toeR', 'tHR', 't25R', 't5R', 't75R', 'tR'], ['downR', 'rest', 't75R', 't5R', 't25R', 'kR', 'k5R'], ['kneeL', 'kL', 'k5L'], ['toeL', 'tHL', 't25L', 't5L', 't75L', 'tL'], ['downL', 'rest', 't75L', 't5L', 't25L', 'kL', 'k5L']]);
const ex = F.H.module_(meta, S.contacts, poses, keyframes);
const pk = Math.max(...Object.values(poses).map((p) => Math.max(p.ch.hip_r.flex, p.ch.hip_l.flex)));
ex.checks.measure = { name: 'hipFlexion', min: Math.floor(pk - 4), max: Math.ceil(pk + 4) };
const Wr = L.fk(R0, S.contacts), Wk = L.fk(k1, S.contacts), Wt = L.fk(t1, S.contacts);
const tipGap = r1(Math.min(V.len(V.sub(Wt.handtip_r.p, Wt.toe_r.p)), V.len(V.sub(Wt.handtip_l.p, Wt.toe_r.p))));
const kneeGap = r1(Math.min(V.len(V.sub(Wk.wrist_r.p, Wk.knee_r.p)), V.len(V.sub(Wk.wrist_l.p, Wk.knee_r.p))));
const G20 = require('./families/b6-20');
const gaps = Object.fromEntries(['kR', 't25R', 't5R', 't75R', 'tR', 'k5R'].map((n) => [n, G20.shapeGap(L.fk(poses[n], S.contacts), ['hand_r', 'hand_l', 'forearm_r', 'forearm_l'], ['thigh_r', 'quad_r', 'shank_r', 'thigh_l', 'quad_l', 'head', 'jaw', 'nose'])]));
let foot = 1e9; { const tl = L.R.buildTimeline(ex); for (let t = 0.75; t <= 2.85; t += 0.01) { const W = L.R.evalPose(L.rig, tl.pose(t), S.contacts); foot = Math.min(foot, F.H.bottomOf(W, 'foot_r')); } }
const set = F.H.setKin(ex);
set('Trunk lean', 'setup', `${F.deg(CB.trunkFromVertical(Wr))} from vertical`); set('Trunk lean', 'peak', `${F.deg(CB.trunkFromVertical(Wt))} with the curl toward the leg`);
set('Knee raise', 'setup', 'Feet flat'); set('Knee raise', 'peak', `Hip ${F.deg(k1.ch.hip_r.flex)}, knee ${F.deg(k1.ch.knee_r.flex)}; wrists ${kneeGap} cm from the knee joint`);
set('Toe touch', 'setup', 'Leg bent'); set('Toe touch', 'peak', `Hip ${F.deg(t1.ch.hip_r.flex)}, knee ${F.deg(t1.ch.knee_r.flex)}; fingertips ${tipGap} cm from the toes`);
set('Tempo', 'setup', '0.6 s set'); set('Tempo', 'peak', '0.7 s knee in, 0.8 s toe touch, 0.9 s down per leg');
F.finish(ex, ID, { measure: null, bad: [foot < 0.5 && `working foot drags ${r1(foot)}`, tipGap > 8 && `hands far from the toes ${tipGap}`, ...Object.entries(gaps).filter(([, g]) => g.d < -1).map(([n, g]) => `${n}: arm into the body ${JSON.stringify(g)}`)] });
console.log('  gaps', JSON.stringify(gaps), 'tip', tipGap, 'knee', kneeGap, 'foot', r1(foot), 'measure', JSON.stringify(ex.checks.measure));
