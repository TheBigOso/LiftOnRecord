// Cable Standing Y raises (with rope attachment):
// standing tall facing a low pulley, feet hip width (planted leg contacts), knees soft. The hands hold the two rope ends
// (thumbs up, palms facing in) with the rope pulled apart as far as it goes, about 56 cm between the hands, kept constant
// (the hands stay on the rope ends). From the hands in front of the thighs the straight arms (soft, fixed elbows) rise
// forward and up past shoulder height to overhead, finishing in a narrow Y a little in front of the head with the shoulder
// blades rotating up, then lower under control. Bilateral (right arm solved on a path in the plane z = half the grip width,
// left mirrored). Built with build/families/b5-cablepull.js pullKeys on the b3-shoulders standing base; rope checks from
// b6-08 twoHandChecks.
const L = require('./lib');
const { V, r1, clone } = L;
const H = require('./families/hips');
const F = require('./families/b3-shoulders');
const EQ = require('./families/equip');
const C = require('./families/eq-cable');
const B = require('./families/b5-cablepull');
const X = require('./families/b6-08');
const M = require('./families/b7-05');

const ID = 'cable-standing-y-raises-with-rope-attachment';
const meta = M.meta({
  id: ID, name: 'Cable Standing Y raises (with rope attachment)', url: '',
  aliases: ['Standing rope Y raise', 'Low-pulley rope Y raise', 'Cable rope overhead Y raise'], bodyPart: 'Shoulders (deltoids, lower trapezius)', secondary: ['Upper back (trapezius)', 'Serratus anterior', 'Core'], equipment: ['Cable machine (low pulley)', 'Rope attachment'],
  mechanics: 'Isolation (shoulder flexion and elevation)', plane: 'Sagittal', side: 'bilateral', cam: 'side',
  muscles: { target: ['ant_deltoid_r', 'ant_deltoid_l', 'lat_deltoid_r', 'lat_deltoid_l'], synergist: ['upper_traps_r', 'upper_traps_l', 'serratus_r', 'serratus_l', 'rhomboids_midtrap_r', 'rhomboids_midtrap_l'], stabilizer: ['infraspinatus_r', 'infraspinatus_l', 'core', 'spinal_extensors_r', 'spinal_extensors_l', 'forearm_flexors_r', 'forearm_flexors_l'], lengthened: [] },
  notes: { ant_deltoid_r: 'Raises the arm forward and up (Campos 2020 for raise activation).', ant_deltoid_l: 'Raises the arm forward and up (Campos 2020).', lat_deltoid_r: 'Joins in as the arm passes shoulder height in a slight Y (Campos 2020).', lat_deltoid_l: 'Joins in as the arm passes shoulder height (Campos 2020).', upper_traps_r: 'Upward rotation of the shoulder blade overhead (clinical opinion).', upper_traps_l: 'Upward rotation of the shoulder blade overhead (clinical opinion).', serratus_r: 'Upward rotation and holds the shoulder blade to the ribs overhead (clinical opinion).', serratus_l: 'Upward rotation and holds the shoulder blade to the ribs overhead (clinical opinion).', rhomboids_midtrap_r: 'The lower and middle trapezius set the shoulder blade for the overhead Y (Ekstrom 2003).', rhomboids_midtrap_l: 'The lower and middle trapezius set the shoulder blade for the overhead Y (Ekstrom 2003).', infraspinatus_r: 'Keeps the ball of the shoulder centred (clinical opinion).', infraspinatus_l: 'Keeps the ball of the shoulder centred (clinical opinion).', core: 'Stops the ribs flaring and the back arching overhead (clinical opinion).', spinal_extensors_r: 'Hold the trunk tall (clinical opinion).', spinal_extensors_l: 'Hold the trunk tall (clinical opinion).', forearm_flexors_r: 'Grip the rope (clinical opinion).', forearm_flexors_l: 'Grip the rope (clinical opinion).' },
  breathing: { pattern: 'Exhale as the arms rise, inhale as they lower.', cadence: 'About 2 s up, 0.5 s hold, 2 s down' },
  rx: { reps: '10-15', tempo: '2-0.5-2-0.5', progression: 'Add reps, then a plate; longer hold at the top' },
  phases: M.phases5(['setup', 'raise', 'top', 'lower', 'reset'], ['Hands at the thighs', 'Raise into a Y', 'Hold overhead', 'Lower with control', 'Pause, cable taut'],
    ['Stand tall facing the low pulley, rope ends in both hands, thumbs up, rope pulled apart, hands in front of the thighs.', 'Breathe out and raise the straight arms forward and up overhead, elbows soft.', 'Hold briefly in a narrow Y with the ribs down and the shoulders away from the ears.', 'Breathe in and lower slowly along the same path.', 'Brief pause with tension on the cable, then repeat.'], [0.5, 2.5, 3.0, 5.0, 5.5]),
  mistakes: [['Arching the lower back to get the arms overhead', 'Brace the trunk and stop where the shoulders allow.'], ['Shrugging the shoulders to the ears', 'Reach long with the shoulder blades sliding around and down.'], ['Bending the elbows to cheat', 'Keep the same soft elbow from bottom to top.'], ['Letting the cable snap the arms down', 'Lower in about 2 s.']],
  kin: [['Shoulder elevation', 'From the hands at the thighs to about 150-165 degrees overhead (clinical opinion; Ekstrom 2003)', ['ekstrom2003', 'campos2020']], ['Grip', 'Rope ends, thumbs up, hands a constant width (clinical opinion)', []], ['Elbow flexion', 'Soft, about 10-15 degrees, held (clinical opinion)', []], ['Trunk', 'Tall, ribs down (clinical opinion)', []], ['Cable', 'Low pulley in front (standard setup)', []], ['Tempo', 'About 2 s each way (clinical opinion)', []]],
  safety: { cautions: ['Pinching at the top of the shoulder overhead: stop lower.'], modify: ['Raise only to about shoulder height (a rope front raise).'], regressions: ['Lighter stack.', 'Band Y-raise.'], progressions: ['Slower lowering (3 s).', 'Longer hold at the top.'] },
  act: { ant_deltoid_r: [0.1, 0.72], ant_deltoid_l: [0.1, 0.72], lat_deltoid_r: [0.08, 0.55], lat_deltoid_l: [0.08, 0.55], upper_traps_r: [0.08, 0.5], upper_traps_l: [0.08, 0.5], serratus_r: [0.08, 0.55], serratus_l: [0.08, 0.55], rhomboids_midtrap_r: [0.06, 0.4], rhomboids_midtrap_l: [0.06, 0.4], infraspinatus_r: [0.06, 0.3], infraspinatus_l: [0.06, 0.3], core: [0.1, 0.25], spinal_extensors_r: [0.1, 0.2], spinal_extensors_l: [0.1, 0.2], forearm_flexors_r: [0.15, 0.25], forearm_flexors_l: [0.15, 0.25] },
  guides: [{ id: 'handPath', kind: 'path', joint: 'wrist_r', from: 0.5, to: 2.5, label: 'Arms rise into a Y' }],
  checks: { stillJoints: ['pelvis'], plantedContacts: ['leg_r', 'leg_l'], measure: { name: 'kneeFlexion', min: 2, max: 14 } },
});

const ENV = (k, v) => +(process.env[k] ?? v);
const HALF = ENV('HALF', 28), FLEX = 12, REACH = L.reach(FLEX) + 7;
const base = F.standing({ stance: 12, knee: 6 });
const trunkAt = (f, k) => { const p = clone(base.pose); p.ch.sc_r = { protract: r1(2 + 4 * k), elevate: r1(14 * k) }; p.ch.sc_l = clone(p.ch.sc_r); p.ch.neck_c7 = { rot: 0, flex: 0 }; p.ch.head_c1 = { rot: 0, flex: r1(2 - 6 * k) }; return p; };
// grip path: on the sphere of radius REACH about the shoulder, in the plane z = HALF, from below-forward (elevation E0
// from hanging) to overhead (E1), in the sagittal direction
const E0 = ENV('E0', 14), E1 = ENV('E1', 158);
const gripAt = (f, k, W) => {
  const S = W.shoulder_r.p, dz = HALF - S[2], rr = Math.sqrt(REACH * REACH - dz * dz), a = (E0 + (E1 - E0) * k) * L.R.DEG;
  return [S[0] + rr * Math.sin(a), S[1] - rr * Math.cos(a), HALF];
};
const palmAt = () => [0, 0, -1];
const { poses, err, names } = B.pullKeys({ N: 12, contacts: base.contacts, trunkAt, gripAt, palmAt, flexAt: () => FLEX, wPalm: 1.5, guess: { plane: 80, elev: 20, axial: -10, pron: 90, flex: FLEX } });
const keyframes = B.pullFrames(meta, names, { go: 'raise', hold: 'top', back: 'lower', rest: 'reset' });
const ex = H.module_(meta, base.contacts, poses, keyframes);
const W0 = L.fk(poses.start, base.contacts), We = L.fk(poses.end, base.contacts);
const g0 = EQ.barAt(W0).c;
const ANCHOR = [r1(g0[0] + ENV('AX', 70)), 14, 0];
ex.props = [EQ.cableTower(ANCHOR), X.ropeProp(ANCHOR)];
const ck = X.twoHandChecks(ID, ex, { anchor: ANCHOR, rope: true, bodyIds: ['head', 'jaw', 'nose', 'thigh_r', 'thigh_l', 'quad_r', 'quad_l'].filter((id) => { try { EQ.pointShape(W0, [0, 0, 0], id); return true; } catch (e) { return false; } }) });
const rep = ck.rep;
const maxE = Math.max(...Object.values(err).map((e) => e.grip || 0)); if (maxE > 1.5) M.fail(ID, `grip off target ${maxE}`);
const set = H.setKin(ex), d = M.deg, el = (W) => V.angle(V.sub(W.elbow_r.p, W.shoulder_r.p), V.sub(W.pelvis.p, W.neck_c7.p));
set('Shoulder elevation', 'setup', `${d(el(W0))} from the trunk line (hands at the thighs)`); set('Shoulder elevation', 'peak', `${d(el(We))} (arms overhead in a narrow Y)`);
set('Grip', 'setup', `Rope ends, thumbs up, ${Math.round(EQ.barAt(W0).width)} cm apart`); set('Grip', 'peak', `Unchanged (${rep.gripWidth.join('-')} cm)`);
set('Elbow flexion', 'setup', d(C.elbowAng(W0))); set('Elbow flexion', 'peak', d(C.elbowAng(We)));
set('Trunk', 'setup', `Upright, knees ${d(H.kneeOf(W0, 'r'))}`); set('Trunk', 'peak', 'Unchanged');
set('Cable', 'setup', `Low pulley ${Math.round(ANCHOR[0] - g0[0])} cm in front of the hands, ${ANCHOR[1]} cm high`); set('Cable', 'peak', `Clear of the body by at least ${rep.line ? rep.line.d : '?'} cm`);
set('Tempo', 'setup', 'Pause 0.5 s at the thighs'); set('Tempo', 'peak', '2 s up, 0.5 s hold, 2 s down');
console.log(`${ID}: wrote ${L.write(ex)}\n  err ${maxE} ${JSON.stringify(rep)}\n  ${JSON.stringify({ strand: ck.strand, hand: ck.hand })}`);
