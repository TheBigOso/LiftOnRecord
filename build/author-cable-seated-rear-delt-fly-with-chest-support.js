// Cable Seated Rear Delt Fly with Chest Support:
// seated on a box between two pulleys set at shoulder height in front (a crossover), feet flat (planted leg contacts),
// the trunk leaned about 18 degrees forward with the chest resting on an inclined chest pad (an adjustable bench set in
// front of the knees with its back pad leaning toward the athlete; the pad's upper edge stays below the shoulders so the
// arms move freely). Each hand holds the D-handle from the opposite pulley (thumbs up), so the cables cross in front. From
// the arms long in front at shoulder height, the arms sweep out in a wide horizontal arc to a T in line with the
// shoulders, elbows fixed at a soft angle, shoulder blades drawing back, then return. The pad removes the trunk work.
// Bilateral (right arm solved, left mirrored). Built like author-cable-seated-reverse-fly.js on build/families/b8-30.js
// pullMod.
const L = require('./lib');
const { V, r1, clone } = L;
const K = require('./families/b7-06');
const P = require('./families/b8-30');
const B = require('./families/b5-cablepull');
const DB = require('./families/dumbbell');
const EQ = require('./families/equip');

const ID = 'cable-seated-rear-delt-fly-with-chest-support';
const meta = K.writeMeta({
  id: ID, name: 'Cable Seated Rear Delt Fly with Chest Support', url: '',
  aliases: ['Chest-supported cable reverse fly', 'Seated cable rear delt fly on a chest pad', 'Supported crossover rear delt fly'],
  bodyPart: 'Shoulders (rear deltoid)', secondary: ['Upper back'], equipment: ['Cable machine (two pulleys)', 'D-handles', 'Box', 'Adjustable bench (chest pad)'],
  difficulty: 'Beginner', mechanics: 'Isolation (shoulder)', plane: 'Transverse',
  muscles: { target: ['post_deltoid*'], synergist: ['rhomboids_midtrap*', 'infraspinatus*'], stabilizer: ['lat_deltoid*', 'upper_traps*', 'forearm_flexors*'], lengthened: ['post_deltoid*'] },
  notes: { post_deltoid: 'Prime mover: sweeps the arms out and back in the horizontal plane (Schoenfeld et al. 2013).', rhomboids_midtrap: 'Draw the shoulder blades together at the end of the arc (Ekstrom et al. 2003).', infraspinatus: 'Helps take the arms back and keeps the humerus centred.', lat_deltoid: 'Holds the arms up at shoulder height.', upper_traps: 'Steady the shoulder girdle; keep it down.', forearm_flexors: 'Grip the handles.' },
  breathing: ['Breathe out as the arms open, breathe in as they return.', 'About 1.2 s out, short hold, 2 s back'],
  rx: ['3', '12-20', '1.2-0.4-2-0.5 (open-hold-return-pause, seconds)', '1-3 times a week', 'Add reps, then load'],
  phases: [
    ['setup', 'Arms long in front', 0.5, 'Sit with your chest on the pad, each hand holding the opposite handle, arms long in front at shoulder height.'],
    ['open', 'Sweep out to a T', 1.2, 'Breathe out and sweep the arms out and back in a wide arc until they are in line with the shoulders.'],
    ['hold', 'Hold the T', 0.4, 'Pause with the shoulder blades drawn back, chest on the pad.'],
    ['close', 'Return slowly', 2.0, 'Let the arms come back in front under control.'],
    ['reset', 'Pause', 0.5, 'Short pause, then repeat.'],
  ],
  mistakes: [['Lifting the chest off the pad', 'Keep the chest on the pad; let only the arms move.'], ['Bending the elbows to pull', 'Keep the elbows soft and fixed; this is a fly, not a row.'], ['Shrugging', 'Shoulders down, away from the ears.'], ['Swinging the arms back', 'Open under control and pause at the T.']],
  kin: [['Shoulder horizontal abduction', 'From the arms in front to about in line with the shoulders (clinical opinion)', ['schoenfeld2013']], ['Shoulder elevation', 'About 80-90 degrees from the trunk, held (clinical opinion)'], ['Elbow flexion', 'Soft and fixed, about 10-20 degrees (clinical opinion)'], ['Trunk', 'Leaned forward on the chest pad, still (clinical opinion)'], ['Tempo', 'Controlled, slower back (clinical opinion)']],
  sources: ['schoenfeld2013', 'ekstrom2003'],
  safety: { cautions: ['Shoulder pinching at the back of the arc: stop a little earlier.'], modify: ['Lower the pulleys a little.'], regressions: ['Lighter stacks.', 'Band pull-apart.'], progressions: ['Pause at the T for 2 s.', 'Slower return (3 s).'] },
  measure: ['kneeFlexion', 75, 100], camera: 'threeQuarter', cameraOver: { threeQuarter: { yaw: -40, pitch: 20, label: '3/4' } },
});

const LEAN = 18, FLEX = 14, HAND0 = 14, PHI1 = 90, DROP = 4;
const base = B.seatedBox({ feet: 'floor', stance: 16, seatH: 46 });
const trunkAt = (f, k) => {
  const p = B.leanTo(base, LEAN);
  p.ch.sc_r = { protract: r1(8 - 18 * k), elevate: 2 }; p.ch.sc_l = clone(p.ch.sc_r);
  p.ch.neck_c7 = { rot: 0, flex: -14 }; p.ch.head_c1 = { rot: 0, flex: -6 };
  return p;
};
const R0 = L.reach(FLEX) + 7.2;
const gripOn = (S, phi) => { const a = phi * Math.PI / 180, h = Math.sqrt(R0 * R0 - DROP * DROP); return [S[0] + h * Math.cos(a), S[1] - DROP, S[2] + h * Math.sin(a)]; };
const W0 = L.fk(trunkAt(0, 0), base.contacts), S0 = W0.shoulder_r.p;
const PHI0 = Math.asin((HAND0 - S0[2]) / R0) * 180 / Math.PI;
const AX = r1(S0[0] + 115), AZ = 55, AY = r1(S0[1] - DROP);
const A_L = [AX, r1(AY + 6), -AZ], A_R = [AX, r1(AY - 6), AZ];
// chest pad: an adjustable bench in front of the knees, its short back pad leaning toward the athlete (the pad's 6 cm
// thickness lies on the athlete's side of the hinge line); the hinge is placed (bisection) so the pad's lower face just
// touches the chest, with the pad's upper edge below the shoulders so the arms pass over it
const PA = 70, PH = 66, padY = r1(S0[1] - 11);
const NIN = [-Math.sin(PA * Math.PI / 180), -Math.cos(PA * Math.PI / 180), 0];
const tA = Math.tan(PA * Math.PI / 180), lineAt = (y) => (y - PH) / tA; // x offset of the pad line toward the athlete at height y
const faceAt = (hx, y, z) => [hx - lineAt(y) + NIN[0] * 6, y + NIN[1] * 6, z];
const TRUNK = ['chest', 'pecs_r', 'pecs_l', 'ribcage', 'abdomen'];
const padGap = (W, hx) => { let m = 1e9; for (let i = 0; i <= 12; i++) for (const z of [-10, 0, 10]) { const q = faceAt(hx, PH + (padY - PH) * i / 12, z); for (const sh of TRUNK) m = Math.min(m, EQ.pointShape(W, q, sh)); } return m; };
let lo = 0, hi = 120; for (let i = 0; i < 40; i++) { const m = (lo + hi) / 2; if (padGap(W0, m) > 0.3) hi = m; else lo = m; }
const hingeX = r1(hi), backLen = r1((padY - PH) / Math.sin(PA * Math.PI / 180));
const pad = DB.bench({ x: hingeX + 18, seat: 36, height: PH, width: 28, angle: PA, back: backLen, side: -1, id: 'chest_pad' }).prop;
const r = P.pullMod({ meta, id: ID, contacts: base.contacts, base: base.pose, trunkAt, N: 10,
  guess: { plane: 95, elev: 86, axial: -10, pron: 90, flex: FLEX }, flexAt: () => FLEX,
  gripAt: (f, k, W) => gripOn(W.shoulder_r.p, PHI0 + (PHI1 - PHI0) * k),
  elbowAt: (f, k, W) => { const S = W.shoulder_r.p, g = gripOn(S, PHI0 + (PHI1 - PHI0) * k); return V.add(V.add(S, V.scale(V.norm(V.sub(g, S)), L.UA)), [0, -2.5, 0]); }, wElbowAt: () => 0.5,
  palmAt: (f, k) => { const a = (PHI0 + (PHI1 - PHI0) * k) * Math.PI / 180; return [Math.sin(a), 0, -Math.cos(a)]; }, axis: [0, 1, 0],
  props: () => [base.seat, pad, K.tower(A_L, [12, -10], 'tower_l'), K.tower(A_R, [12, 10], 'tower_r'), K.handle(A_L, 'r'), K.handle(A_R, 'l')],
  check: { minLine: 1, skip: { handle_r: /^(hand|thumb|forearm)_r$/, handle_l: /^(hand|thumb|forearm)_l$/ } } });
// the pad against the body: trunk contact distance (min over the loop) and clearance from the legs and arms
let padPen = 1e9, kneeGap = 1e9;
require('./families/hips').loopReport(r.ex, { probe: (W) => { padPen = Math.min(padPen, padGap(W, hingeX)); for (let i = 0; i <= 12; i++) for (const z of [-12, 0, 12]) { const q = faceAt(hingeX, PH + (padY - PH) * i / 12, z); for (const sh of ['quad_r', 'quad_l', 'thigh_r', 'thigh_l', 'shank_r', 'shank_l', 'hand_r', 'hand_l', 'forearm_r', 'forearm_l', 'upperarm_r', 'upperarm_l', 'biceps_r', 'biceps_l']) kneeGap = Math.min(kneeGap, EQ.pointShape(W, q, sh)); } } });
if (padPen < -0.5 || padPen > 1.5) { console.error(`FAIL ${ID}: chest not resting on the pad (${r1(padPen)})`); process.exitCode = 1; }
if (kneeGap < 0) { console.error(`FAIL ${ID}: chest pad into the legs or arms (${r1(kneeGap)})`); process.exitCode = 1; }
const Ws = L.fk(r.keys[0], base.contacts), We = L.fk(r.keys[r.keys.length - 1], base.contacts);
const hz = (W) => { const u = V.sub(W.elbow_r.p, W.shoulder_r.p); return Math.atan2(u[2], u[0]) * 180 / Math.PI; };
K.fill(r.ex, {
  'Shoulder horizontal abduction': [`Upper arm ${K.deg(hz(Ws))} from straight ahead`, `${K.deg(hz(We))} from straight ahead (arms in a T)`],
  'Shoulder elevation': [`${K.deg(B.armTrunk(Ws))} from the trunk`, K.deg(B.armTrunk(We))], 'Elbow flexion': [`${K.deg(K.elbowAng(Ws))}, fixed`, 'Unchanged'],
  Trunk: [`${K.deg(B.trunkDeg(Ws))} forward of upright, chest on the pad`, 'Unchanged'], Tempo: K.tempoText(meta),
});
console.log(K.summary('Cable Seated Rear Delt Fly with Chest Support', r.ex, r.rep), '\n  grip err', r.worst, 'pad pen', r1(padPen), 'gap', r1(kneeGap), 'hinge', hingeX, 'knee', r1(W0.knee_r.p[0]), 'padY', padY, 'S', S0.map(r1));
