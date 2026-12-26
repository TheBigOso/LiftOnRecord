// Dumbbell Front Raise Shoulders Press Combo: standing tall,
// feet hip width (planted), knees soft, dumbbells in front of the thighs, palms facing the thighs. (1) Front raise: both
// straight arms rise forward to shoulder height, palms down. (2) The elbows bend and drop so the dumbbells come back to the
// front of the shoulders, palms forward, elbows under the wrists and a little in front of the body. (3) Press both
// dumbbells straight up to straight arms over the shoulders, (4) lower them back to the shoulders, (5) extend the arms
// down to the thighs. Bilateral (right arm solved, left mirrored).
const L = require('./lib');
const { V, r1, clone } = L;
const H = require('./families/hips');
const F = require('./families/b3-shoulders');
const B = require('./families/b7-14');
const meta = require('./meta/dumbbell-front-raise-shoulders-press-combo.json');
const ID = meta.exercise.id;

const base = F.standing({ stance: 12, knee: 6 });
const ctc = base.contacts;
const palmFor = (elev, plane) => { const e = elev * B.D2R, p = plane * B.D2R; return [-Math.cos(e) * Math.sin(p), -Math.sin(e), -Math.cos(e) * Math.cos(p)]; };
const lerp = (a, b, f) => a + (b - a) * f;
const sc = (pr, el) => ({ protract: pr, elevate: el });
const keys = [];
// (1) front raise: plane 80, elev 20 -> 88, palms down
for (let i = 0; i <= 4; i++) { const f = i / 4, el = 20 + 68 * f; keys.push({ name: `r${i}`, nom: { plane: 80, elev: el, axial: -60, flex: 10, pron: 160 }, palm: palmFor(el, 80), sc: sc(r1(2 + 4 * f), r1(4 * f * f)) }); }
// (2) to the shoulders: upper arm from forward to the scapular-plane press start, forearm from along the arm to vertical
const UA_T = B.dirOf(80, 88), UA_R = B.dirOf(25, 78), FA_R = V.norm([0.03, 1, -0.08]), PALM_R = V.norm([1, 0, -0.2]);
for (let i = 1; i <= 3; i++) { const f = i / 3, ua = B.slerp(UA_T, UA_R, f), fa = B.slerp(B.slerp(UA_T, [0, 1, 0], 0.08), FA_R, f); keys.push({ name: `m${i}`, ua, fa, palm: B.slerp([0, -1, 0], PALM_R, f), sc: sc(r1(lerp(6, 4, f)), r1(lerp(4, 0, f))) }); }
// (3) press: wrist from over the elbow up and slightly in to over the shoulder
let Wbot = null;
for (let i = 1; i <= 4; i++) {
  const f = i / 4;
  keys.push({ name: `p${i}`, wrist: (S) => { if (!Wbot) Wbot = V.add(V.add(S, V.scale(UA_R, L.UA)), V.scale(FA_R, L.FA)); const top = V.add(S, [2, L.reach(8) * 0.999, -1]); const u = f * f * (3 - 2 * f) * 0.5 + f * 0.5; return [lerp(Wbot[0], top[0], u), lerp(Wbot[1], top[1], f), lerp(Wbot[2], top[2], u)]; },
    hint: [0.35, -0.5, 1], palm: PALM_R, sc: sc(r1(lerp(4, 8, f)), r1(lerp(0, 12, f * f))) });
}
const { poses: P1, err: e1 } = B.chain(base.pose, ctc, keys, { guess: { plane: 80, elev: 20, axial: -60, flex: 10, pron: 160 } });
// (5) back to the thighs: forearm from vertical through forward to down, upper arm from the rack to hanging in front
const keys2 = [];
for (let i = 1; i <= 2; i++) { const f = i / 3, ua = B.slerp(UA_R, B.dirOf(80, 20), f), fa = B.slerp(FA_R, B.dirOf(80, 20), f * 1.0); keys2.push({ name: `n${i}`, ua, fa, palm: B.slerp(PALM_R, palmFor(20, 80), f), sc: sc(r1(lerp(4, 2, f)), 0) }); }
const g0 = F.armGuess(Object.assign(clone(P1.m3)));
const { poses: P2, err: e2 } = B.chain(base.pose, ctc, keys2, { guess: g0 });
const poses = Object.assign({}, P1, P2);
poses.m3 = poses.m3; // rack
const kf = B.seqFrames(meta, [['setup', []], ['raise', ['r1', 'r2', 'r3', 'r4']], ['rack', ['m1', 'm2', 'm3']], ['press', ['p1', 'p2', 'p3', 'p4']], ['lower', ['p3', 'p2', 'p1', 'm3']], ['return', ['n1', 'n2', 'r0']]], 'r0');
const ex = H.module_(meta, ctc, poses, kf);
ex.props = [B.dbProp('r'), B.dbProp('l')];
const W0 = L.fk(poses.r0, ctc), Wr = L.fk(poses.r4, ctc), Wk = L.fk(poses.m3, ctc), Wp = L.fk(poses.p4, ctc);
B.kin(ex, {
  'Shoulder flexion (raise)': [`${B.deg(B.humElev(W0))} (dumbbells at the thighs)`, `${B.deg(B.humElev(Wr))} (hands at shoulder height)`],
  'Shoulder elevation (press)': [`${B.deg(B.humElev(Wk))} (dumbbells at the shoulders)`, `${B.deg(B.humElev(Wp))} (overhead)`],
  'Elbow flexion': [`${B.deg(B.elbowAng(Wr))} in the raise, ${B.deg(B.elbowAng(Wk))} at the shoulders`, `${B.deg(B.elbowAng(Wp))} overhead`],
  Trunk: ['Upright, knees soft', 'Unchanged'],
  Tempo: ['Pause 0.5 s at the thighs', 'Raise 1.4 s, to the shoulders 1.0 s, press 1.3 s, down 1.6 s, to the thighs 1.2 s'],
});
B.fitMeasure(ex);
B.finish(ID, ex, { held: [{ side: 'r', grip: 'handle', size: [32, 12] }, { side: 'l', grip: 'handle', size: [32, 12] }], log: { err: Object.assign({}, e1, e2) } });
