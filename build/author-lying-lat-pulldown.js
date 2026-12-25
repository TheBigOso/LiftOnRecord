// Lying Lat Pulldown: lying face up on a flat
// 42 cm bench with the head toward a cable tower, feet flat on the floor (planted). The pulley sits behind the head end of
// the bench, a little above the chest, so the cable runs over the face. A wide lat bar (cable attachment 'bar'), overhand
// grip about 1.5 shoulder widths: from the arms long behind the head (the "overhead" of a seated pulldown), the bar is
// pulled up and over toward the upper chest while the elbows bend and sweep down toward the hips beside the bench, then
// it is let back under control. The supine version of a lat pulldown. Bilateral: right arm solved, left mirrored.
// Helpers: b3-triceps.js lieOnBench, b6-08.js pullKeys2 / twoHandChecks; meta from build/families/b8-06.js.
const L = require('./lib');
const { V, rig, r1, clone } = L;
const H = require('./families/hips');
const T = require('./families/b3-triceps');
const DBF = require('./families/dumbbell');
const EQ = require('./families/equip');
const X = require('./families/b6-08');
const F = require('./families/b8-06');
const ID = 'lying-lat-pulldown';
const meta = F.meta({
  id: ID, name: 'Lying Lat Pulldown', base: 'cable-bar-lateral-pulldown', url: F.gv('videos', 11736, 'lying-lat-pulldown'),
  aliases: ['Supine lat pulldown', 'Lying cable pulldown', 'Bench lying lat pull'], camera: 'side', measure: { name: 'trunkFlexion', min: 80, max: 100 },
  equipment: ['Cable machine (pulley set just above bench height)', 'Lat bar attachment', 'Flat bench'],
  cues: ['Lie face up on the bench with the head toward the pulley and the feet flat; take the lat bar overhand about 1.5 times shoulder width, arms long behind the head.',
    'Breathe out; draw the shoulders down toward the hips and pull the bar up and over toward the upper chest, elbows sweeping down beside the bench.',
    'Bar above the upper chest, elbows bent and tucked toward the sides, shoulder blades pulled down and together.',
    'Breathe in and let the bar travel back behind the head under control until the arms are long.', 'Brief stretch with the arms long, low back on the bench, then pull again.'],
  kin: [['Grip', 'Overhand, about 1.5 times shoulder width (clinical opinion); in EMG studies a wide front grip loaded the lats as well as or better than narrower variations (Signorile 2002; Lehman 2004)', ['signorile2002', 'lehman2004']], ['Elbow flexion', 'From nearly straight to about 90-120 degrees (clinical opinion)'], ['Shoulder elevation', 'From arms overhead (behind the head) to the elbows by the sides (clinical opinion)'], ['Trunk', 'Lying flat on the bench, feet planted (clinical opinion)'], ['Tempo', 'Controlled, about 1 s pull and 2 s return (clinical opinion)']],
  set: { 'guides.0.label': 'Bar up and over to the chest', 'checks.stillJoints': ['ankle_r', 'ankle_l'] },
});
const BENCH_H = 42, GW = 33, BAR = 120;
const base = T.lieOnBench(BENCH_H, 0);
base.ch.sc_r = { protract: 4, elevate: 0 }; base.ch.sc_l = clone(base.ch.sc_r);
const W0 = L.fk(base);
const headX0 = L.R.shapeWorld(W0, rig.shapes.find((s) => s.id === 'head')).c[0];
const PAD_END = r1(headX0 - 6), BENCH_END = r1(PAD_END + 100);
const bench = DBF.bench({ x: BENCH_END - 10, seat: 20, height: BENCH_H, width: 30, angle: 0, back: 80 });
const contacts = [H.legC('r', { pole: [0.6, 1, 0.2] }), H.legC('l', { pole: [0.6, 1, -0.2] })];
const FOOT = { r: [r1(W0.hip_r.p[0] + 36), L.ANKLE_H, 19], l: [r1(W0.hip_r.p[0] + 36), L.ANKLE_H, -19] };
let p0 = clone(base);
p0.ik = { leg_r: { target: FOOT.r, weight: 1 }, leg_l: { target: FOOT.l, weight: 1 } };
p0 = H.fitLeg(p0, 'r', contacts[0], FOOT.r, { rot: 0, abd: 6 }); p0 = H.fitLeg(p0, 'l', contacts[1], FOOT.l, { rot: 0, abd: 6 });
const S = W0.shoulder_r.p;
// bar path (right grip point): from long behind the head (A) up and over the face to above the upper chest (B), on a
// quarter ellipse that rises early (clear of the face)
const A = [S[0] - +(process.env.AX ?? 47), S[1] + +(process.env.AY0 ?? 10), GW], B = [S[0] + 6, S[1] + +(process.env.BY ?? 28), GW];
const gripAt = (f, k) => { const th = (k * Math.PI) / 2; return [r1(B[0] + (A[0] - B[0]) * Math.cos(th)), r1(A[1] + (B[1] - A[1]) * Math.sin(th)), GW]; };
// elbow hint: from in line with the arm behind the head to down beside the bench, outside the trunk
const e0 = V.norm(V.sub(A, S)), e1 = V.norm([0.45, -0.35, 0.82]);
const elbowAt = (f, k) => V.add(S, V.scale(V.norm(V.add(V.scale(e0, 1 - k), V.scale(e1, k))), L.UA));
const K = X.pullKeys2({ N: 16, contacts, trunkAt: () => clone(p0), gripAt, elbowAt, wElbowAt: (k) => 0.3 + 0.7 * k, palmAt: () => [0, 1, 0], axis: [0, 0, 1], guess: { plane: 30, elev: 100, axial: 0, pron: 90, flex: 90 }, wPalm: 1.5 });
const ph = Object.fromEntries(meta.timeline.phases.map((q) => [q.id, q])), D = meta.timeline.duration, N = 16;
const keyframes = [{ t: 0, pose: 'start' }, { t: ph.setup.end, pose: 'start' }];
for (let i = 1; i < N; i++) keyframes.push({ t: +(ph.pull.start + (ph.pull.end - ph.pull.start) * i / N).toFixed(3), pose: `k${i}` });
keyframes.push({ t: ph.pull.end, pose: 'end' }, { t: ph.squeeze.end, pose: 'endHold' });
for (let i = N - 1; i >= 1; i--) keyframes.push({ t: +(ph.return.start + (ph.return.end - ph.return.start) * (N - i) / N).toFixed(3), pose: `k${i}` });
keyframes.push({ t: ph.return.end, pose: 'startHold' }, { t: D, pose: 'start' });
const ex = H.module_(meta, contacts, K.poses, keyframes);
const Wt = L.fk(K.poses.start, contacts), Wb = L.fk(K.poses.end, contacts);
const ANCHOR = [r1(headX0 - +(process.env.BEHIND ?? 70)), r1(BENCH_H + +(process.env.AY ?? 40)), 0];
ex.props = [bench.prop, EQ.cableTower(ANCHOR, { offset: [-12, 0] }), X.barProp(ANCHOR, BAR, 'latbar')];
const ck = X.twoHandChecks(ID, ex, { anchor: ANCHOR, barLen: BAR, minLine: 1 });
const set = H.setKin(ex), d = X.d, C = require('./families/eq-cable');
set('Grip', 'setup', `Overhand, ${2 * GW} cm between the grip points`); set('Grip', 'peak', 'Constant');
set('Elbow flexion', 'setup', `${d(C.elbowAng(Wt))} with the arms long behind the head`); set('Elbow flexion', 'peak', `${d(C.elbowAng(Wb))} with the bar over the upper chest`);
set('Shoulder elevation', 'setup', `${d(K.poses.start.ch.shoulder_r.elev)}: arms long past the head`); set('Shoulder elevation', 'peak', `${d(K.poses.end.ch.shoulder_r.elev)}: elbows down toward the sides`);
set('Trunk', 'setup', `Lying on the ${BENCH_H} cm bench, feet flat`); set('Trunk', 'peak', 'Unchanged');
set('Tempo', 'setup', `Pause ${ph.setup.end} s with the arms long`); set('Tempo', 'peak', `${r1(ph.pull.end - ph.pull.start)} s pull, ${r1(ph.squeeze.end - ph.squeeze.start)} s squeeze, ${r1(ph.return.end - ph.return.start)} s return`);
const errs = Object.values(K.err).map((e) => e.grip);
console.log(`Lying Lat Pulldown: wrote ${L.write(ex)}\n  grip err max ${Math.max(...errs)} anchor ${ANCHOR}\n  ${JSON.stringify({ floor: ck.rep.floor, slide: ck.rep.slide, line: ck.rep.line, bar: ck.barClr, width: ck.rep.width, peak: ck.peak })}`);
if (Math.max(...errs) > 1) { console.error('FAIL: hands off the bar path'); process.exitCode = 1; }
