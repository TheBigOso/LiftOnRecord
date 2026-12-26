// Bodyweight Single Leg Deadlift Toe Touch:
// stand on the right leg (knee soft), the left foot just off the floor. Hinge at the right hip with a flat back
// while the left leg reaches back in line with the trunk (pelvis square), and reach the LEFT hand down toward the right
// toes (the right arm hangs); then drive the hip forward to stand tall, the free leg swinging back under the body. The hinge
// and balance follow author-barbell-single-leg-deadlift.js (copied, not shared: lunge-family stance, the root moved at every
// key so the centre of mass sits over the right mid-foot) with no bar; the left wrist is solved onto a path from beside the
// thigh to just above the right toes (mirror-image solve), the right arm hangs. Right foot planted. Authored on the right leg.
const L = require('./lib');
const { V, r1, clone } = L;
const { makeFamily } = require('./families/lunge');
const B = require('./families/b3-back');
const H = require('./families/hips');
const X = require('./families/b5-bbhinge');
const CB = require('./families/core-b');
const P = require('./families/b8-56');
const ID = 'bodyweight-single-leg-deadlift-toe-touch';
const meta = P.mkMeta('barbell-single-leg-deadlift', {
  id: ID, name: 'Bodyweight Single Leg Deadlift Toe Touch', url: '',
  aliases: ['Single-leg RDL with toe touch', 'Single-leg deadlift reach', 'One-leg hinge to toe touch'],
  exercise: { equipment: ['Body weight'], difficulty: 'Intermediate', secondaryBodyParts: ['Thighs (hamstrings)', 'Core', 'Feet and ankles (balance)'] },
  labels: ['Balance on the right leg', 'Hinge, reach to the toes', 'Touch', 'Hip forward, stand', 'Balance, reset'],
  cues: ['Stand on the right leg with the knee soft, left foot just off the floor, arms by the sides.', 'Hinge at the right hip with a flat back while the left leg reaches back; reach the left hand down toward the right toes.', 'Touch (or nearly touch) the toes with the trunk near level; hips square to the floor.', 'Drive the right hip forward and stand tall; the left leg swings back under you.', 'Find your balance, then repeat; switch legs after the set.'],
  mistakes: [['Rounding the back to reach the toes', 'Reach only as far as the back stays flat; bend the standing knee a little more.'], ['Hips opening to the side', 'Keep both hip bones pointing at the floor; the back toes point down.'], ['Standing knee locked', 'Keep a soft bend in the standing knee.'], ['Rushing and losing balance', 'Move slowly; touch down with the free foot if needed.']],
  safety: { cautions: ['Stop if sharp pain, numbness, tingling or giving-way occurs.', 'Balance: practise near a wall or chair you can touch.'], regressions: ['Kickstand single-leg deadlift (back toes on the floor).', 'Reach to the shin instead of the toes.'], progressions: ['Hold a light dumbbell in the reaching hand.', 'Pause 2 s at the bottom.'] },
  oneSide: false,
});
meta.props = []; meta.exercise.kinematics.find((k) => k.measure === 'Bar position').measure = 'Hand reach';
meta.exercise.kinematics.find((k) => k.measure === 'Hand reach').norm = 'Opposite hand to the standing foot, back flat (clinical opinion)';
meta.exercise.kinematics.find((k) => k.measure === 'Hand reach').sources = [];
require('fs').writeFileSync(require('path').join(__dirname, 'meta', `${ID}.json`), JSON.stringify(require('./clean-meta')(meta), null, 1));
const F = makeFamily({ toe: 6, half: 9 });
const PITCH = +(process.env.P ?? -95), KNEE_TOP = 8, KNEE = +(process.env.K ?? 34);
const MID = [5, 9];
const FREE = { top: { hip: 12, knee: 65, dorsi: -25 }, bottom: { hip: 8, knee: 6, dorsi: -8 } };
let guessL = [20, 15, 0];
function build(f, rx, rz) {
  const g = f * f * (3 - 2 * f) * 0.35 + f * 0.65;
  const kn = KNEE_TOP + (KNEE - KNEE_TOP) * Math.min(1, f / 0.4);
  let spec = { root: [rx, 85, rz], pitch: r1(PITCH * g), spine: { l5: r1(-3 * g), t12: r1(4 * g), t6: r1(4 * g) }, feet: { r: { c: 'flat', x: 0 }, l: { c: 'flat', x: -10, z: -9, lift: 12, w: 0 } } };
  spec = F.rootY(spec, kn);
  let p = F.pose(spec);
  // trunk turns a little toward the right foot as the left hand reaches across
  p.ch.spine_t12.rot = r1(-6 * g); p.ch.spine_t6.rot = r1(-6 * g);
  const lean = -spec.pitch, nk = -Math.min(lean, 80) * 0.16;
  p.ch.neck_c7 = { rot: 0, flex: r1(nk * 0.45) }; p.ch.head_c1 = { rot: 0, flex: r1(nk * 0.55) };
  const u = Math.pow(f, 0.9), lerp = (a, b) => r1(a + (b - a) * u);
  p.ch.hip_l = { flex: lerp(FREE.top.hip, FREE.bottom.hip), abd: 0, rot: 0 }; p.ch.knee_l = { flex: lerp(FREE.top.knee, FREE.bottom.knee) }; p.ch.ankle_l = { dorsi: lerp(FREE.top.dorsi, FREE.bottom.dorsi) };
  p.ch.sc_r = { protract: r1(2 + 3 * g), elevate: r1(-2 - 2 * g) }; p.ch.sc_l = { protract: r1(2 + 10 * g), elevate: r1(-2 + 4 * g) };
  // right arm hangs straight down (world), left wrist from beside the left thigh to just above the right toes
  const W0 = F.fk(p);
  const hangR = V.add(W0.shoulder_r.p, [2, -L.reach(10), 2]);
  p = L.armToTarget(p, hangR, { wrist: { pron: 80, flex: 0, dev: 0 }, guess: [20, 15, 0], axial: 0 });
  const toe = V.add(W0.toe_r.p, [+(process.env.TX ?? 2), +(process.env.TY ?? 12), 0]);
  const startL = V.add(W0.shoulder_l.p, [2, -L.reach(10), -2]);
  const e = f * f * (3 - 2 * f), tgtL = V.add(V.scale(startL, 1 - e), V.scale(toe, e));
  const m = CB.mirror(p), tm = [tgtL[0], tgtL[1], -tgtL[2]];
  let sol = null, best = 1e9;
  for (const g of [guessL, [20, 20, 0], [40, 45, 0], [60, 70, 0], [80, 100, 0], [90, 130, 0], [70, 60, 40], [70, 60, -40]]) {
    const q = L.armToTarget(m, tm, { wrist: { pron: 80, flex: 0, dev: 0 }, guess: g, axial: 0 }), c = q.ch.shoulder_r;
    const err = V.len(V.sub(L.fk(q).wrist_r.p, tm)) + (c.plane < -60 || c.plane > 140 ? 100 : 0) + (c.elev < 0 || c.elev > 210 ? 100 : 0);
    if (err < best) { best = err; sol = q; }
  }
  guessL = [sol.ch.shoulder_r.plane, sol.ch.shoulder_r.elev, sol.ch.shoulder_r.axial];
  for (const j of ['shoulder', 'elbow', 'wrist']) p.ch[`${j}_l`] = clone(sol.ch[`${j}_r`]);
  p = B.wrapPose(p);
  const W = F.fk(p);
  return { pose: p, W, reachErr: V.len(V.sub(W.wrist_l.p, tgtL)), toeGap: V.len(V.sub(W.handtip_l.p, W.toe_r.p)) };
}
function at(f) {
  let rx = 0, rz = 7, r;
  for (let i = 0; i < 8; i++) { r = build(f, rx, rz); const c = B.comX(r.W, []); const ex = c[0] - MID[0], ez = c[2] - MID[1]; if (Math.hypot(ex, ez) < 0.08) break; rx -= ex * 1.1; rz -= ez * 1.1; }
  r.com = B.comX(r.W, []);
  return r;
}
const ph = Object.fromEntries(meta.timeline.phases.map((p) => [p.id, [p.start, p.end]])), D = meta.timeline.duration;
const FS = [0, 0.12, 0.25, 0.38, 0.5, 0.62, 0.75, 0.88, 1], N = FS.length - 1;
const poses = {}, coms = []; let reachErr = 0, toeGap = 0;
FS.forEach((f, i) => { const r = at(f); poses[`h${i}`] = r.pose; coms.push(r.com.map(r1)); reachErr = Math.max(reachErr, r.reachErr); if (i === N) toeGap = r.toeGap; });
const keyframes = [{ t: 0, pose: 'h0' }, ...X.eased('h', FS, ph.lower[0], ph.lower[1]), ...X.eased('h', FS, ph.rise[0], ph.rise[1], true), { t: D, pose: 'h0' }];
const ex = H.module_(meta, F.contacts, poses, keyframes);
ex.props = [];
const rep = P.check(ex, { planted: ['leg_r'] });
const Wt = F.fk(poses.h0), Wb = F.fk(poses[`h${N}`]);
const legLine = r1(V.angle(V.sub(Wb.ankle_l.p, Wb.hip_l.p), V.sub(Wb.neck_c7.p, Wb.pelvis.p)));
const footUp = r1(Math.min(...[Wt, F.fk(poses.h1)].map((W) => Math.min(W.toe_l.p[1], W.ankle_l.p[1]))));
const comOff = r1(Math.max(...coms.map((c) => Math.hypot(c[0] - MID[0], c[2] - MID[1]))));
const handY = r1(H.bottomOf(Wb, 'hand_l'));
const set = H.setKin(ex), d = (v) => `≈${Math.round(v)}°`;
set('Hip flexion', 'setup', `${d(poses.h0.ch.hip_r.flex)} (standing hip)`); set('Hip flexion', 'peak', `${d(poses[`h${N}`].ch.hip_r.flex)} (joint channel), trunk ${d(90 - B.trunkLean(Wb))} above level`);
set('Knee flexion', 'setup', `${d(B.kneeOf(Wt, 'r'))} (standing knee)`); set('Knee flexion', 'peak', d(B.kneeOf(Wb, 'r')));
set('Free leg', 'setup', `Hovering beside the standing ankle (toe ${footUp} cm up)`); set('Free leg', 'peak', `Hip-to-ankle line ${legLine}° to the trunk line (180 = one straight line), pelvis level`);
set('Hand reach', 'setup', 'Arms by the sides'); set('Hand reach', 'peak', `Left hand ${handY} cm above the floor at the right toes (fingertips ${r1(toeGap)} cm from the toe joint); centre of mass within ${comOff} cm of the right mid-foot`);
set('Tempo', 'setup', `Balance ${ph.setup[1]} s`); set('Tempo', 'peak', `${r1(ph.lower[1] - ph.lower[0])} s down, ${r1(ph.bottom[1] - ph.bottom[0])} s pause, ${r1(ph.rise[1] - ph.rise[0])} s up, ${r1(D - ph.rise[1])} s reset`);
const pk = P.measureRange(ex, meta, { name: 'hipFlexion', pad: 4 });
console.log(`${meta.exercise.name}: wrote ${L.write(ex)}\n  hip ${poses.h0.ch.hip_r.flex}->${poses[`h${N}`].ch.hip_r.flex}, knee ${r1(B.kneeOf(Wb, 'r'))}, leg line ${legLine}, foot up ${footUp}, handY ${handY}, toeGap ${r1(toeGap)}, reachErr ${r1(reachErr)}, com off ${comOff}, slide ${rep.slide} floor ${rep.floor} peak ${pk}`);
P.gate(ID, [...rep.bad.filter((b) => !/^peak/.test(b)), footUp < 0.5 && 'free foot touches the floor', toeGap > 16 && `fingertips far from the toes ${r1(toeGap)}`, handY < 0 && 'hand through the floor']);
