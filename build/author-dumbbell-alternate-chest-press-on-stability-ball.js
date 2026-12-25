// Dumbbell Alternate Chest Press on Stability Ball:
// upper back and shoulders resting on a 55 cm stability
// ball, hips lifted level with the shoulders (table top), feet flat about hip width with the shins vertical, head in line
// with the trunk. Both dumbbells pressed up over the chest, palms toward the feet; one arm at a time lowers to the side of
// the chest (elbow about 50 degrees from the body, forearm vertical) and presses back up while the other holds straight,
// hips kept up. Bilateral (both sides authored). Base built here: the trunk is placed so the upper back rests on the top of
// the ball (gear-attach stabilityBall / shapeBallGap, the gear-pack stability_ball prop), legs planted (hips.js fitLeg);
// arms from the b6-04 dumbbell press path (forearm vertical, pronated handle axis), combined one arm at a time.
const L = require('./lib');
const { R, V, Q, r1, clone } = L;
const G = require('./families/b8-42');
const H = require('./families/hips');
const GA = require('./families/gear-attach');
const P4 = require('./families/b6-04');
const C = require('./families/b3-chest');
const D = require('./families/dumbbell');
const EQ = require('./families/equip');

const A = { setup: 0.6, lower: 1.6, bottom: 0.3, press: 1.2 };
const rows = [['setup', 'Back on the ball, hips up, both dumbbells up', A.setup]];
let t = A.setup;
for (const [s, side] of [['R', 'Right'], ['L', 'Left']]) rows.push([`lower${s}`, `${side} dumbbell lowers`, r1((t += A.lower)), 'inhale'], [`bottom${s}`, `${side} dumbbell beside the chest`, r1((t += A.bottom)), 'hold'], [`press${s}`, `${side} dumbbell presses up`, r1((t += A.press)), 'exhale']);
rows.push(['reset', 'Both arms straight, hips up', r1(t + 0.6)]);
const tl = G.timeline(rows, { cueOf: (i) => `c${[1, 2, 3, 4, 5, 5, 5, 6][i]}` });
const TT = [0, ...tl.phases.map((p) => p.end)];
const on = (lo, bo, pr) => [lo, bo, pr], hold = (v) => [v, v, v];
const act = (base, r, l, end) => [base, base, ...r, ...l, end ?? base];
const both = (id) => [`${id}_r`, `${id}_l`];
const meta = G.mkMeta('dumbbell-squeeze-press', {
  id: 'dumbbell-alternate-chest-press-on-stability-ball', name: 'Dumbbell Alternate Chest Press on Stability Ball', url: '',
  aliases: ['Alternating dumbbell press on a Swiss ball', 'Stability ball alternating chest press', 'Exercise ball alternate dumbbell bench press'],
  exercise: { bodyPart: 'Chest', secondaryBodyParts: ['Shoulders', 'Upper arms', 'Hips', 'Core'], equipment: ['Dumbbells', 'Stability ball (55 cm)'], mechanics: 'Compound (press)', laterality: 'Alternating', authoredSide: 'bilateral', difficulty: 'Intermediate',
    muscles: { target: both('pec'), synergist: [...both('triceps'), ...both('ant_deltoid')], stabilizer: ['core', ...both('obliques'), ...both('glute_max'), ...both('hamstrings'), ...both('serratus'), ...both('spinal_extensors')], lengthened: both('pec') } },
  timeline: tl, props: [],
  cues: [
    { phase: 'setup', text: 'Sit on the ball with the dumbbells on the thighs, walk the feet forward and roll back until the upper back and shoulders rest on the ball; lift the hips level with the shoulders, feet flat, shins vertical. Press both dumbbells up over the chest, palms toward the feet.' },
    { phase: 'lowerR', text: 'Breathe in and lower the right dumbbell to the side of the chest, elbow about 45-60 degrees from the body, forearm vertical; the left arm stays straight and the hips stay up.' },
    { phase: 'bottomR', text: 'Brief pause at the bottom; keep the hips level and the ball still.' },
    { phase: 'pressR', text: 'Breathe out and press it back up over the chest.' },
    { phase: 'lowerL', text: 'Now the left arm: lower, pause and press while the right arm holds straight.' },
    { phase: 'reset', text: 'Both arms straight, hips up, glutes squeezed; repeat, alternating sides.' },
  ],
  mistakes: [
    ['Hips sagging', 'Squeeze the glutes and keep the hips level with the shoulders the whole set.'],
    ['Ball rolling sideways as one arm works', 'Brace the trunk and keep the feet planted hip width or wider.'],
    ['Holding arm drifting down', 'Keep the resting arm straight over the chest.'],
    ['Elbows flaring to 90 degrees', 'Keep the elbow about 45-60 degrees from the body.'],
    ['Head hanging off the ball', 'Rest the head and upper back on the ball, chin slightly tucked.'],
  ],
  safety: { cautions: ['Use a burst-resistant exercise ball, inflated firm, on a non-slip floor, clear of furniture.', 'Start with light dumbbells: the ball moves as each arm works.', 'Get on and off the ball with the dumbbells held on the chest or thighs, never overhead.', 'Stop if sharp pain, dizziness, numbness or tingling occurs.'], modify: ['Ball unsteady: feet wider, or press both arms together.'], regressions: ['Alternating dumbbell bench press on a flat bench.', 'Both arms together on the ball.'], progressions: ['Feet closer together.', 'Single-arm press on the ball (one dumbbell only).', 'Slower lowering (3 s).'] },
  activation: G.actCurves(TT, {
    pec_r: act(0.3, on(0.55, 0.65, 0.95), hold(0.3)), pec_l: act(0.3, hold(0.3), on(0.55, 0.65, 0.95)),
    triceps_r: act(0.25, on(0.35, 0.35, 0.8), hold(0.25)), triceps_l: act(0.25, hold(0.25), on(0.35, 0.35, 0.8)),
    ant_deltoid_r: act(0.2, on(0.4, 0.45, 0.7), hold(0.2)), ant_deltoid_l: act(0.2, hold(0.2), on(0.4, 0.45, 0.7)),
    serratus_r: act(0.2, on(0.25, 0.25, 0.45), hold(0.2)), serratus_l: act(0.2, hold(0.2), on(0.25, 0.25, 0.45)),
    core: act(0.4, on(0.5, 0.55, 0.6), on(0.5, 0.55, 0.6)), obliques_r: act(0.25, on(0.3, 0.35, 0.4), on(0.45, 0.5, 0.55)), obliques_l: act(0.25, on(0.45, 0.5, 0.55), on(0.3, 0.35, 0.4)),
    glute_max_r: act(0.5, on(0.5, 0.55, 0.55), on(0.5, 0.55, 0.55)), glute_max_l: act(0.5, on(0.5, 0.55, 0.55), on(0.5, 0.55, 0.55)),
    hamstrings_r: act(0.3, on(0.3, 0.3, 0.3), on(0.3, 0.3, 0.3)), hamstrings_l: act(0.3, on(0.3, 0.3, 0.3), on(0.3, 0.3, 0.3)),
    spinal_extensors_r: act(0.3, on(0.3, 0.3, 0.35), on(0.3, 0.3, 0.35)), spinal_extensors_l: act(0.3, on(0.3, 0.3, 0.35), on(0.3, 0.3, 0.35)),
  }),
  guides: [{ id: 'handPath', kind: 'path', joint: 'wrist_r', from: TT[3], to: TT[4], label: 'Right dumbbell presses up over the chest' }, { id: 'hipLine', kind: 'jointAngle', joint: 'hip_r', normBand: [-10, 10], label: 'Hips level with the shoulders' }],
  kinematics: [
    { measure: 'Body position', setup: '', peak: '', norm: 'Upper back on the ball, hips level with the shoulders, shins vertical (common coaching)', sources: [] },
    { measure: 'Elbow flexion', setup: '', peak: '', norm: 'About 90 degrees or a little more at the bottom (common coaching)', sources: [] },
    { measure: 'Elbow flare', setup: '', peak: '', norm: 'About 45-60 degrees from the trunk (common coaching)', sources: [] },
    { measure: 'Tempo', setup: '', peak: '', norm: 'Controlled, about 1.5 s down and 1 s up (clinical opinion)', sources: [] },
  ],
});
// ---- base: upper back on the top of the ball, trunk level, shins vertical
const BALL = GA.stabilityBall({ x: 0, d: 55, squash: 0.04 });
const BACK = ['traps_r', 'traps_l', 'chest', 'ribcage'];
const backGap = (W) => Math.min(...BACK.map((id) => GA.shapeBallGap(W, BALL, id)));
const base0 = (() => { const p = H.lieBase(); p.root.pos = [20, 60, 0]; Object.assign(p.ch, { spine_l5: { rot: 0, flex: -2, latFlex: 0 }, spine_t12: { rot: 0, flex: 2, latFlex: 0 }, spine_t6: { rot: 0, flex: 3, latFlex: 0 } }); return p; })();
const T6X = +(process.env.T6X ?? 3); // the ball sits under the shoulder blades: T6 this far toward the feet from the ball centre
function trunk(pitch) {
  const p = clone(base0); p.root.rot = { pitch: r1(pitch) };
  const s = L.solvePose(p, ['root.pos.0', 'root.pos.1'], [(W) => [(backGap(W) - 0.3) * 3, (W.spine_t6.p[0] - (BALL.c[0] + T6X)) * 2]], { iters: 300 }).pose;
  s.ch.neck_c7 = { rot: 0, flex: 12 }; s.ch.head_c1 = { rot: 0, flex: 8 }; // chin slightly tucked, head in line with the trunk
  return s;
}
const tilt = (W) => Math.atan2(W.hip_r.p[1] - W.shoulder_r.p[1], W.hip_r.p[0] - W.shoulder_r.p[0]) / R.DEG;
const TILT = +(process.env.TILT ?? -6); // hips a little below the shoulder line
let lo = 60, hi = 120, PT = 90;
for (let i = 0; i < 40; i++) { PT = (lo + hi) / 2; if (tilt(L.fk(trunk(PT))) < TILT) lo = PT; else hi = PT; }
PT = r1(PT);
const STANCE = 15;
const contacts = [H.legC('r', { pole: [1, 0.3, 0.15] }), H.legC('l', { pole: [1, 0.3, -0.15] })];
let body = trunk(PT);
const FX = (() => { let a = L.fk(body).hip_r.p[0] + 10, b = a + 60, x = 0; for (let i = 0; i < 40; i++) { x = (a + b) / 2; const p = clone(body); p.ik = { leg_r: { target: [x, L.ANKLE_H, STANCE], weight: 1 } }; const W = L.fk(p, contacts); if (W.knee_r.p[0] > x) a = x; else b = x; } return r1(x); })();
const FOOT = { r: [FX, L.ANKLE_H, STANCE], l: [FX, L.ANKLE_H, -STANCE] };
body.ik = { leg_r: { target: FOOT.r, weight: 1 }, leg_l: { target: FOOT.l, weight: 1 } };
body = H.fitLeg(body, 'r', contacts[0], FOOT.r); body = H.fitLeg(body, 'l', contacts[1], FOOT.l);
body.ch.sc_r = { protract: 0, elevate: 0 }; body.ch.sc_l = { protract: 0, elevate: 0 };
// ---- press path (right arm; the left uses the same channels, mirrored by the rig)
const raw = P4.pressPathAx(body, { flare: 50, dip: 12, topDir: [0.04, 1, 0.08], axAt: P4.AX.pronated, n: 6 });
const keyR = raw.map((k) => C.strip(k.pose)); // 0 = bottom ... 6 = top
const N = keyR.length - 1;
const withArms = (ri, li) => { const q = clone(body); for (const j of ['shoulder', 'elbow', 'wrist']) { q.ch[`${j}_r`] = clone(keyR[ri].ch[`${j}_r`]); q.ch[`${j}_l`] = clone(keyR[li].ch[`${j}_r`]); } delete q.__cost; return q; };
const poses = { both: withArms(N, N) }, keyframes = [{ t: 0, pose: 'both' }];
const ph = Object.fromEntries(tl.phases.map((p) => [p.id, p]));
for (const s of ['R', 'L']) {
  const lo2 = ph[`lower${s}`], bo = ph[`bottom${s}`], pr = ph[`press${s}`];
  for (let i = 0; i < N; i++) poses[`${s}${i}`] = s === 'R' ? withArms(i, N) : withArms(N, i);
  keyframes.push({ t: lo2.start, pose: 'both' });
  for (let i = N - 1; i >= 0; i--) keyframes.push({ t: +(lo2.start + (lo2.end - lo2.start) * ((N - i) / N)).toFixed(3), pose: `${s}${i}` });
  keyframes.push({ t: bo.end, pose: `${s}0` });
  for (let i = 1; i < N; i++) keyframes.push({ t: +(pr.start + (pr.end - pr.start) * (i / N)).toFixed(3), pose: `${s}${i}` });
  keyframes.push({ t: pr.end, pose: 'both' });
}
keyframes.push({ t: tl.duration, pose: 'both' });
const ex = H.module_(meta, contacts, poses, keyframes);
ex.props = [BALL.prop, ...['r', 'l'].map((sd) => ({ id: `db${sd.toUpperCase()}`, kind: 'dumbbell', size: [32, 12, 12], attach: { joint: `wrist_${sd}`, grip: 'handle' } }))];
// ---- checks: back on the ball, nothing else in it, dumbbells clear of the body / ball / floor
const pr = { back: [1e9, -1e9], other: { d: 1e9 }, db: { d: 1e9 }, dbBall: 1e9, dbFloor: 1e9 };
const tl2 = R.buildTimeline(ex);
for (let i = 0; i <= 240; i++) {
  const tt = (i / 240) * tl.duration, W = R.evalPose(L.rig, tl2.pose(tt), contacts), bg = backGap(W);
  pr.back = [Math.min(pr.back[0], bg), Math.max(pr.back[1], bg)];
  const o = GA.ballClear(W, BALL, { skip: /^(traps_[rl]|chest|ribcage)$/ }); if (o.d < pr.other.d) pr.other = { d: +o.d.toFixed(2), id: o.id, t: +tt.toFixed(2) };
  for (const sd of ['r', 'l']) {
    const d = D.dumbbellAt(W, sd); const c = EQ.segmentClear(W, d.ends[0], d.ends[1], d.r, { skip: new RegExp(`^(hand|thumb|forearm)_${sd}$`), n: 8 }); if (c.d < pr.db.d) pr.db = { d: +c.d.toFixed(2), id: c.id, t: +tt.toFixed(2) };
    for (const e of d.ends) pr.dbBall = Math.min(pr.dbBall, GA.ballDist ? GA.ballDist(BALL, e) - d.r : 1e9);
    pr.dbFloor = Math.min(pr.dbFloor, D.dumbbellMinY(W, sd));
  }
}
pr.back = pr.back.map((v) => +v.toFixed(2)); pr.dbBall = +pr.dbBall.toFixed(2); pr.dbFloor = +pr.dbFloor.toFixed(1);
const Wt = L.fk(poses.both, contacts), Wb = L.fk(poses.R0, contacts);
const el = (Wx) => 180 - V.angle(V.sub(Wx.shoulder_r.p, Wx.elbow_r.p), V.sub(Wx.wrist_r.p, Wx.elbow_r.p));
const set = H.setKin(ex);
set('Body position', 'setup', `Upper back on a 55 cm ball, trunk level (hips ${r1(Wt.hip_r.p[1])} cm, shoulders ${r1(Wt.shoulder_r.p[1])} cm high), knees ${G.deg(H.kneeOf(Wt, 'r'))}, feet ${2 * STANCE} cm apart`); set('Body position', 'peak', 'Unchanged: hips held up');
set('Elbow flexion', 'setup', `${G.deg(el(Wt))} (arms straight over the chest)`); set('Elbow flexion', 'peak', `${G.deg(el(Wb))} at the bottom, the other arm straight`);
set('Elbow flare', 'setup', 'Arms vertical'); set('Elbow flare', 'peak', `${G.deg(C.elbowFlare(Wb))} from the trunk at the bottom`);
set('Tempo', 'setup', `Arms up ${A.setup} s`); set('Tempo', 'peak', `Per arm: ${A.lower} s down, ${A.bottom} s pause, ${A.press} s up`);
ex.checks = { stillJoints: [], plantedContacts: ['leg_r', 'leg_l'], measure: { name: 'trunkFlexion', min: 0, max: 0 }, floorTolerance: 0.5 };
G.measureRange(ex, meta, { pad: 3 });
const rep = G.check(ex, { planted: ['leg_r', 'leg_l'] });
rep.ball = pr; rep.pitch = PT; rep.FX = FX; rep.costs = raw.map((k) => +k.pose.__cost.toFixed(2));
if (pr.back[0] < -1.5 || pr.back[1] > 1.5) rep.bad.push(`back not resting on the ball ${pr.back}`);
if (pr.other.d < -0.5) rep.bad.push(`body into the ball ${JSON.stringify(pr.other)}`);
if (pr.db.d < -0.5 || pr.dbBall < 0 || pr.dbFloor < 0) rep.bad.push('dumbbell into the body, the ball or the floor');
if (Math.max(...rep.costs) > 2) rep.bad.push('press key not solved');
G.finish(ex, rep, 'Dumbbell Alternate Chest Press on Stability Ball');
