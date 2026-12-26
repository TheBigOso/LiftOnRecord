// Resistance Band Wide Stance Anti Rotation Chop.
// Standing side-on to a rack upright with the band tied high on it on
// the athlete's right (authored right; the player mirrors). Feet wide (about twice shoulder width), toes slightly out,
// knees bent in a shallow squat (planted leg contacts). Both hands on the band handle, arms long, starting up by the
// anchor. The hands chop down and across to outside the left hip while the hips and ribs stay square to the front
// (only a little give, unlike a twisting wood chop): the trunk resists the band's pull to rotate. Return slowly. Body and
// two-hand arm solve from author-band-twist-up-down.js (lunge-family body, b5-bandcore armSide) with the rotation cut
// to a few degrees and a wide stance.
const L = require('./lib');
const { V, Q, r1, clone } = L;
const { makeFamily } = require('./families/lunge');
const H = require('./families/hips');
const C = require('./families/eq-cable');
const EQ = require('./families/equip');
const B5 = require('./families/b5-bandcore');
const K = require('./families/b7-08');
const ENV = (k, d) => +(process.env[k] ?? d);

const m = K.meta({
  id: 'resistance-band-wide-stance-anti-rotation-chop', name: 'Resistance Band Wide Stance Anti Rotation Chop', url: '',
  aliases: ['Band wide-stance chop', 'Anti-rotation band chop', 'Banded high-to-low chop, square hips'], bodyPart: 'Shoulders and core (obliques)', secondary: ['Shoulders', 'Back (latissimus)', 'Hips'],
  equipment: ['Resistance band', 'Rack (high band anchor)'], mechanics: 'Compound (shoulder; trunk anti-rotation)', plane: 'Multiplanar', side: 'right', cam: 'front',
  muscles: { target: ['obliques_r', 'obliques_l', 'core'], synergist: ['lats_r', 'lats_l', 'triceps_r', 'post_deltoid_r', 'pec_l'], stabilizer: ['glute_med_r', 'glute_med_l', 'glute_max_r', 'glute_max_l', 'quads_r', 'quads_l', 'spinal_extensors_r', 'spinal_extensors_l'] },
  notes: { obliques_r: 'Resist the band pulling the trunk round as the hands cross the body (anti-rotation; Pallof-type work, McGill 2010).', obliques_l: 'Resist rotation with the opposite external oblique (clinical opinion).', core: 'Braces the trunk so the hips and ribs stay square (clinical opinion).', lats_r: 'Pull the arms down (clinical opinion).', triceps_r: 'Keep the elbows straight (clinical opinion).', post_deltoid_r: 'Draws the right arm down and across (clinical opinion).', pec_l: 'Draws the left arm across (clinical opinion).', glute_med_r: 'Holds the wide stance (clinical opinion).', glute_max_r: 'Holds the hips in the shallow squat (clinical opinion).', quads_r: 'Hold the knee bend (clinical opinion).', spinal_extensors_r: 'Keep the chest up (clinical opinion).' },
  breathing: { pattern: 'Breathe out as you chop down, breathe in as the hands return.', cadence: 'About 1 s down, 0.4 s pause, 1.6 s up' },
  rx: { reps: '10-12 per side', tempo: '1-0-2-0', progression: 'Stronger band, or step farther from the rack' },
  ph: [['Reach up', 0.6, 'Side-on to the rack, band high on your right; feet wide, knees bent, hands on the handle up by the anchor.'], ['Chop', 1.0, 'Breathe out and chop the hands down and across to outside the left hip; hips and chest stay facing forward.'], ['Pause', 0.4, 'Pause low; do not let the band turn you.'], ['Return', 1.6, 'Breathe in and let the hands rise back to the anchor slowly, still square.'], ['Reset', 0.4, 'Reset the brace; repeat, then switch sides.']],
  mistakes: [['Twisting through the hips', 'Keep the belt buckle and chest facing forward; the arms move, the trunk does not.'], ['Narrow stance', 'Feet wide and knees bent for a stable base.'], ['Bending the arms', 'Keep the arms long so the band pulls on the trunk.'], ['Letting the band yank you back', 'Control the return.']],
  kin: [['Trunk rotation', 'Kept to a few degrees: anti-rotation work trains the trunk to resist torque (McGill 2010)', ['mcgill2010core']], ['Hand path', 'High on the anchor side to outside the opposite hip (clinical opinion)', []], ['Knee flexion', 'Shallow squat in a wide stance (clinical opinion)', []], ['Elbow flexion', 'Arms long (clinical opinion)', []], ['Tempo', 'Controlled, slower up than down (clinical opinion)', []]],
  safety: { cautions: ['Back pain when rotating: keep the arc smaller.'], modify: ['Balance: widen the stance more.'], regressions: ['Band horizontal Pallof press.', 'Half-kneeling chop.'], progressions: ['Stronger band.', 'Narrower stance.'] },
  act: { obliques_r: [0.2, 0.7], obliques_l: [0.2, 0.6], core: [0.25, 0.6], lats_r: [0.12, 0.5], lats_l: [0.12, 0.4], triceps_r: [0.12, 0.35], post_deltoid_r: [0.1, 0.35], pec_l: [0.1, 0.35], glute_med_r: [0.2, 0.3], glute_med_l: [0.2, 0.3], glute_max_r: [0.2, 0.3], glute_max_l: [0.2, 0.3], quads_r: [0.25, 0.35], quads_l: [0.25, 0.35], spinal_extensors_r: [0.15, 0.3], spinal_extensors_l: [0.15, 0.3] },
  guides: [{ id: 'handPath', kind: 'path', joint: 'wrist_r', from: 0.6, to: 1.6, label: 'Hands chop high to low across the body' }],
  checks: { plantedContacts: ['leg_r', 'leg_l'] },
});

const F = makeFamily({ toe: 10, half: 30 });
const feet = { r: { c: 'flat', x: 0 }, l: { c: 'flat', x: 0 } };
const KK = { yaw: [3, -2], rot: [ENV('R0', 14), ENV('R1', -12)], knee: [22, 30], pitch: [-4, -9], elev: [40, ENV('E1', -40)], side: [12, ENV('SIDE1', -20)], neck: [0.35, 0.3] };
const SPLIT = { spine_l5: 0.12, spine_t12: 0.44, spine_t6: 0.44 };
const GZ = 2.2, ARM = ENV('ARM', 47);
const lerp = (a, f) => a[0] + (a[1] - a[0]) * f;

function body(f) {
  const spec = F.rootY({ root: [0, 88, 0], pitch: lerp(KK.pitch, f), rot: { yaw: lerp(KK.yaw, f) }, spine: { l5: 0, t12: 0, t6: 0 }, feet }, lerp(KK.knee, f));
  const p = F.pose(spec), th = lerp(KK.rot, f);
  for (const j of Object.keys(SPLIT)) p.ch[j] = Object.assign({}, p.ch[j], { rot: r1(th * SPLIT[j]) });
  const tot = th + lerp(KK.yaw, f);
  p.ch.neck_c7 = Object.assign({}, p.ch.neck_c7, { rot: r1(-th * 0.15) }); p.ch.head_c1 = Object.assign({}, p.ch.head_c1, { rot: r1(-th * 0.2), flex: r1((p.ch.head_c1.flex || 0) + (f > 0.5 ? 8 * (f - 0.5) : 0)) });
  p.ch.sc_r = { protract: 6, elevate: r1(6 * (1 - f)) }; p.ch.sc_l = { protract: 6, elevate: r1(6 * (1 - f)) };
  p.__tot = tot;
  return p;
}
// hands together on the handle, ARM cm from the mid-shoulder point. Start: pointing at the band's anchor (high, beside
// the body on the right); end: down and across, outside the left hip. In between the direction is interpolated in the
// upper-trunk frame, so the hands sweep a diagonal arc as the trunk turns.
const ANCHOR = [ENV('AX', 38), ENV('AY', 195), ENV('AZ', 80)];
const midOf = (W) => V.scale(V.add(W.shoulder_r.p, W.shoulder_l.p), 0.5);
const W0b = F.fk(body(0)), LOC0 = Q.rot(Q.conj(W0b.spine_t6.q), V.norm(V.sub(ANCHOR, midOf(W0b))));
const e1 = KK.elev[1] * Math.PI / 180, LOC1 = V.norm([Math.cos(e1), Math.sin(e1), KK.side[1] / ARM]);
const spec = (f) => (W, mirrored) => {
  const fr = W.spine_t6.q, u = V.norm(V.lerp(LOC0, LOC1, f)), loc = mirrored ? [u[0], u[1], -u[2]] : u;
  const dirW = Q.rot(fr, loc), up = Q.rot(fr, [0, 1, 0]), ax = V.norm(V.sub(up, V.scale(dirW, V.dot(up, dirW))));
  const zz = Q.rot(fr, [0, 0, GZ]);
  return { grip: V.add(V.add(midOf(W), V.scale(dirW, ENV('ARM0', 43) + (ARM - ENV('ARM0', 43)) * f)), zz), axis: ax, palm: Q.rot(fr, [0, 0, -1]), wPalm: 1.5,
    guess: { plane: 80, elev: 90 + Math.asin(u[1]) * 180 / Math.PI, axial: 10, pron: 30, flex: 10 } };
};
const FR = [0, 0.15, 0.3, 0.45, 0.6, 0.75, 0.88, 1], poses = {}, err = {};
FR.forEach((f, i) => {
  let p = body(f); delete p.__tot;
  p = B5.armSide(p, F.contacts, 'r', spec(f)); const e = p.__err;
  p = B5.armSide(p, F.contacts, 'l', spec(f)); err[`k${i}`] = [e.grip, p.__err.grip]; delete p.__err;
  poses[`k${i}`] = p;
});
poses.low = clone(poses[`k${FR.length - 1}`]);
const ph = Object.fromEntries(m.timeline.phases.map((p) => [p.id, p])), D = m.timeline.duration;
const ks = FR.map((_, i) => `k${i}`);
const seg = (t0, t1, names) => names.map((n, i) => ({ t: +(t0 + ((t1 - t0) * i) / (names.length - 1)).toFixed(3), pose: n }));
const keyframes = [{ t: 0, pose: 'k0' }, ...seg(ph.lift.start, ph.lift.end, ks), { t: ph.hold.end, pose: 'low' }, ...seg(ph.lower.start, ph.lower.end, ks.slice().reverse()).slice(1), { t: D, pose: 'k0' }];

const W0 = F.fk(poses.k0), g0 = EQ.barAt(W0).c, A = ANCHOR;
const rk = B5.uprightX(A[0], A[2], { toward: -1, hookY: 120 });
const ex = H.module_(m, F.contacts, poses, keyframes);
ex.props = [rk.prop, B5.band('band', { joint: 'wrist_r', with: 'wrist_l' }, rk.anchor(A[1]))];
const rep = B5.scan(ex, { measure: B5.MEASURE.kneeFlexion });
B5.gate(m.exercise.id, rep, { minBand: 0.3 });
const hc = K.minProbe((W) => { const a = K.handClear(W, 'r', { r: 2, skip: /^(hand|thumb|forearm|biceps|upperarm|deltoid)_[rl]$/ }); return a; }); H.loopReport(ex, { probe: hc.probe });
if (hc.d < 0) { console.error(`FAIL: hands into the body ${JSON.stringify(hc)}`); process.exitCode = 1; }
const Wl = F.fk(poses.low), gl = EQ.barAt(Wl).c, set = H.setKin(ex), rot = (c) => c.spine_l5.rot + c.spine_t12.rot + c.spine_t6.rot;
set('Trunk rotation', 'setup', `${B5.deg(KK.yaw[0] + rot(poses.k0.ch))} toward the anchor (pelvis ${B5.deg(KK.yaw[0])})`);
set('Trunk rotation', 'peak', `${B5.deg(-(KK.yaw[1] + rot(poses.low.ch)))} away at the bottom (pelvis ${B5.deg(-KK.yaw[1])}); held nearly square`);
set('Hand path', 'setup', `Hands up by the anchor at ${Math.round(g0[1])} cm; band tied ${Math.round(A[1])} cm high, ${A[2]} cm to the side`); set('Hand path', 'peak', `Outside the left hip at ${Math.round(gl[1])} cm, ${Math.round(-gl[2])} cm left of the midline`);
set('Knee flexion', 'setup', `${B5.deg(H.kneeOf(W0, 'r'))}, feet ${2 * 30} cm apart`); set('Knee flexion', 'peak', B5.deg(H.kneeOf(Wl, 'r')));
set('Elbow flexion', 'setup', B5.deg(K.elbowAng(W0))); set('Elbow flexion', 'peak', B5.deg(K.elbowAng(Wl)));
set('Tempo', 'setup', 'Reach 0.6 s'); set('Tempo', 'peak', '1 s down, 0.4 s pause, 1.6 s up, 0.4 s reach');
console.log(`Anti Rotation Chop: wrote ${K.finish(ex, rep, { measure: 'kneeFlexion' })}\n  grip err ${JSON.stringify(err)} hand ${JSON.stringify(hc)}\n  ${JSON.stringify(rep)}`);
