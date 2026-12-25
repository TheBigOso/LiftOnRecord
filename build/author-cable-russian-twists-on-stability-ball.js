// Cable Russian Twists (on stability ball): the
// upper back (shoulder blades) rests on top of a 45 cm stability ball, hips held up level with the knees in a tabletop
// bridge, feet flat about hip width (planted leg contacts). Both hands hold one D-handle with the arms straight up over
// the chest; the cable comes from a pulley at the side (on the right, about chest height). Start turned toward the
// pulley (ribs and arms rotated right); the ribs turn left while the straight arms sweep across over the chest and
// past the midline to the left, then return under control. The pelvis stays level and still (the turn is in the
// thoracic spine and the shoulders). Authored right (the player mirrors it). Tabletop trunk and feet from
// author-hip-thrusts.js (upper back pivoting on the support, shins vertical); ball from build/families/gear-attach.js
// (stabilityBall); both arms on the handle with b5-bandcore armSide as in b7-07 chopModule.
const L = require('./lib');
const { R, V, Q, rig, r1, clone } = L;
const H = require('./families/hips');
const EQ = require('./families/equip');
const C = require('./families/eq-cable');
const GA = require('./families/gear-attach');
const BC = require('./families/b5-bandcore');
const M = require('./families/b7-05');
const G6 = require('./families/b6-10');

const ID = 'cable-russian-twists-on-stability-ball';
const meta = M.meta({
  id: ID, name: 'Cable Russian Twists (on stability ball)', url: '',
  aliases: ['Stability ball cable Russian twist', 'Cable tabletop twist on a Swiss ball', 'Ball bridge cable rotation'], bodyPart: 'Waist (obliques)', secondary: ['Glutes and hamstrings (isometric bridge)', 'Front of the shoulders'], equipment: ['Cable machine (pulley at about chest height)', 'D-handle', 'Stability ball (45 cm)'],
  difficulty: 'Intermediate', mechanics: 'Compound (trunk rotation)', plane: 'Transverse', side: 'right', cam: 'front',
  muscles: { target: ['obliques_r', 'obliques_l'], synergist: ['core', 'ant_deltoid_r', 'ant_deltoid_l', 'pec_r', 'pec_l'], stabilizer: ['glute_max_r', 'glute_max_l', 'hamstrings_r', 'hamstrings_l', 'spinal_extensors_r', 'spinal_extensors_l', 'quads_r', 'quads_l', 'triceps_r', 'triceps_l'], lengthened: ['obliques_r', 'obliques_l'] },
  notes: { obliques_r: 'Turn the ribs away from the pulley and brake the return (clinical opinion; Escamilla 2006 for oblique activation).', obliques_l: 'Turn the ribs away from the pulley and brake the return (clinical opinion; Escamilla 2006).', core: 'Links ribs and pelvis; the rectus abdominis holds the trunk level on the ball (clinical opinion).', ant_deltoid_r: 'Holds the straight arms up over the chest (clinical opinion).', ant_deltoid_l: 'Holds the straight arms up over the chest (clinical opinion).', pec_r: 'Helps sweep the arms across (clinical opinion).', pec_l: 'Helps sweep the arms across (clinical opinion).', glute_max_r: 'Holds the hips up level in the tabletop bridge (clinical opinion).', glute_max_l: 'Holds the hips up level in the tabletop bridge (clinical opinion).', hamstrings_r: 'Help hold the bridge (clinical opinion).', hamstrings_l: 'Help hold the bridge (clinical opinion).', spinal_extensors_r: 'Keep the trunk long on the ball (clinical opinion).', spinal_extensors_l: 'Keep the trunk long on the ball (clinical opinion).', quads_r: 'Hold the knees at about 90 degrees (clinical opinion).', quads_l: 'Hold the knees at about 90 degrees (clinical opinion).', triceps_r: 'Keep the elbows straight (clinical opinion).', triceps_l: 'Keep the elbows straight (clinical opinion).' },
  breathing: { pattern: 'Exhale as you turn away from the pulley, inhale as you return.', cadence: 'About 1.2 s across, 0.4 s hold, 1.8 s back' },
  rx: { reps: '8-12 per side', tempo: '1.2-0.4-1.8-0.5', progression: 'Add a plate on the stack once 12 controlled reps are easy' },
  phases: [
    { id: 'setup', label: 'Turned to the pulley', end: 0.5, cue: 'Upper back on the ball, hips up level with the knees, feet flat; arms straight up holding the handle, turned toward the pulley on your right.', w: 0.35 },
    { id: 'lift', label: 'Turn away', end: 1.7, breath: 'exhale', cue: 'Breathe out and turn the ribs left, sweeping the straight arms across over the chest.', w: 1 },
    { id: 'hold', label: 'Hold', end: 2.1, cue: 'Hold with the hips level and the arms long.', w: 0.9 },
    { id: 'lower', label: 'Return', end: 3.9, breath: 'inhale', cue: 'Breathe in and let the cable turn you back slowly.', w: 0.45 },
    { id: 'reset', label: 'Reset', end: 4.4, cue: 'Settle turned toward the pulley, then turn again; switch sides after the set.', w: 0.35 },
  ],
  mistakes: [['Dropping the hips', 'Squeeze the glutes and keep the hips level with the knees.'], ['Rolling off the ball', 'Turn the ribs, not the whole body; keep the feet planted.'], ['Bending the elbows', 'Keep the arms long; the trunk turns them.'], ['Rushing the return', 'Let the cable bring you back slowly.']],
  kin: [['Trunk rotation', 'About 30-40 degrees each side of the midline in the thoracic spine (clinical opinion; Escamilla 2006)', ['escamilla2006']], ['Hip extension', 'Hips level with the knees in a tabletop bridge (clinical opinion)', []], ['Knee flexion', 'About 90 degrees, shins vertical (clinical opinion)', []], ['Arms', 'Straight up over the chest, hands together on the handle (clinical opinion)', []], ['Cable', 'Pulley at the side, about chest height (clinical opinion)', []], ['Tempo', 'Controlled, slower return (clinical opinion)', []]],
  safety: { cautions: ['Set the ball so it cannot roll away; start with a light stack.'], modify: ['Balance trouble: feet wider, smaller turn.'], regressions: ['Cable half-kneeling rotation.'], progressions: ['Heavier stack.', 'Feet closer together.'] },
  act: { obliques_r: [0.15, 0.68], obliques_l: [0.15, 0.68], core: [0.2, 0.45], ant_deltoid_r: [0.15, 0.3], ant_deltoid_l: [0.15, 0.3], pec_r: [0.08, 0.25], pec_l: [0.08, 0.25], glute_max_r: [0.35, 0.42], glute_max_l: [0.35, 0.42], hamstrings_r: [0.2, 0.26], hamstrings_l: [0.2, 0.26], spinal_extensors_r: [0.15, 0.22], spinal_extensors_l: [0.15, 0.22], quads_r: [0.15, 0.2], quads_l: [0.15, 0.2], triceps_r: [0.1, 0.15], triceps_l: [0.1, 0.15] },
  guides: [{ id: 'handPath', kind: 'path', joint: 'wrist_r', from: 0.5, to: 1.7, label: 'Arms sweep across' }],
  checks: { stillJoints: ['pelvis'], plantedContacts: ['leg_r', 'leg_l'] },
});

const ENV = (k, v) => +(process.env[k] ?? v);
const BALL = GA.stabilityBall({ x: 0, d: ENV('BD', 45), squash: 0.04 });
const EDGE = V.add(GA.ballTop(BALL), [0, ENV('LIFT', 4.5), 0]);
const CHEST = rig.shapes.find((x) => x.id === 'chest');
const BACK_PT = [r1(CHEST.c[0] - CHEST.r[0] * Math.sqrt(1 - ((4 - CHEST.c[1]) / CHEST.r[1]) ** 2)), 4, 0];
const STANCE = 14;
const base = (() => { const p = H.lieBase(); p.root.pos = [40, 50, 0]; Object.assign(p.ch, { spine_l5: { rot: 0, flex: -3, latFlex: 0 }, spine_t12: { rot: 0, flex: 2, latFlex: 0 }, spine_t6: { rot: 0, flex: 3, latFlex: 0 } }); return p; })();
function trunk(pitch) {
  const p = clone(base); p.root.rot = { pitch: r1(pitch), yaw: 0, roll: 0 };
  const s = L.solvePose(p, ['root.pos.0', 'root.pos.1'], [(W) => V.sub(V.add(W.spine_t6.p, Q.rot(W.spine_t6.q, BACK_PT)), EDGE).map((v) => v * 3)]).pose;
  s.ch.neck_c7 = { rot: 0, flex: 16 }; s.ch.head_c1 = { rot: 0, flex: 10 };
  return s;
}
const trunkTilt = (W) => Math.atan2(W.hip_r.p[1] - W.shoulder_r.p[1], W.hip_r.p[0] - W.shoulder_r.p[0]) / R.DEG;
let lo = 60, hi = 120, P = 90;
for (let i = 0; i < 40; i++) { P = (lo + hi) / 2; if (trunkTilt(L.fk(trunk(P))) < ENV('TILT', 0)) lo = P; else hi = P; }
P = r1(P);
const contacts = [H.legC('r', { pole: [1, 0.3, 0.15] }), H.legC('l', { pole: [1, 0.3, -0.15] })];
const Wt0 = L.fk(trunk(P));
const FX = (() => { let a = Wt0.hip_r.p[0] + 15, b = Wt0.hip_r.p[0] + 60, x = 0; for (let i = 0; i < 40; i++) { x = (a + b) / 2; const p = trunk(P); p.ik = { leg_r: { target: [x, L.ANKLE_H, STANCE], weight: 1 } }; if (H.kneeOf(L.fk(p, contacts), 'r') > 90) a = x; else b = x; } return r1(x); })();
const FOOT = { r: [FX, L.ANKLE_H, STANCE], l: [FX, L.ANKLE_H, -STANCE] };
const ROT = [ENV('R0', 30), ENV('R1', -30)], PHI = [ENV('P0', 22), ENV('P1', -22)], ARM = ENV('ARM', 48), GZ = 2.4;
const lerp = (a, f) => a[0] + (a[1] - a[0]) * f;
const body = (f) => {
  let p = trunk(P);
  p.ik = { leg_r: { target: FOOT.r.slice(), weight: 1 }, leg_l: { target: FOOT.l.slice(), weight: 1 } };
  const th = lerp(ROT, f);
  p.ch.spine_t12 = Object.assign({}, p.ch.spine_t12, { rot: r1(th * 0.5) }); p.ch.spine_t6 = Object.assign({}, p.ch.spine_t6, { rot: r1(th * 0.5) });
  p.ch.neck_c7 = Object.assign({}, p.ch.neck_c7, { rot: r1(-th * 0.3) });
  p.ch.sc_r = { protract: 10, elevate: 4 }; p.ch.sc_l = clone(p.ch.sc_r);
  p = H.fitLeg(p, 'r', contacts[0], FOOT.r); p = H.fitLeg(p, 'l', contacts[1], FOOT.l); delete p.__cost;
  return p;
};
const midOf = (W) => V.scale(V.add(W.shoulder_r.p, W.shoulder_l.p), 0.5);
// arms: from the mid-shoulder point along the upper-trunk forward axis (up from the chest), tipped toward the side by phi
const spec = (f) => (W, mirrored) => {
  const fr = W.spine_t6.q, ph = lerp(PHI, f) * R.DEG, u = [Math.cos(ph), 0, Math.sin(ph)], loc = mirrored ? [u[0], u[1], -u[2]] : u;
  const dirW = Q.rot(fr, loc), up = Q.rot(fr, [0, 1, 0]), ax = V.norm(V.sub(up, V.scale(dirW, V.dot(up, dirW))));
  return { grip: V.add(V.add(midOf(W), V.scale(dirW, ARM)), Q.rot(fr, [0, 0, GZ])), axis: ax, palm: Q.rot(fr, [0, 0, -1]), wPalm: 1.5, guess: { plane: 80, elev: 90, axial: 10, pron: 30, flex: 8 } };
};
const FR = [0, 0.15, 0.3, 0.45, 0.6, 0.75, 0.88, 1], poses = {}, err = {};
FR.forEach((f, i) => {
  let p = body(f);
  p = BC.armSide(p, contacts, 'r', spec(f)); const e = p.__err;
  p = BC.armSide(p, contacts, 'l', spec(f)); err[`k${i}`] = [e.grip, p.__err.grip]; delete p.__err;
  poses[`k${i}`] = p;
});
const N = FR.length - 1; poses.end = clone(poses[`k${N}`]);
const ph = Object.fromEntries(meta.timeline.phases.map((p) => [p.id, p])), D = meta.timeline.duration, ks = FR.map((_, i) => `k${i}`);
const at = (p, names, fr) => names.map((n, i) => ({ t: +(p.start + (p.end - p.start) * fr[i]).toFixed(3), pose: n }));
const keyframes = [{ t: 0, pose: 'k0' }, ...at(ph.lift, ks, FR.map(G6.inv)), { t: ph.hold.end, pose: 'end' }, ...at(ph.lower, ks.slice().reverse(), FR.map((f) => G6.inv(f))).slice(1), { t: D, pose: 'k0' }];
const ex = H.module_(meta, contacts, poses, keyframes);
const W0 = L.fk(poses.k0, contacts), WN = L.fk(poses.end, contacts), g0 = EQ.barAt(W0, 'handle').c || V.scale(V.add(EQ.gripPoint(W0, 'r').p, EQ.gripPoint(W0, 'l').p), 0.5);
const dir0 = V.norm(V.sub(g0, midOf(W0)));
const A = [r1(g0[0]), r1(Math.max(40, g0[1] + dir0[1] * 30 - ENV('ADROP', 20))), r1(g0[2] + ENV('AZ', 95))];
ex.props = [BALL.prop, EQ.cableTower(A, { offset: [0, 14] }), { id: 'handle', kind: 'cable', attachment: 'handle', anchor: A, attach: { joint: 'wrist_r', with: 'wrist_l' } }];
const rep = C.scan(ex, { line: (W) => [A, EQ.attachPoint(W, { two: true })] });
C.gate(ID, rep, { minLine: 0.8 });
C.limits(poses);
// ball: the upper back rests on it (gap of the chest / traps near 0), nothing else sinks in
let rest = { d: 1e9, id: null, t: 0 }, sink = { d: 1e9, id: null, t: 0 }, drift = 0;
H.loopReport(ex, { planted: ['leg_r', 'leg_l'], probe: (W, pz, t) => {
  const b = Math.min(...['chest', 'traps_r', 'traps_l', 'ribcage'].map((id) => GA.shapeBallGap(W, BALL, id)));
  if (b < rest.d) rest = { d: +b.toFixed(2), t: +t.toFixed(2) };
  const c = GA.ballClear(W, BALL, { skip: /^(chest|traps_r|traps_l|ribcage)$/ }); if (c.d < sink.d) sink = { d: +c.d.toFixed(2), id: c.id, t: +t.toFixed(2) };
  drift = Math.max(drift, V.len(V.sub(W.pelvis.p, W0.pelvis.p)));
} });
if (rest.d < -2) M.fail(ID, `upper back sinks into the ball ${JSON.stringify(rest)}`);
if (sink.d < -0.5) M.fail(ID, `body into the ball ${JSON.stringify(sink)}`);
const maxE = Math.max(...Object.values(err).flat()); if (maxE > 1.5) M.fail(ID, `grip off target ${maxE}`);
const set = H.setKin(ex), d0 = G6.d0, rot = (c) => c.spine_t12.rot + c.spine_t6.rot;
set('Trunk rotation', 'setup', `Ribs turned ${d0(rot(poses.k0.ch))} toward the pulley`); set('Trunk rotation', 'peak', `Ribs turned ${d0(-rot(poses.end.ch))} away (pelvis still, moves ${drift.toFixed(2)} cm)`);
set('Hip extension', 'setup', `Hips level with the knees (hip flexion ${d0(poses.k0.ch.hip_r.flex)})`); set('Hip extension', 'peak', 'Unchanged');
set('Knee flexion', 'setup', d0(H.kneeOf(W0, 'r'))); set('Knee flexion', 'peak', 'Unchanged (feet planted)');
set('Arms', 'setup', `Straight (elbows ${d0(C.elbowAng(W0))}), hands together over the right chest`); set('Arms', 'peak', `Straight (${d0(C.elbowAng(WN))}), swept past the midline to the left`);
set('Cable', 'setup', `Pulley ${A[1]} cm high, ${Math.round(A[2] - g0[2])} cm to the right of the hands`); set('Cable', 'peak', `Clears the body by at least ${rep.line.d} cm`);
set('Tempo', 'setup', 'Settle 0.5 s'); set('Tempo', 'peak', '1.2 s across, 0.4 s hold, 1.8 s back');
console.log(`${ID}: wrote ${L.write(ex)}\n  pitch ${P} feet ${FX} err ${maxE} ${JSON.stringify(rep)}\n  rest ${JSON.stringify(rest)} sink ${JSON.stringify(sink)} drift ${drift.toFixed(3)} A ${A} g0 ${g0.map(r1)}`);
