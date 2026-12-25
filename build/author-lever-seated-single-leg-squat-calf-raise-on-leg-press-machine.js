// Machine Seated Single Leg Squat Calf Raise on Leg Press Machine:
// a single-leg press finished with a calf press, on the seated lever leg press (seat 46 cm, back pad 25 degrees back
// from vertical; prop kind 'sled', type leg_press in lever mode, the footplate on a 95 cm arm). The right foot sits on the
// lower part of the plate; the left foot rests on the floor beside the seat; hands on the side handles. From a knee bent to
// about 90 degrees the right leg presses the plate out to nearly straight (knee about 12 degrees), then, with the knee held
// still, the ankle points the toes (30 degrees) and pushes the plate a little further; then the heel comes back and the knee
// bends to the start. The plate follows the ball of the right foot on its arc; during the calf part the lever angle is
// solved so the knee angle stays the same. Authored on the right leg. Family gear-g3lower.js legPress.
const L = require('./lib');
const { r1 } = L;
const H = require('./families/hips');
const G = require('./families/gear-g3lower');
const GL = require('./families/gear-lever');
const meta = require('./meta/lever-seated-single-leg-squat-calf-raise-on-leg-press-machine.json');

const KNEE = 12, PLANTAR = 30;
const lp = G.legPress({ mode: 'lever', legs: 'r', seat: { x: -10, y: 46, d: 40, w: 46, t: 8 }, back: { x: -28, y: 48, h: 68, w: 44, t: 9, angle: 25 }, dirDeg: 10, plateTilt: 22, h: 0, footOff: -22, radius: 95, stance: 10, toe: 6, kTop: KNEE, kBot: 90, handleZ: 34, freeFoot: [30, 16] });
// widen the lever stops: the calf part swings the plate past the press top
lp.params.range = [r1(lp.params.range[0] - 12), r1(lp.params.range[1] + 12)]; lp.S.P.range = lp.params.range; lp.S.prop.params.range = lp.params.range;
const tvU = (u) => lp.travel.top + (lp.travel.bot - lp.travel.top) * u;
// calf: lever travel for an ankle angle with the knee held at KNEE (bisection on the drawn knee angle)
const calfAt = (deg) => {
  const k = (tv) => lp.poseAt(tv, deg).ch.knee_r.flex, span = Math.abs(lp.travel.bot - lp.travel.top) * 0.5 + 6;
  let a = lp.travel.top - span, b = lp.travel.top + span; const inc = k(b) > k(a);
  for (let i = 0; i < 28; i++) { const m = (a + b) / 2; if ((k(m) < KNEE) === inc) a = m; else b = m; }
  return lp.poseAt((a + b) / 2, deg);
};
const ph = meta.timeline.phases, D = meta.timeline.duration, ease = (u) => 0.5 - 0.5 * Math.cos(Math.PI * u);
const poses = {}, keyframes = [], key = (t, nm, mk) => { if (mk && !poses[nm]) poses[nm] = mk(); keyframes.push({ t: +t.toFixed(3), pose: nm }); };
const tPressEnd = 2.0, tCalfDown = 4.0, N = 6, NC = 4;
key(0, 'bottom', () => lp.poseAt(tvU(1))); key(ph[0].end, 'bottom');
for (let i = 1; i < N; i++) key(ph[0].end + (tPressEnd - ph[0].end) * i / N, `p${i}`, () => lp.poseAt(tvU(1 - ease(i / N))));
key(tPressEnd, 'top', () => lp.poseAt(tvU(0)));
for (let i = 1; i < NC; i++) key(tPressEnd + (ph[1].end - tPressEnd) * i / NC, `c${i}`, () => calfAt(PLANTAR * ease(i / NC)));
key(ph[1].end, 'point', () => calfAt(PLANTAR)); key(ph[2].end, 'point');
for (let i = 1; i < NC; i++) key(ph[2].end + (tCalfDown - ph[2].end) * i / NC, `c${NC - i}`);
key(tCalfDown, 'top');
for (let i = 1; i < N; i++) key(tCalfDown + (ph[3].end - tCalfDown) * i / N, `p${N - i}`);
key(ph[3].end, 'bottom'); key(D, 'bottom');
const ex = H.module_(meta, lp.contacts, poses, keyframes);
const Wt = L.fk(poses.bottom, lp.contacts), Wref = L.fk(poses.top, lp.contacts); lp.S.P.ref = lp.S.toLocal(G.sledTarget(lp.S, Wref)).slice(0, 2).map((v) => +v.toFixed(2)); lp.S.prop.params.ref = lp.S.P.ref;
ex.props = [lp.S.prop, ...GL.handProps()];
const rep = G.sledTrack(ex, lp.S, { planted: ['leg_l'], skip: { car: /^(hand|thumb|forearm)_|^foot_/, fixed: /^(hand|thumb|forearm)_/ } });
const set = H.setKin(ex), d = (v) => `≈${Math.round(v)}°`, Wtop = L.fk(poses.top, lp.contacts), Wp = L.fk(poses.point, lp.contacts);
set('Knee flexion', 'setup', `${d(H.kneeOf(Wt, 'r'))} at the start`); set('Knee flexion', 'peak', `${d(H.kneeOf(Wtop, 'r'))} at the top, held through the calf press (${d(H.kneeOf(Wp, 'r'))})`);
set('Ankle', 'setup', `${d(poses.bottom.ch.ankle_r.dorsi)} dorsiflexion at the start`); set('Ankle', 'peak', `${d(poses.point.ch.ankle_r.dorsi)} (toes pointed) at the top`);
set('Seat and back', 'setup', 'Seat 46 cm high, back pad 25° back from vertical'); set('Seat and back', 'peak', 'Unchanged (hips and back on the pads)');
set('Plate travel', 'setup', 'Plate on a 95 cm lever arm'); set('Plate travel', 'peak', `${r1(rep.sled.travel[1] - rep.sled.travel[0])}° of lever swing in all`);
set('Foot position', 'setup', 'Right foot on the lower part of the plate, toes out 6°; left foot on the floor'); set('Foot position', 'peak', 'The ball of the foot stays on the same spot of the plate');
set('Tempo', 'setup', `Start ${ph[0].end} s`); set('Tempo', 'peak', `${r1(tPressEnd - ph[0].end)} s press, ${r1(ph[1].end - tPressEnd)} s calf, ${r1(ph[2].end - ph[1].end)} s squeeze, ${r1(ph[3].end - ph[2].end)} s back`);
console.log(`${meta.exercise.name}: wrote ${L.write(ex)}\n  ${JSON.stringify({ pivot: lp.params.pivot, range: lp.params.range, gripErr: +lp.gErr.toFixed(2), knee: [poses.bottom.ch.knee_r.flex, poses.top.ch.knee_r.flex, poses.point.ch.knee_r.flex], hip: [poses.bottom.ch.hip_r.flex, poses.top.ch.hip_r.flex], dorsi: [poses.bottom.ch.ankle_r.dorsi, poses.point.ch.ankle_r.dorsi] })}\n  ${JSON.stringify({ floor: rep.floor, slide: rep.slide, sled: rep.sled })}`);
G.sledGate(meta.exercise.id, rep, { minFixed: -2.5, minCar: -1.0, maxOff: 0.6 });
if (lp.gErr > 0.5) { console.error('FAIL: hands off the handles'); process.exitCode = 1; }
