// Kettlebell Rotational Deadlift:
// feet a little wider than the hips, both feet planted, one kettlebell
// held by the handle in both hands, arms long. Hinge and bend the knees while turning the hips and ribs toward the right,
// so the bell travels down to the floor in front of the right foot, light touch, then stand up and turn back to face forward,
// squeezing the glutes at the top. A deadlift with a rotation (the hips and obliques control the turn). Right side
// authored (the player mirrors for the left). Keys interpolate yaw (root yaw over the planted feet), spine rotation,
// trunk pitch and knee bend from standing to the turned bottom; both arms hang straight from the shoulders to the handle
// (armToTarget, wrists side by side on the handle); the bottom knee bend is solved so the bell just reaches the floor.
const L = require('./lib');
const { V, Q, r1, clone } = L;
const D = require('./families/b7-09');
const H = require('./families/hips');
const EQ = require('./families/equip');
const { makeFamily } = require('./families/lunge');

const meta = D.mkMeta('dumbbell-deadlift', {
  id: 'kettlebell-rotational-deadlift', name: 'Kettlebell Rotational Deadlift', url: '',
  aliases: ['Kettlebell rotating deadlift', 'Kettlebell diagonal deadlift', 'Kettlebell deadlift with rotation'],
  exercise: { equipment: ['Kettlebell'], laterality: 'Unilateral direction (authored turning to the right; alternate sides)', authoredSide: 'right', difficulty: 'Intermediate', plane: 'Multiplanar', secondaryBodyParts: ['Waist (obliques)', 'Back', 'Thighs'],
    muscles: { target: ['glute_max_r', 'glute_max_l', 'hamstrings_r', 'hamstrings_l'], synergist: ['quads_r', 'quads_l', 'spinal_extensors_r', 'spinal_extensors_l', 'obliques_r', 'obliques_l', 'glute_med_r', 'glute_med_l'], stabilizer: ['core', 'adductors_r', 'adductors_l', 'forearm_flexors_r', 'forearm_flexors_l', 'lats_r', 'lats_l'] } },
  labels: ['Stand tall, bell in both hands', 'Hinge and turn right', 'Bell to the floor in front of the right foot', 'Stand up and turn back', 'Tall, reset'],
  guideLabels: ['Bell travels down to the front of the right foot', 'Knees bend as you hinge'],
  cues: [
    'Stand tall, feet a little wider than the hips, holding one kettlebell by the handle in both hands, arms long.',
    'Push the hips back and bend the knees while turning the hips and chest to the right; the bell travels down to the front of the right foot. Back flat.',
    'Light touch of the bell on the floor in front of the right foot; keep the brace.',
    'Drive through the feet and stand up, turning back to face forward as you rise.',
    'Squeeze the glutes at the top, facing forward; repeat, then turn to the other side.',
  ],
  mistakes: [
    ['Rounding and twisting the low back to reach', 'Turn the hips and ribs together and bend the knees; keep the back long.'],
    ['Feet spinning', 'Keep both feet planted; let the hips pivot over them.'],
    ['Pulling with the arms', 'Arms stay long; the legs and hips lift the bell.'],
    ['Rushing the turn', 'Rise and turn smoothly together.'],
    ['Leaning back at the top', 'Finish tall with the glutes.'],
  ],
  safety: { cautions: ['Low back pain with rotation: reduce the turn or do the straight deadlift (clinical opinion).', 'Start light; the rotation loads the spine asymmetrically (clinical opinion).'], regressions: ['Kettlebell deadlift (no turn).', 'Bell on a low step.'], progressions: ['Heavier bell.', 'Single-arm rotational deadlift.'] },
});
for (const id of ['obliques_r', 'obliques_l', 'glute_med_r', 'glute_med_l', 'lats_r', 'lats_l']) meta.activation[id] = meta.activation.core.map(([t, v]) => [t, +Math.min(1, v * (id.startsWith('obl') ? 1.2 : 0.7)).toFixed(2)]);
for (const id of ['upper_traps_r', 'upper_traps_l']) delete meta.activation[id];

const ENV = (k, d) => +(process.env[k] ?? d);
const F = makeFamily({ toe: 10, half: 17 });
const feet = { r: { c: 'flat', x: 0 }, l: { c: 'flat', x: 0 } };
const SPLIT = { spine_l5: 0.2, spine_t12: 0.4, spine_t6: 0.4 };
const ST = { yaw: 0, rot: 0, pitch: 0, knee: 6, fw: 0.2, x: 0 }, BT = { yaw: -ENV('YAW', 24), rot: -ENV('ROT', 16), pitch: ENV('PITCH', -46), knee: 40, fw: ENV('FW', 0.35), x: ENV('RX', -20) };
const ARM = 48, GZ = 5.5;
function body(c) {
  const spec = F.rootY({ root: [c.x ?? 0, 88, 0], pitch: c.pitch, rot: { yaw: c.yaw }, spine: { l5: 0, t12: 0, t6: 0 }, feet }, c.knee);
  const p = F.pose(spec);
  for (const j of Object.keys(SPLIT)) p.ch[j] = Object.assign({}, p.ch[j], { rot: r1(c.rot * SPLIT[j]) });
  const lean = -c.pitch;
  p.ch.neck_c7 = { rot: r1(-c.rot * 0.2), flex: r1(-lean * 0.35) }; p.ch.head_c1 = { rot: r1(-c.rot * 0.2), flex: r1(-lean * 0.4) };
  p.ch.sc_r = { protract: 4, elevate: -2 }; p.ch.sc_l = { protract: 4, elevate: -2 };
  return p;
}
const horiz = (v) => V.norm([v[0], 0, v[2]]);
const K = require('./families/b6-12');
// both arms hang straight from the shoulders to the handle: wrists at the handle +- GZ along the (horizontal) trunk Z
const WR = { pron: 165, flex: 5, dev: 0 };
const solve = (c) => {
  let p = body(c);
  const W = L.fk(p, F.contacts), fr = W.spine_t6.q, mid = V.scale(V.add(W.shoulder_r.p, W.shoulder_l.p), 0.5), z = horiz(Q.rot(fr, [0, 0, 1])), x = horiz(Q.rot(fr, [1, 0, 0]));
  const fw = c.fw ?? 0.15, dir = V.norm([x[0] * fw, -1, x[2] * fw]), Hc = V.add(mid, V.scale(dir, ARM)), tR = V.add(Hc, V.scale(z, GZ)), tL = V.sub(Hc, V.scale(z, GZ));
  p = L.armToTarget(p, tR, { wrist: WR, axial: 0, axialW: 0.02, guess: [40, 15, 0] });
  p = K.leftTo(p, tL, [40, 15, 0], { wrist: WR, axial: 0, axialW: 0.02 });
  const Wq = L.fk(p, F.contacts);
  return { p, err: [+V.len(V.sub(Wq.wrist_r.p, tR)).toFixed(2), +V.len(V.sub(Wq.wrist_l.p, tL)).toFixed(2)] };
};
const mix = (f) => Object.fromEntries(Object.keys(ST).map((k) => [k, ST[k] + (BT[k] - ST[k]) * f]));
const bellMin = (p) => EQ.kettlebellMinY(L.fk(p, F.contacts), 'r', { two: true });
// knee at the bottom so the bell just touches the floor (bisection)
let a = 30, b = 110;
for (let i = 0; i < 12; i++) { const m = (a + b) / 2; BT.knee = m; if (bellMin(solve(BT).p) > 0.6) a = m; else b = m; }
BT.knee = r1(b);
const FR = [0, 0.2, 0.4, 0.6, 0.8, 1], poses = {}, err = {};
FR.forEach((f, i) => { const r = solve(mix(f)); poses[`k${i}`] = r.p; err[`k${i}`] = r.err; });
const ph = Object.fromEntries(meta.timeline.phases.map((p) => [p.id, p])), Dd = meta.timeline.duration, ks = FR.map((_, i) => `k${i}`);
const seg = (t0, t1, names) => names.map((n, i) => ({ t: +(t0 + ((t1 - t0) * i) / (names.length - 1)).toFixed(3), pose: n }));
const keyframes = [{ t: 0, pose: 'k0' }, ...seg(ph.lower.start, ph.lower.end, ks), { t: ph.bottom.end, pose: ks[ks.length - 1] }, ...seg(ph.lift.start, ph.lift.end, ks.slice().reverse()).slice(1), { t: Dd, pose: 'k0' }];
const ex = H.module_(meta, F.contacts, poses, keyframes);
ex.props = [D.kb2('kettlebell')];
ex.checks.plantedContacts = ['leg_r', 'leg_l'];
D.measureRange(ex, meta, { name: 'kneeFlexion', pad: 8 });
const rep = D.check(ex, { planted: ['leg_r', 'leg_l'], kbs: [{ two: true, side: 'r' }] });
const Wb = L.fk(poses[ks[ks.length - 1]], F.contacts), Ws = L.fk(poses.k0, F.contacts), kb = EQ.kettlebellAt(Wb, 'r', { two: true });
rep.err = err; rep.bellBottom = kb.c.map(Math.round); rep.knee = BT.knee;
if (Math.max(...Object.values(err).flat()) > 3) rep.bad.push('hands off the handle');
const set = H.setKin(ex), d0 = (v) => `≈${Math.round(v)}°`;
set('Knee flexion', 'setup', d0(H.kneeOf(Ws, 'r'))); set('Knee flexion', 'peak', `${d0(H.kneeOf(Wb, 'r'))} right, ${d0(H.kneeOf(Wb, 'l'))} left at the bottom`);
set('Hip flexion', 'setup', 'Standing tall'); set('Hip flexion', 'peak', `${d0(poses[ks[ks.length - 1]].ch.hip_r.flex)} right, ${d0(poses[ks[ks.length - 1]].ch.hip_l.flex)} left; turned ${d0(-BT.yaw - BT.rot)} right (pelvis ${d0(-BT.yaw)}, spine ${d0(-BT.rot)})`);
set('Trunk inclination', 'setup', 'Upright'); set('Trunk inclination', 'peak', `${d0(V.angle(V.sub(Wb.neck_c7.p, Wb.pelvis.p), [0, 1, 0]))} from vertical; bell on the floor ${Math.round(kb.c[2])} cm right of the midline, ${Math.round(kb.c[0])} cm forward`);
set('Tempo', 'setup', 'Stand 0.8 s'); set('Tempo', 'peak', '2 s down and turn, 0.3 s touch, 1.3 s up and turn back');
D.finish(ex, rep, 'Kettlebell Rotational Deadlift');
