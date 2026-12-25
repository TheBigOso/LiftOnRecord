// Exercise Ball Supine Triceps Extension:
// upper back and head supported on a 55 cm stability ball (gear pack stability_ball), hips lifted about level
// with the knees, feet flat (planted leg contacts) - build/families/b8-45.js ballBridge. A dumbbell in each hand, palms
// facing; the upper arms stay vertical over the shoulders while only the elbows bend, lowering the dumbbells back beside
// the head, then straighten. Arm set-up as author-dumbbell-skull-crusher.js (b3-triceps upperArm / wristTo).
// Bilateral; the left arm mirrors the right.
const L = require('./lib');
const { V, r1, clone } = L;
const B = require('./families/b8-45');
const T = require('./families/b3-triceps');
const CU = require('./families/b3-curls');
const H = require('./families/hips');
const meta = require('./meta/exercise-ball-supine-triceps-extension.json');
const E = (k, d) => +(process.env[k] ?? d);
const TOP_FLEX = 6, BOT_FLEX = E('BOT_FLEX', 108);
const { base, contacts, ball, sph, foot } = B.ballBridge({ neck: 8, head: 6 });
const p = clone(base); p.ch.sc_r = { protract: 4, elevate: 0 }; p.ch.sc_l = clone(p.ch.sc_r);
const ua = T.upperArm(p, 'r', [0, 1, 0], [-1, 0, 0], [[90, 90, 0], [90, 90, -90], [0, 90, 90]]);
p.ch.shoulder_r = ua.ch; p.ch.elbow_r = { flex: TOP_FLEX };
{ const W = L.fk(p), fa = V.norm(V.sub(W.wrist_r.p, W.elbow_r.p)); const w = T.wristTo(p, 'r', fa, [0, 0, -1]); p.ch.wrist_r = { pron: w.pron, flex: 0, dev: 0 }; }
const armAt = (flex) => { const q = clone(p); q.ch.elbow_r = { flex: r1(flex) }; return T.mirrorArm(q); };
const poses = { top: armAt(TOP_FLEX), bottom: armAt(BOT_FLEX), bottomHold: armAt(BOT_FLEX - 1.5) };
const keyframes = [{ t: 0, pose: 'top' }, { t: 0.6, pose: 'top' }, { t: 2.8, pose: 'bottom' }, { t: 2.95, pose: 'bottomHold' }, { t: 3.1, pose: 'bottom' }, { t: 4.5, pose: 'top' }, { t: 5.0, pose: 'top' }];
const ex = H.module_(meta, contacts, poses, keyframes);
ex.props = [ball, ...ex.props.filter((x) => x.kind === 'dumbbell')];
const rep = CU.loopCheck(ex, {}), sl = B.sphereLoop(ex, sph, { sides: ['r', 'l'] });
const HEAD = /^(head|hair|ear_[rl]|jaw|nose|neck|brow_[rl]|eye_[rl])$/;
let head = 1e9; { const tl = L.R.buildTimeline(ex); for (let i = 0; i <= 100; i++) { const W = L.R.evalPose(L.rig, tl.pose((i / 100) * 5), contacts); for (const s of ['r', 'l']) head = Math.min(head, T.dumbbellBody(W, s, 'handle', HEAD).d); } }
const W0 = L.fk(base, contacts), Wt = L.fk(poses.top, contacts), Wb = L.fk(poses.bottom, contacts), set = H.setKin(ex), d = (v) => `≈${Math.round(v)}°`;
set('Elbow flexion', 'setup', `${d(T.elbowOf(Wt, 'r'))} (straight, not locked)`); set('Elbow flexion', 'peak', `${d(T.elbowOf(Wb, 'r'))} at the bottom`);
set('Upper arm angle', 'setup', `${d(V.angle(V.sub(Wt.elbow_r.p, Wt.shoulder_r.p), [0, 1, 0]))} from vertical`); set('Upper arm angle', 'peak', 'Unchanged: shoulder channels constant');
set('Dumbbell clearance', 'setup', 'Dumbbells over the shoulders'); set('Dumbbell clearance', 'peak', `${r1(head)} cm from the head at the closest (rig shapes); ${r1(sl.db)} cm from the ball`);
const row = ex.exercise.kinematics.find((k) => k.measure.startsWith('Back on the bench')); row.measure = 'Support (ball bridge)'; row.norm = 'Upper back on the ball, hips held about level with the knees (clinical opinion)'; row.sources = [];
set('Support', 'setup', `55 cm ball under the shoulder blades; hips ${r1(W0.pelvis.p[1])} cm up, knees ${d(H.kneeOf(W0, 'r'))}`); set('Support', 'peak', 'Unchanged (the trunk does not move)');
set('Tempo', 'setup', 'Top 0.6 s'); set('Tempo', 'peak', '2.2 s down, 0.3 s pause, 1.4 s up, 0.5 s at the top');
B.finish(ex, { pad: 4, extra: { rep, sl, head }, fails: [head < 0.5 ? 'dumbbell into the head' : null, sl.body.d < -1.5 ? 'body into the ball' : null, sl.db < 0.5 ? 'dumbbell into the ball' : null, rep.dbFloor < 0 ? 'dumbbell floor' : null].filter(Boolean) });
