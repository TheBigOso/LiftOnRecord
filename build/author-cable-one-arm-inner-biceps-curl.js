// Cable One Arm Inner Biceps Curl: standing tall
// facing a low pulley set forward and out to the right, feet about hip width (planted leg contacts), left hand on the
// hip. The right arm hangs straight a little out from the side, turned out with the palm facing forward and out, holding a
// D-handle; the cable runs forward, out and down to the pulley in the curl plane. The forearm curls up and out toward the
// outside of the shoulder while the elbow stays where it hangs (pure elbow hinge with the humerus turned out); short
// squeeze, slow lower. One-arm cable version of author-dumbbell-standing-inner-biceps-curl.js (b4-curls2 handleArm /
// hingeCurl on the b3-curls standing base). Authored right (the player mirrors it).
const L = require('./lib');
const { V, R, r1, clone } = L;
const C = require('./families/b3-curls');
const K = require('./families/b4-curls2');
const EQ = require('./families/equip');
const B5 = require('./families/b5-cablepull');
const M = require('./families/b7-05');
const ID = 'cable-one-arm-inner-biceps-curl';
const meta = M.meta({
  id: ID, name: 'Cable One Arm Inner Biceps Curl', url: '',
  aliases: ['Single-arm cable curl, arm turned out', 'One-arm outward cable curl', 'Cable one-arm wide curl'], bodyPart: 'Upper arms (biceps)', secondary: ['Forearm flexors'], equipment: ['Cable machine (low pulley)', 'D-handle'],
  mechanics: 'Isolation (elbow flexion)', plane: 'Sagittal', side: 'right', cam: 'front',
  muscles: { target: ['biceps_r'], synergist: ['forearm_flexors_r'], stabilizer: ['ant_deltoid_r', 'lat_deltoid_r', 'core', 'obliques_l'], lengthened: ['biceps_r'] },
  notes: { biceps_r: 'Prime mover of elbow flexion with the forearm fully supinated; the turned-out arm is often cued for the short (inner) head (clinical opinion; Oliveira 2009 for shoulder position in curls).', forearm_flexors_r: 'Help flex the elbow and grip the handle (clinical opinion).', ant_deltoid_r: 'Holds the upper arm still (clinical opinion).', lat_deltoid_r: 'Holds the arm a little out from the side (clinical opinion).', core: 'Keeps the trunk still (clinical opinion).', obliques_l: 'Resist the side pull of the cable (clinical opinion).' },
  breathing: { pattern: 'Exhale as the handle curls up, inhale as it lowers.', cadence: 'About 1.2 s up, 0.3 s squeeze, 2.5 s down' },
  rx: { reps: '10-15 per side', tempo: '1.2-0.3-2.5-1', progression: 'Add a plate on the stack once 15 strict reps are easy' },
  phases: [
    { id: 'setup', label: 'Arm hanging, turned out', end: 0.8, cue: 'Face the low pulley set out to your right; handle in the right hand, arm straight a little out from the side, palm forward and out; left hand on the hip.', w: 0.2 },
    { id: 'lift', label: 'Curl up and out', end: 2.0, breath: 'exhale', cue: 'Breathe out and curl the handle up and out toward the outside of the shoulder, elbow still.', w: 1 },
    { id: 'top', label: 'Squeeze', end: 2.3, cue: 'Squeeze the biceps with the palm facing the shoulder.', w: 1 },
    { id: 'lower', label: 'Lower slowly', end: 4.8, breath: 'inhale', cue: 'Breathe in and lower the handle slowly along the same line.', w: 0.45 },
    { id: 'reset', label: 'Bottom', end: 6.0, cue: 'Pause with the arm straight and the cable taut, then curl again; switch arms after the set.', w: 0.2 },
  ],
  mistakes: [['Letting the elbow drift in or forward', 'Keep the elbow where it hangs, a little out from the side.'], ['Turning the palm in', 'Keep the palm facing forward and out.'], ['Leaning away from the cable', 'Stand tall and square.'], ['Cutting the lowering short', 'Lower to a straight arm each rep.']],
  kin: [['Elbow flexion (forearm to upper arm)', 'From nearly straight to about 125-135 degrees (clinical opinion)', []], ['Forearm rotation (wrist pron channel, 0 = palm up/forward, 90 = thumb up)', 'Supinated throughout (clinical opinion)', []], ['Upper arm from the trunk line (sagittal)', 'Held still beside the trunk (Oliveira 2009)', ['oliveira2009']], ['Tempo', 'Controlled, slower lowering (clinical opinion)', []], ['Arm abduction (upper arm out from the trunk)', 'A little out from the side, humerus turned out (clinical opinion)', []], ['Stance', 'Standing tall (clinical opinion)', []], ['Cable', 'Low pulley forward and out, in the curl plane (clinical opinion)', []]],
  safety: { cautions: ['Elbow discomfort in the turned-out position: reduce the turn-out.'], modify: ['Narrow the arm angle if the shoulder feels strained.'], regressions: ['Dumbbell inner curl, one arm.'], progressions: ['Heavier stack.', 'Slower lowering.'] },
  act: { biceps_r: [0.1, 0.8], forearm_flexors_r: [0.12, 0.35], ant_deltoid_r: [0.05, 0.15], lat_deltoid_r: [0.05, 0.12], core: [0.08, 0.14], obliques_l: [0.06, 0.12] },
  guides: [{ id: 'handPath', kind: 'path', joint: 'wrist_r', from: 0.8, to: 2.0, label: 'Handle curls up and out' }],
  checks: { stillJoints: ['elbow_r'], plantedContacts: ['leg_r', 'leg_l'], measure: { name: 'trunkFlexion', min: -5, max: 10 } },
});

const ENV = (k, d) => +(process.env[k] ?? d);
const ST = C.standing({}, { stance: 11, toeOut: 8 });
const { contacts } = ST, base = B5.leftHandOnHip(ST.base);
const FS = [0, 0.2, 0.4, 0.6, 0.8, 1];
// curl plane: forward and out (OUT deg from straight ahead); thumb axis = down x fwd (palm faces along the curl)
const OUT = ENV('OUT', 40) * R.DEG, fwd = [Math.cos(OUT), 0, Math.sin(OUT)], down = [0, -1, 0];
const axis = V.norm(V.cross(down, fwd));
const S = L.fk(base, contacts).shoulder_r.p;
// bottom: arm hanging straight down, out to the side (AB cm out from the shoulder), level with it front to back
const AB = ENV('AB', 16), BX = ENV('BX', 1);
const reachDown = Math.sqrt(ENV('REACH', 61.5) ** 2 - AB * AB - BX * BX);
const p0 = K.handleArm(base, [S[0] + BX, S[1] - reachDown, S[2] + AB], { axis, guesses: [[-45, 50, 30, 8, 0], [20, 20, -20, 8, 0]], contacts, minElev: 8 });
// pure elbow hinge: the humerus is turned out so the dumbbell finishes just outside and in front of the shoulder
const TGT = V.add(S, [ENV('TGX', 9), ENV('TGY', -4), ENV('TGZ', 14)]);
const A = { poses: K.hingeCurl(p0, { flexTop: ENV('FLEX', 128), target: TGT, axisB: axis, FS, contacts, flexB: ENV('FLEXB', 8) }) };
const poses = {}, names = [];
A.poses.forEach((q, i) => {
  if (process.env.DEBUG) console.log(FS[i], (q.__cost || 0).toFixed(3), JSON.stringify([q.ch.shoulder_r, q.ch.elbow_r, q.ch.wrist_r]));
  delete q.__cost; delete q.__H; if (i) K.unwrapTo(q, poses[names[i - 1]]); for (const j of ['shoulder', 'elbow', 'wrist', 'sc']) q.ch[`${j}_l`] = clone(base.ch[`${j}_l`]);
  poses[`c${i}`] = q; names.push(`c${i}`);
});
const top = names[names.length - 1];
poses.squeeze = clone(poses[top]); poses.squeeze.ch.elbow_r.flex = r1(poses.squeeze.ch.elbow_r.flex + 2);
const ph = (id) => C.phase(meta, id);
const keyframes = K.keys(names, FS, { t0: ph('lift').start, t1: ph('lift').end, t2: ph('top').end, t3: ph('lower').end, D: meta.timeline.duration, squeeze: 'squeeze' });
const gb = EQ.gripPoint(L.fk(poses.c0, contacts), 'r').p;
const ANCHOR = [r1(gb[0] + ENV('AD', 55) * fwd[0]), 14, r1(gb[2] + ENV('AD', 55) * fwd[2])];
const ex = K.assemble(meta, { contacts, poses, keyframes, props: [require('./families/equip').cableTower(ANCHOR, { offset: [12, 6] }), { id: 'handle', kind: 'cable', attachment: 'handle', anchor: ANCHOR, attach: { joint: 'wrist_r' } }] });
const rep = M.lineChecks(ex, [{ anchor: ANCHOR, side: 'r' }], { planted: ['leg_r', 'leg_l'] });
M.gate(ID, rep, { jump: M.jumps(ex) });
{ const lim = require('./families/eq-cable'); lim.limits(poses); }
const Wb = L.fk(poses.c0, contacts), Wt = L.fk(poses.squeeze, contacts);
C.fillCurlKin(ex, Wb, Wt, poses.c0, poses.squeeze, 'r', ['Arm hanging 0.8 s', '1.2 s up, 0.3 s squeeze, 2.5 s down, 1.2 s pause at the bottom']);
C.setKin(ex, 'Cable', 'setup', `Low pulley ${ANCHOR[1]} cm high, ${Math.round(Math.hypot(ANCHOR[0] - gb[0], ANCHOR[2] - gb[2]))} cm from the hand, ${Math.round(OUT / R.DEG)} degrees out from straight ahead`); C.setKin(ex, 'Cable', 'peak', `Clear of the body by at least ${rep.lineMin} cm`);
const abd = (W) => Math.round(Math.asin(Math.min(1, Math.abs(V.norm(V.sub(W.elbow_r.p, W.shoulder_r.p))[2]))) / R.DEG);
C.setKin(ex, 'Arm abduction', 'setup', `Upper arm ≈${abd(Wb)}° out from the sagittal plane, turned out (palm forward and out)`);
C.setKin(ex, 'Arm abduction', 'peak', `≈${abd(Wt)}° (the elbow stays out); the forearm curls ${Math.round(OUT / R.DEG)}° out from straight ahead`);
C.setKin(ex, 'Stance', 'setup', 'Standing tall, feet hip width, left hand on the hip'); C.setKin(ex, 'Stance', 'peak', 'Unchanged (trunk and legs still)');
console.log(`${ID}: wrote ${L.write(ex)}\n  ${JSON.stringify(rep)}\n  bottom ${JSON.stringify(poses.c0.ch.shoulder_r)} top ${JSON.stringify(poses.squeeze.ch.shoulder_r)} ${JSON.stringify(poses.squeeze.ch.wrist_r)}`);
