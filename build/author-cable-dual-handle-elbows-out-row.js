// Cable Dual Handle Elbows Out Row: seated on a box facing
// a pulley set at about chest height, feet braced on a box foot plate (knees bent about 25 degrees, planted leg contacts).
// Two D-handles clipped to the one cable (one 'handle' prop per hand, both on the same pulley), overhand (palms down).
// From a full reach (arms long toward the pulley, hands close together, shoulder blades forward) the trunk stays upright
// as the elbows are rowed out to the sides at about shoulder height (upper arms flared about 75 degrees from the trunk), the
// hands separating to finish in front of the lower chest, wider than the shoulders, the shoulder blades drawn together;
// then the arms reach forward again. Targets the upper back and rear shoulders. Bilateral (right arm solved, left
// mirrored). Family b7-04.js.
const L = require('./lib');
const { V, r1, clone } = L;
const H = require('./families/hips');
const EQ = require('./families/equip');
const C = require('./families/eq-cable');
const B = require('./families/b5-cablepull');
const X = require('./families/b6-08');
const M = require('./families/b7-04');

const ID = 'cable-dual-handle-elbows-out-row';
const meta = M.meta(M.ROW_BASE({
  id: ID, name: 'Cable Dual Handle Elbows Out Row', aliases: ['Two-handle wide-elbow cable row', 'Seated cable row, elbows flared', 'Cable upper-back row with D-handles'],
  ref: M.gv(24031, 'cable-dual-handle-elbows-out-row-male', 'Cable Dual Handle Elbows Out Row'),
  bodyPart: 'Back (upper back, rear shoulders)', secondary: ['Shoulders (rear deltoid)', 'Upper arms (biceps)'],
  mechanics: 'Compound (horizontal abduction of the shoulders, scapular retraction, elbow flexion)', plane: 'Transverse',
  equipment: ['Cable machine (pulley at chest height)', 'Two D-handles on one cable', 'Box seat and foot plate'],
  muscles: { target: ['rhomboids_midtrap*', 'post_deltoid*'], synergist: ['lats*', 'infraspinatus*', 'biceps*', 'forearm_flexors*'], stabilizer: ['spinal_extensors*', 'core', 'upper_traps*'], lengthened: ['rhomboids_midtrap*', 'post_deltoid*'] },
  notes: { rhomboids_midtrap: 'Prime movers: draw the shoulder blades together.', post_deltoid: 'Pull the flared upper arms back (horizontal abduction).', lats: 'Help early in the pull.', infraspinatus: 'Steadies the shoulders as the elbows flare.', biceps: 'Bend the elbows.', forearm_flexors: 'Grip the handles.', spinal_extensors: 'Hold the trunk upright.', core: 'Braces the trunk.', upper_traps: 'Steady the shoulder girdle; should not shrug.' },
  sources: ['schoenfeld2013', 'fenwick2009'],
  phases: M.PULL([
    'Sit tall facing the pulley, feet on the plate, knees soft; one D-handle in each hand, palms down, arms long toward the pulley.',
    'Breathe out; squeeze the shoulder blades together and row the elbows out to the sides at about shoulder height, hands toward the lower chest.',
    'Elbows out and back, hands wider than the shoulders, chest up.',
    'Breathe in and let the arms reach forward under control, hands coming together.',
    'Let the shoulder blades slide forward for a full stretch, then row again.',
  ], { t: [0.5, 1.2, 0.4, 2.0, 0.5], labels: ['Full reach', 'Row', 'Squeeze', 'Reach forward', 'Stretch'] }),
  mistakes: [['Leaning back to move the load', 'Keep the trunk upright; only the arms and shoulder blades move.'], ['Dropping the elbows to the sides', 'Keep the elbows out, upper arms flared about 70-80 degrees.'], ['Shrugging as you row', 'Keep the shoulders down.'], ['Bending the wrists back', 'Keep the wrists straight behind the handles.']],
  kin: [['Trunk lean', 'Upright and still (clinical opinion)'], ['Elbow flexion', 'From nearly straight to about 90-100 degrees (clinical opinion)'], ['Shoulder abduction', 'Elbows flared about 70-80 degrees from the trunk; a wide pronated pull favours the rear deltoid (Schoenfeld 2013)', ['schoenfeld2013']], ['Shoulder blades', 'From protracted to retracted (clinical opinion)'], ['Grip', 'Overhand (palms down) on free handles (clinical opinion)'], ['Tempo', 'Controlled, about 1 s pull and 2 s return (clinical opinion)']],
  guides: [{ id: 'elbowPath', kind: 'path', joint: 'elbow_r', from: 0.5, to: 1.7, label: 'Elbows out and back' }, { id: 'elbowAngle', kind: 'jointAngle', joint: 'elbow_r', normBand: [80, 110], label: 'Elbows bent at the finish' }],
}));

const ENV = (k, v) => +(process.env[k] ?? v);
const LEAN0 = 2, LEAN1 = -2, Z0 = 8, Z1 = 24, REACH = L.reach(14) + 7;
const base = B.seatedBox({ toeUp: 90, dorsi: 28, knee: 25 });
const plate = base.plate, top = plate.size[1];
const ANCHOR_X = r1(plate.center[0] + plate.size[0] / 2 + 6);
const trunkAt = (f, k) => {
  const lean = LEAN0 + (LEAN1 - LEAN0) * k, p = B.leanTo(base, lean);
  p.ch.sc_r = { protract: r1(10 - 22 * k), elevate: r1(1 - 3 * k) }; p.ch.sc_l = clone(p.ch.sc_r);
  p.ch.neck_c7 = { rot: 0, flex: r1(-0.6 * lean) }; p.ch.head_c1 = { rot: 0, flex: r1(-0.3 * lean) };
  return p;
};
const W0 = L.fk(trunkAt(0, 0), base.contacts), W1 = L.fk(trunkAt(1, 1), base.contacts);
const ANCHOR = [ANCHOR_X, r1(W0.shoulder_r.p[1] - 12), 0];
const S0 = W0.shoulder_r.p, toA = V.norm([ANCHOR[0] - S0[0], ANCHOR[1] - S0[1], 0]);
const G0 = V.add([S0[0], S0[1], Z0], V.scale(toA, Math.sqrt(REACH * REACH - (S0[2] - Z0) ** 2)));
// finish: elbows out to the sides about shoulder height (flared ~75 degrees), hands in front of the lower chest
const D1 = V.norm([ENV('EX', -0.35), ENV('EY', -0.3), ENV('EZ', 0.88)]), E1 = V.add(W1.shoulder_r.p, V.scale(D1, L.UA));
const G1 = [r1(B.extreme(W1, 'chest', [1, 0, 0])[0] + ENV('GX', 8)), r1(E1[1] + ENV('GY', 2)), r1(Z1)];
const D0 = V.norm(V.sub(G0, S0));
const palmAt = (f, k, W) => V.norm(B.lerpV([0, -0.3, -0.95], [0, -1, -0.1], k));
const { poses, err, names } = B.pullKeys({
  contacts: base.contacts, trunkAt, guess: { plane: 85, elev: 85, axial: -20, pron: 150, flex: 20 },
  gripAt: (f, k) => B.lerpV(G0, G1, k),
  elbowAt: (f, k, W) => V.add(W.shoulder_r.p, V.scale(V.norm(B.lerpV(D0, D1, k)), L.UA)), wElbowAt: (k) => 0.3 + 0.9 * k,
  palmAt, wPalm: ENV('WP', 1),
});
const keyframes = B.pullFrames(meta, names, { go: 'pull', hold: 'squeeze', back: 'return', rest: 'reset' });

const ex = H.module_(meta, base.contacts, poses, keyframes);
ex.props = [base.seat, plate, EQ.cableTower(ANCHOR, { offset: [6, -40] }), ...M.handlesFrom(ANCHOR)];
let gap = 1e9, hb = { d: 1e9 }, seatLow = 1e9, plateClr = 1e9;
const { rep, fail } = M.check(ID, ex, { lines: [{ anchor: ANCHOR, side: 'r' }, { anchor: ANCHOR, side: 'l' }], measure: 'trunkFlexion', probe: (W) => {
  gap = Math.min(gap, V.len(V.sub(EQ.gripPoint(W, 'r').p, EQ.gripPoint(W, 'l').p)));
  for (const s of ['r', 'l']) { const c = M.gripClear(W, s, ['abdomen', 'chest', 'ribcage', 'pecs_r', 'pecs_l', 'quad_r', 'quad_l']); if (c.d < hb.d) hb = c; plateClr = Math.min(plateClr, B.segBox(ANCHOR, EQ.gripPoint(W, s).p, plate)); }
  seatLow = Math.min(seatLow, B.thighOnSeat(W, base.seat));
} });
if (gap < 12) fail(`handles only ${gap.toFixed(1)} cm apart`);
if (hb.d < 0) fail(`handle into the body ${JSON.stringify(hb)}`);
if (seatLow < -1.5) fail(`thighs into the seat ${seatLow.toFixed(2)}`);
if (plateClr < 1) fail(`cable into the foot plate ${plateClr.toFixed(2)}`);

const Wr = L.fk(poses.start, base.contacts), Wf = L.fk(poses.end, base.contacts), set = H.setKin(ex), d = M.d;
const wd = (W) => Math.round(V.len(V.sub(EQ.gripPoint(W, 'r').p, EQ.gripPoint(W, 'l').p)));
set('Trunk lean', 'setup', `${d(Math.abs(B.trunkDeg(Wr)))} from upright`); set('Trunk lean', 'peak', 'Still upright');
set('Elbow flexion', 'setup', `${d(C.elbowAng(Wr))} (arms long)`); set('Elbow flexion', 'peak', `${d(C.elbowAng(Wf))}`);
set('Shoulder abduction', 'setup', `Arms long toward the pulley, ${d(B.armTrunk(Wr))} from the trunk`); set('Shoulder abduction', 'peak', `Elbows flared ${d(B.armTrunk(Wf))} from the trunk, ${Math.round(Wf.elbow_r.p[2] - Wf.shoulder_r.p[2])} cm out from the shoulders`);
set('Shoulder blades', 'setup', 'Protracted (reaching forward)'); set('Shoulder blades', 'peak', 'Retracted (drawn together)');
set('Grip', 'setup', `Overhand, hands ${wd(Wr)} cm apart at the reach`); set('Grip', 'peak', `Overhand, hands ${wd(Wf)} cm apart in front of the lower chest`);
set('Tempo', 'setup', 'Stretch 0.5 s at full reach'); set('Tempo', 'peak', '1.2 s pull, 0.4 s squeeze, 2 s return');
console.log(`${meta.exercise.name}: wrote ${L.write(ex)}\n  keys ${JSON.stringify(err)}\n  ${JSON.stringify(rep)}\n  gap ${gap.toFixed(1)} hb ${JSON.stringify(hb)} seat ${seatLow.toFixed(2)} plate ${plateClr.toFixed(2)}`);
