// Cable Incline Single Arm Lat Pulldown: seated on a box in
// front of a high pulley, feet flat on the floor (planted leg contacts), the trunk inclined back about 25 degrees from the
// hips with a flat back and held there. The right hand holds a D-handle (cable attachment 'handle', palm facing in) on the
// cable from a pulley high in front; the left hand rests on the left thigh. From the arm long, reaching up and forward
// toward the pulley with the shoulder blade lifted, the elbow drives down and back to the side of the ribs, the handle
// finishing beside the chest, the shoulder blade drawing down; then the arm reaches back up under control. The incline
// lines the pull up with the trunk so the lat works through a long arc. authoredSide 'right' (the player mirrors it).
// Family b7-04.js.
const L = require('./lib');
const { V, r1, clone } = L;
const H = require('./families/hips');
const EQ = require('./families/equip');
const C = require('./families/eq-cable');
const B = require('./families/b5-cablepull');
const X = require('./families/b6-08');
const M = require('./families/b7-04');

const ID = 'cable-incline-single-arm-lat-pulldown';
const meta = M.meta(M.LAT_BASE({
  id: ID, name: 'Cable Incline Single Arm Lat Pulldown', aliases: ['Leaning-back one-arm pulldown', 'Single-arm reclined lat pulldown', 'Incline one-arm cable pulldown'],
  ref: M.gv(19364, 'cable-incline-single-arm-lat-pulldown-male', 'Cable Incline Single Arm Lat Pulldown'),
  laterality: 'Unilateral', side: 'right', difficulty: 'Intermediate',
  equipment: ['Cable machine (high pulley)', 'D-handle', 'Box or bench seat'],
  muscles: { target: ['lats_r'], synergist: ['biceps_r', 'rhomboids_midtrap_r', 'post_deltoid_r', 'forearm_flexors_r'], stabilizer: ['core', 'obliques*', 'spinal_extensors*', 'upper_traps_r'], lengthened: ['lats_r'] },
  notes: { lats_r: 'Prime mover: pulls the upper arm down and back to the side.', biceps_r: 'Bends the elbow.', rhomboids_midtrap_r: 'Draw the shoulder blade down and back.', post_deltoid_r: 'Helps pull the arm back.', forearm_flexors_r: 'Grip the handle.', core: 'Holds the inclined trunk still.', obliques: 'Stop the trunk twisting toward the working arm.', spinal_extensors: 'Keep the back flat in the incline.', upper_traps_r: 'Steady the shoulder; should not shrug.' },
  phases: M.PULL([
    'Sit facing the high pulley, feet flat, and lean back about 25 degrees from the hips with a flat back; hold the D-handle in the right hand, arm long toward the pulley, left hand on the thigh.',
    'Breathe out; draw the shoulder blade down, then drive the elbow down and back to the side of the ribs.',
    'Handle beside the chest, elbow tucked, chest up; hold the lean.',
    'Breathe in and let the arm reach back up toward the pulley under control.',
    'Let the shoulder blade lift for a full stretch, then pull again.',
  ], { labels: ['Arm long toward the pulley', 'Pull down', 'Handle at the chest', 'Reach back up', 'Stretch'] }),
  mistakes: [['Rocking the trunk with each rep', 'Set the lean once and hold it.'], ['Twisting toward the working arm', 'Keep the chest square to the pulley.'], ['Shrugging at the bottom', 'Keep the shoulder down away from the ear.'], ['Pulling the hand behind the body', 'Stop with the handle beside the chest.']],
  kin: [['Trunk lean', 'Held back about 20-30 degrees (clinical opinion; lat pulldown variations, Lehman 2004)', ['lehman2004']], ['Elbow flexion', 'From nearly straight to about 110-130 degrees (clinical opinion)'],
    ['Shoulder elevation', 'From overhead to the upper arm beside the trunk (clinical opinion)'], ['Grip', 'Neutral D-handle, palm facing in (clinical opinion; Lusk 2010)', ['lusk2010']], ['Tempo', 'Controlled, about 1 s down and 2 s up (clinical opinion)']],
  guides: [{ id: 'handPath', kind: 'path', joint: 'wrist_r', from: 0.5, to: 1.8, label: 'Handle to the side of the chest' }, { id: 'elbowAngle', kind: 'jointAngle', joint: 'elbow_r', normBand: [100, 135], label: 'Elbow well bent at the bottom' }],
}));

const ENV = (k, v) => +(process.env[k] ?? v);
const LEAN = -ENV('LEAN', 25), TOPFLEX = 12;
const base = B.seatedBox({ feet: 'floor', stance: 16, seatH: 46 });
const lean0 = B.leanTo(base, LEAN, { spine: { spine_t6: { flex: 0 } } });
// left hand on the left thigh: solve the right hand onto the right thigh (symmetric pose), copy to the left
const Wl = L.fk(lean0, base.contacts), thighPt = V.add(V.lerp(Wl.hip_r.p, Wl.knee_r.p, 0.62), [0, 10, 0]);
const rest = C.armR(lean0, base.contacts, { grip: thighPt, palm: [0, -1, 0], guess: { plane: 60, elev: 30, axial: 0, pron: 170, flex: 40 } });
const restErr = rest.__err; delete rest.__err;
const trunkAt = (f, k) => {
  const p = M.leftFrom(clone(lean0), rest);
  p.ch.sc_r = { protract: r1(6 - 14 * k), elevate: r1(18 - 24 * k) }; p.ch.sc_l = { protract: 0, elevate: 0 };
  p.ch.neck_c7 = { rot: 0, flex: 14 }; p.ch.head_c1 = { rot: 0, flex: 2 };
  return p;
};
const W0 = L.fk(trunkAt(0, 0), base.contacts), W1 = L.fk(trunkAt(1, 1), base.contacts), S0 = W0.shoulder_r.p, S1 = W1.shoulder_r.p;
const ANCHOR = [r1(S0[0] + ENV('AX', 75)), 232, r1(S0[2] + 4)];
const R0 = L.reach(TOPFLEX) + 7;
const G0 = V.add(S0, V.scale(V.norm(V.sub(ANCHOR, S0)), R0));
// finish: beside the chest, a little in front of the shoulder line
// trunk frame (leaning back): up along the trunk, forward square to it
const UP = V.norm(V.sub(W1.neck_c7.p, W1.pelvis.p)), FW = V.norm([UP[1], -UP[0], 0]);
const G1 = V.add(V.add(S1, V.scale(UP, -ENV('GD', 14))), V.add(V.scale(FW, ENV('GF', 17)), [0, 0, 6]));
const D0 = V.norm(V.sub(G0, S0)), D1 = V.norm(V.add(V.add(V.scale(UP, -1), V.scale(FW, ENV('DF', -0.25))), [0, 0, 0.3]));
const gripAt = (f, k) => B.lerpV(G0, G1, k);
const elbowAt = (f, k, W) => V.add(W.shoulder_r.p, V.scale(V.norm(B.lerpV(D0, D1, k)), L.UA));
const { poses, err, names } = X.pullKeys2({ reverse: true, wAxial: 0.01, mirror: false,
  contacts: base.contacts, trunkAt, guess: { plane: 40, elev: 40, axial: 40, pron: 90, flex: 120 },
  gripAt, elbowAt, wElbowAt: () => 0.3, palmAt: () => [0, 0, -1], wPalm: 2, N: 12,
});
const keyframes = B.pullFrames(meta, names, { go: 'pull', hold: 'squeeze', back: 'return', rest: 'reset' });

const ex = H.module_(meta, base.contacts, poses, keyframes);
ex.props = [base.seat, EQ.cableTower(ANCHOR, { offset: [25, 0], height: 245 }), M.handle(ANCHOR)];
let hb = { d: 1e9 }, seatLow = 1e9;
const { rep, fail } = M.check(ID, ex, { lines: [{ anchor: ANCHOR, side: 'r' }], measure: 'trunkFlexion', probe: (W) => {
  const c = M.gripClear(W, 'r', ['head', 'jaw', 'chest', 'ribcage', 'pecs_r']); if (c.d < hb.d) hb = c;
  seatLow = Math.min(seatLow, B.thighOnSeat(W, base.seat));
} });
if (hb.d < 0) fail(`handle into the body ${JSON.stringify(hb)}`);
if (seatLow < -1.5) fail(`thighs into the seat ${seatLow.toFixed(2)}`);
if (restErr.grip > 1.5) fail(`left hand ${restErr.grip} cm off the thigh`);

const Wt = L.fk(poses.start, base.contacts), Wb = L.fk(poses.end, base.contacts), set = H.setKin(ex), d = M.d;
set('Trunk lean', 'setup', `${d(-B.trunkDeg(Wt))} back from upright`); set('Trunk lean', 'peak', 'Unchanged');
set('Elbow flexion', 'setup', `${d(C.elbowAng(Wt))} (arm long)`); set('Elbow flexion', 'peak', `${d(C.elbowAng(Wb))}`);
set('Shoulder elevation', 'setup', `${d(B.armTrunk(Wt))} from the trunk, reaching toward the pulley`); set('Shoulder elevation', 'peak', `${d(B.armTrunk(Wb))} (elbow beside the ribs)`);
set('Grip', 'setup', 'Neutral D-handle, palm facing in'); set('Grip', 'peak', 'Unchanged');
set('Tempo', 'setup', 'Stretch 0.5 s at the top'); set('Tempo', 'peak', '1.3 s down, 0.4 s hold, 2 s up');
console.log(`${meta.exercise.name}: wrote ${L.write(ex)}\n  keys ${JSON.stringify(err)} rest ${JSON.stringify(restErr)}\n  ${JSON.stringify(rep)}\n  hb ${JSON.stringify(hb)} seat ${seatLow.toFixed(2)}`);
