// Cable Lying Bicep Curl: lying on the
// back on a mat with the head away from a low pulley, knees bent and feet flat, wide apart, near the tower so the cable runs
// between the feet and knees. Straight bar (cable attachment 'bar', 50 cm), underhand grip about shoulder width; the upper
// arms rest on the floor along the sides, elbows on the mat. The forearms curl the bar from just above the hips to over the
// chest about the elbows, which stay on the floor, then lower under control against the cable. Arms solved onto the bar
// with barbell.js armsOnBar (mirrored: constant grip width), start angle by bisection on the bar's clearance from the body.
// Bilateral. Model: author-barbell-lying-biceps-curl.js (same body solve), cable props instead of the barbell; meta from
// it via b7-01 metaFrom.
const B7 = require('./families/b7-01');
const CA = require('./families/b5-cablearms');
const C = require('./families/eq-cable');
const ID = 'cable-lying-bicep-curl';
const meta = B7.metaFrom({
  id: ID, name: 'Cable Lying Bicep Curl', base: 'barbell-lying-biceps-curl',
  url: '',
  aliases: ['Lying cable curl', 'Supine cable bar curl', 'Floor cable curl'],
  cues: ['Lie on your back on a mat with your feet toward a low pulley, knees bent, feet flat and wide so the cable runs between them. Upper arms on the floor beside the body, underhand grip about shoulder width, bar just above the hips.',
    'Breathe out and curl the bar up over the chest; the elbows stay on the floor.',
    'Squeeze at the top with the forearms just past vertical.',
    'Breathe in and lower slowly against the cable until the bar is just above the hips.',
    'Pause with the cable taut, then repeat.'],
  mistakes: [['Elbows lifting off the floor', 'Keep the upper arms pinned to the mat; lighten the stack.'], ['Letting the cable pull the bar down fast', 'Lower in about 2-3 s.'], ['Wrists curling at the top', 'Keep the wrists straight.'], ['Head lifting to watch the bar', 'Keep the head relaxed on the mat.']],
  set: { 'exercise.equipment': ['Cable machine (low pulley)', 'Straight bar attachment', 'Mat'] },
});
const L = require('./lib');
const { V, R, r1, clone } = L;
const H = require('./families/hips');
const BB = require('./families/barbell');
const EQ = require('./families/equip');
const P5 = require('./families/b5-bbpress');

const GW = 40, A1 = +(process.env.A1 ?? 128), CLEAR = 1.0;
// supine on the floor, knees bent, feet flat (planted leg contacts at the solved feet)
let base = H.lieBase();
base.ch.sc_r = { protract: 0, elevate: 0 }; base.ch.sc_l = clone(base.ch.sc_r);
const contacts = [H.legC('r', { pole: [1, 0.3, 0.15] }), H.legC('l', { pole: [1, 0.3, -0.15] })];
const STANCE = 22;
const FX = (() => { const Wb0 = L.fk(base); let a = Wb0.hip_r.p[0] + 20, b = Wb0.hip_r.p[0] + 70, x = 0; for (let i = 0; i < 40; i++) { x = (a + b) / 2; const p = clone(base); p.ik = { leg_r: { target: [x, L.ANKLE_H, STANCE], weight: 1 } }; if (H.kneeOf(L.fk(p, contacts), 'r') > 90) a = x; else b = x; } return r1(x); })();
const FOOT = { r: [FX, L.ANKLE_H, STANCE], l: [FX, L.ANKLE_H, -STANCE] };
base.ik = { leg_r: { target: FOOT.r.slice(), weight: 1 }, leg_l: { target: FOOT.l.slice(), weight: 1 } };
base = H.fitLeg(base, 'r', contacts[0], FOOT.r); base = H.fitLeg(base, 'l', contacts[1], FOOT.l);
for (const j of ['hip_r', 'hip_l', 'knee_r', 'knee_l', 'ankle_r', 'ankle_l']) for (const c in base.ch[j]) base.ch[j][c] = r1(L.wrap(base.ch[j][c]));
delete base.__cost;
{ const lift = -L.shapeMinY(L.fk(base, contacts)).y; if (lift > 0) { base.root.pos[1] = r1(base.root.pos[1] + lift + 0.05); base = H.fitLeg(base, 'r', contacts[0], FOOT.r); base = H.fitLeg(base, 'l', contacts[1], FOOT.l); delete base.__cost; for (const j of ['hip_r', 'hip_l', 'knee_r', 'knee_l', 'ankle_r', 'ankle_l']) for (const c in base.ch[j]) base.ch[j][c] = r1(L.wrap(base.ch[j][c])); } }
const W0 = L.fk(base, contacts), S = W0.shoulder_r.p, dG = P5.elbowToGrip(base);
// elbow on the mat beside the trunk: upper arm along the body toward the feet, elbow joint ELB_Y above the floor
const ELB_Y = +(process.env.EY ?? 5.5), EZ = GW / 2 + 1;
const dyE = S[1] - ELB_Y, dzE = EZ - S[2];
const E = [r1(S[0] + Math.sqrt(Math.max(1, L.UA * L.UA - dyE * dyE - dzE * dzE))), ELB_Y, EZ];
let guesses = [[0, 20, 0, 60, -90], [-30, 15, 40, 60, -60], [20, 25, -40, 40, -120], [0, 10, 90, 90, 0]];
let gErr = 0;
// a: forearm angle above the floor toward the feet (0 = pointing at the feet along the floor, 90 = straight up)
function solve(a) {
  const fa = [Math.cos(a * R.DEG), Math.sin(a * R.DEG), 0];
  const dz = GW / 2 - E[2], rr = Math.sqrt(Math.max(1, dG * dG - dz * dz));
  const g = [E[0] + fa[0] * rr, E[1] + fa[1] * rr, GW / 2];
  const palm = [-Math.sin(a * R.DEG), Math.cos(a * R.DEG), 0];   // palm up toward the ceiling / head (supinated)
  const q = BB.armsOnBar(base, g, { palm, thumb: [0, 0, 1], elbow: E, elbowW: 2, guesses });
  delete q.__cost;
  gErr = Math.max(gErr, V.len(V.sub(EQ.gripPoint(L.fk(q, contacts), 'r', BB.GRIP).p, g)));
  return q;
}
const clearOf = (q) => CA.barClear(L.fk(q, contacts), { half: 25 }).d;
let lo = 5, hi = 80;
for (let i = 0; i < 16; i++) { const m = (lo + hi) / 2; if (clearOf(solve(m)) >= CLEAR) hi = m; else lo = m; }
const A0 = r1(hi + 0.5);
const FS = [0, 0.12, 0.25, 0.38, 0.5, 0.62, 0.75, 0.88, 1], N = FS.length - 1, poses = {};
FS.forEach((f, i) => { const q = solve(A0 + (A1 - A0) * f); guesses = [[q.ch.shoulder_r.plane, q.ch.shoulder_r.elev, q.ch.shoulder_r.axial, q.ch.elbow_r.flex, q.ch.wrist_r.pron, q.ch.wrist_r.flex, q.ch.wrist_r.dev]]; poses[`c${i}`] = q; });
const ease = (u) => u * u * (3 - 2 * u);
const inv = (y) => { let a = 0, b = 1; for (let k = 0; k < 40; k++) { const m = (a + b) / 2; if (ease(m) < y) a = m; else b = m; } return (a + b) / 2; };
const ph = Object.fromEntries(meta.timeline.phases.map((p) => [p.id, [p.start, p.end]])), D = meta.timeline.duration;
const keyframes = [{ t: 0, pose: 'c0' }, { t: ph.setup[1], pose: 'c0' }];
FS.slice(1).forEach((f, i) => keyframes.push({ t: +(ph.lift[0] + (ph.lift[1] - ph.lift[0]) * inv(f)).toFixed(3), pose: `c${i + 1}` }));
keyframes.push({ t: ph.top[1], pose: `c${N}` });
for (let i = N - 1; i >= 0; i--) keyframes.push({ t: +(ph.lower[0] + (ph.lower[1] - ph.lower[0]) * inv(1 - FS[i])).toFixed(3), pose: `c${i}` });
keyframes.push({ t: D, pose: 'c0' });
const ex = H.module_(meta, contacts, poses, keyframes);
const Wm = L.fk(base, contacts);
const ANCHOR = [r1(FX + 38), 8, 0];
ex.props = [{ id: 'mat', kind: 'mat', center: [r1((Wm.head_c1.p[0] + Wm.ankle_r.p[0]) / 2), 0, 0], size: [r1(Wm.ankle_r.p[0] - Wm.head_c1.p[0] + 50), 0.6, 70] }, EQ.cableTower(ANCHOR), { id: 'bar', kind: 'cable', attachment: 'bar', size: [50, 3, 3], anchor: ANCHOR, attach: { joint: 'wrist_r', with: 'wrist_l' } }];
const crep = C.scan(ex, { line: (W) => [ANCHOR, EQ.attachPoint(W, { two: true })] }); C.gate(ID, crep, { minLine: 1 });
let barMin = 1e9; H.loopReport(ex, { probe: (W) => { barMin = Math.min(barMin, CA.barClear(W, { half: 25 }).d); } });
const lr = H.loopReport(ex, { planted: ['leg_r', 'leg_l'] }), sw = { barBody: +barMin.toFixed(2), barFloor: 1, width: crep.gripWidth, widthRange: +(crep.gripWidth[1] - crep.gripWidth[0]).toFixed(2), slide: lr.slide, floor: lr.floor };
const Wb = L.fk(poses.c0, contacts), Wt = L.fk(poses[`c${N}`], contacts), bb = EQ.barAt(Wb, BB.GRIP), bt = EQ.barAt(Wt, BB.GRIP);
const set = H.setKin(ex), d = (v) => `≈${Math.round(v)}°`;
set('Elbow flexion', 'setup', `${d(BB.elbowOf(Wb, 'r'))} (bar ${r1(sw.barBody)} cm or more off the hips / thighs)`); set('Elbow flexion', 'peak', `${d(BB.elbowOf(Wt, 'r'))}: ${d(BB.elbowOf(Wt, 'r') - BB.elbowOf(Wb, 'r'))} of range`);
set('Forearm rotation', 'setup', `Underhand (supinated) grip, ${GW} cm between the handle centres`); set('Forearm rotation', 'peak', `Held; grip width ${sw.width[0]}-${sw.width[1]} cm`);
set('Upper arm', 'setup', `Upper arms on the floor along the trunk, elbows on the mat (${r1(E[0] - S[0])} cm toward the feet from the shoulders)`); set('Upper arm', 'peak', 'Unchanged (the floor fixes them)');
set('Tempo', 'setup', `Hold ${ph.setup[1]} s`); set('Tempo', 'peak', `${r1(ph.lift[1] - ph.lift[0])} s up, ${r1(ph.top[1] - ph.top[0])} s squeeze, ${r1(ph.lower[1] - ph.lower[0])} s down, ${r1(D - ph.lower[1])} s pause`);
set('Lying position', 'setup', `On the back on a mat, knees bent about 90°, feet flat ${2 * STANCE} cm apart; low pulley ${r1(ANCHOR[0] - FX)} cm past the feet`); set('Lying position', 'peak', `Unchanged; bar ${r1(bt.c[1])} cm above the floor at the top, over the chest`);
const tf = V.angle(V.sub(W0.neck_c7.p, W0.pelvis.p), [0, 1, 0]);
ex.checks.measure = { name: 'trunkFlexion', min: Math.floor(tf - 6), max: Math.ceil(tf + 6) };
console.log(`Cable Lying Bicep Curl: wrote ${L.write(ex)}\n  A0 ${A0} A1 ${A1} E ${E} S ${S.map(r1)} gripErr ${gErr.toFixed(2)} elbow ${r1(BB.elbowOf(Wb, 'r'))}->${r1(BB.elbowOf(Wt, 'r'))} bar ${bb.c.map(r1)} -> ${bt.c.map(r1)}\n  sweep ${JSON.stringify(sw)} line ${JSON.stringify(crep.line)}`);
if (sw.widthRange > 1.0 || gErr > 0.6) { console.error('FAIL: hands off the bar / grip width varies'); process.exitCode = 1; }
if (sw.barFloor < 0 || sw.barBody < 0) { console.error('FAIL: bar into the body or plates through the floor'); process.exitCode = 1; }
if (sw.slide > 0.05 || sw.floor < -0.5) { console.error('FAIL: feet slide or body through the floor'); process.exitCode = 1; }
