// Cable Kneeling Rear Delt Row (with rope): tall
// kneeling on a mat facing a cable column (both knees down under the hips, toes tucked; planted leg contacts), trunk tall.
// A rope runs from a pulley set at about shoulder height; the hands hold the rope ends with a neutral grip, thumbs up,
// about 40 cm apart (kept constant: the hands stay on the rope ends). From the arms long toward the pulley (shoulder
// blades forward) the elbows pull straight back and wide, out at about shoulder height, until the rope reaches the upper
// chest / neck and the shoulder blades are drawn together; then the arms reach forward again. Unlike the face pull the
// hands finish in front of the neck (no turn-out to the ears). Bilateral (right arm solved, left mirrored). Path machinery
// copied from author-cable-half-kneeling-face-pull.js (b6-08 pullKeys2, kneelLean) on the b5-cablepush tallKneel base.
const L = require('./lib');
const { V, r1, clone } = L;
const H = require('./families/hips');
const EQ = require('./families/equip');
const C = require('./families/eq-cable');
const B = require('./families/b5-cablepull');
const K = require('./families/b4-shoulders3');
const X = require('./families/b6-08');
const P = require('./families/b5-cablepush');
const M = require('./families/b7-05');
const ID = 'cable-kneeling-rear-delt-row-with-rope';
const meta = M.meta({
  id: ID, name: 'Cable Kneeling Rear Delt Row (with rope)', url: '',
  aliases: ['Kneeling rope rear delt row', 'Tall-kneeling cable high row to the neck', 'Kneeling wide-elbow rope row'], bodyPart: 'Shoulders (posterior deltoid)', secondary: ['Upper back (rhomboids, middle trapezius)', 'Biceps'], equipment: ['Cable machine (pulley at shoulder height)', 'Rope attachment', 'Mat'],
  mechanics: 'Compound (horizontal abduction, elbow flexion)', plane: 'Transverse', side: 'bilateral', cam: 'threeQuarter',
  muscles: { target: ['post_deltoid_r', 'post_deltoid_l'], synergist: ['rhomboids_midtrap_r', 'rhomboids_midtrap_l', 'infraspinatus_r', 'infraspinatus_l', 'biceps_r', 'biceps_l', 'lat_deltoid_r', 'lat_deltoid_l'], stabilizer: ['core', 'glute_max_r', 'glute_max_l', 'forearm_flexors_r', 'forearm_flexors_l'], lengthened: [] },
  notes: { post_deltoid_r: 'Horizontal abduction with the elbows wide (Schoenfeld 2013).', post_deltoid_l: 'Horizontal abduction with the elbows wide (Schoenfeld 2013).', rhomboids_midtrap_r: 'Draw the shoulder blades together at the end (clinical opinion; Fenwick 2009 for rowing patterns).', rhomboids_midtrap_l: 'Draw the shoulder blades together at the end (clinical opinion).', infraspinatus_r: 'Steadies the humeral head (clinical opinion).', infraspinatus_l: 'Steadies the humeral head (clinical opinion).', biceps_r: 'Bend the elbows (clinical opinion).', biceps_l: 'Bend the elbows (clinical opinion).', lat_deltoid_r: 'Holds the elbows at shoulder height (clinical opinion).', lat_deltoid_l: 'Holds the elbows at shoulder height (clinical opinion).', core: 'Keeps the kneeling trunk tall (clinical opinion).', glute_max_r: 'Keep the hips extended in tall kneeling (clinical opinion).', glute_max_l: 'Keep the hips extended in tall kneeling (clinical opinion).', forearm_flexors_r: 'Grip the rope (clinical opinion).', forearm_flexors_l: 'Grip the rope (clinical opinion).' },
  breathing: { pattern: 'Exhale as the rope comes to the neck, inhale as the arms reach forward.', cadence: 'About 1.2 s pull, 0.4 s hold, 2 s return' },
  rx: { reps: '12-15', tempo: '1-0.5-2-0', progression: 'Add a plate on the stack once 15 crisp reps are easy' },
  phases: M.phases5(['setup', 'pull', 'squeeze', 'return', 'reset'], ['Arms long to the pulley', 'Row wide to the neck', 'Squeeze', 'Reach forward', 'Reset'],
    ['Kneel tall facing the cable, rope ends in your hands, thumbs up, arms long toward the pulley at shoulder height.', 'Breathe out and pull the elbows straight back and wide, at shoulder height, bringing the rope to the upper chest.', 'Squeeze the shoulder blades together; elbows stay up and out.', 'Breathe in and reach the arms forward again slowly.', 'Let the shoulder blades spread; repeat.'], [0.5, 1.7, 2.1, 4.1, 4.6]),
  mistakes: [['Elbows dropping to the ribs', 'Keep the elbows out at shoulder height; it is a rear-delt row, not a low row.'], ['Leaning back to pull', 'Stay tall on the knees; brace the glutes and abs.'], ['Shrugging', 'Keep the shoulders down.'], ['Letting the cable pull the arms forward fast', 'Return in about 2 s.']],
  kin: [['Elbow height', 'Upper arms about level with the shoulders (clinical opinion)', []], ['Horizontal abduction', 'From the arms in front to the elbows in line with or just behind the shoulders (clinical opinion; Schoenfeld 2013)', ['schoenfeld2013']], ['External rotation', 'Little: the hands finish in front of the neck (clinical opinion)', []], ['Elbow flexion', 'From near straight to about 90-110 degrees (clinical opinion)', []], ['Trunk', 'Tall kneeling (clinical opinion)', []], ['Tempo', 'Controlled, slower return (clinical opinion)', []]],
  safety: { cautions: ['Kneel on a mat or pad.', 'Use a light load; keep the elbows at or below shoulder height if the shoulder pinches.'], modify: ['Knee discomfort: do it seated or standing.'], regressions: ['Band rear delt row.'], progressions: ['Heavier stack.', 'Pause in the squeeze.'] },
  act: { post_deltoid_r: [0.1, 0.72], post_deltoid_l: [0.1, 0.72], rhomboids_midtrap_r: [0.1, 0.62], rhomboids_midtrap_l: [0.1, 0.62], infraspinatus_r: [0.08, 0.35], infraspinatus_l: [0.08, 0.35], biceps_r: [0.05, 0.35], biceps_l: [0.05, 0.35], lat_deltoid_r: [0.08, 0.32], lat_deltoid_l: [0.08, 0.32], core: [0.12, 0.25], glute_max_r: [0.12, 0.2], glute_max_l: [0.12, 0.2], forearm_flexors_r: [0.15, 0.28], forearm_flexors_l: [0.15, 0.28] },
  guides: [{ id: 'elbowPath', kind: 'path', joint: 'elbow_r', from: 0.5, to: 1.7, label: 'Elbows pull back and wide' }],
  checks: { plantedContacts: ['leg_r', 'leg_l'], stillJoints: [] },
});

const ENV = (k, v) => +(process.env[k] ?? v);
const HALF = ENV('HALF', 20), REACH = L.reach(12) + 6;
const kn = P.tallKneel({ width: 11, toePitch: 80 }), contacts = kn.contacts;
const trunkAt = (f, k) => {
  const p = X.kneelLean(kn, 1 - 3 * k);
  p.ch.sc_r = { protract: r1(10 - 24 * k), elevate: r1(2 + 3 * k) }; p.ch.sc_l = clone(p.ch.sc_r);
  p.ch.neck_c7 = { rot: 0, flex: 0 }; p.ch.head_c1 = { rot: 0, flex: -2 };
  return p;
};
const W0 = L.fk(trunkAt(0, 0), contacts), W1 = L.fk(trunkAt(1, 1), contacts), S0 = W0.shoulder_r.p, S1 = W1.shoulder_r.p;
const ANCHOR = [r1(S0[0] + ENV('AX', 115)), r1(S0[1] + ENV('AY', -4)), 0];
const toA = V.norm([ANCHOR[0] - S0[0], ANCHOR[1] - S0[1], 0]);
const G0 = V.add([S0[0], S0[1], HALF], V.scale(toA, Math.sqrt(REACH * REACH - (S0[2] - HALF) ** 2)));
const G1 = [r1(S1[0] + ENV('GX', 19)), r1(S1[1] + ENV('GY', -2)), HALF];
const D0 = V.norm(V.sub(G0, S0)), D1 = B.armDir(ENV('PL', -8), ENV('EL', 86));
// the hands travel back high: the path bows up a little so the elbows lead
const gripAt = (f, k) => { const g = B.lerpV(G0, G1, k); g[1] += ENV('BOW', 3) * Math.sin(Math.PI * k); g[2] = HALF; return g; };
const palmAt = (f, k) => V.norm(B.lerpV([0, -0.3, -1], [0.15, -0.3, -1], k));
const { poses, err, names } = X.pullKeys2({
  contacts, trunkAt, reverse: false, wAxial: 0.01, guess: { plane: 85, elev: 95, axial: -20, pron: 120, flex: 12 },
  gripAt, elbowAt: (f, k, W) => V.add(W.shoulder_r.p, V.scale(V.norm(B.lerpV(D0, D1, k)), L.UA)), wElbowAt: (k) => ENV('W0', 0.2) + ENV('W1', 0.5) * k,
  palmAt, wPalm: ENV('WP', 1.5),
});
const keyframes = B.pullFrames(meta, names, { go: 'pull', hold: 'squeeze', back: 'return', rest: 'reset' });

const ex = H.module_(meta, contacts, poses, keyframes);
ex.props = [{ id: 'mat', kind: 'mat', center: [0, 0, 0], size: [90, 0.6, 60] }, EQ.cableTower(ANCHOR, { offset: [8, 0] }), X.ropeProp(ANCHOR)];

// loop checks: knee / feet, floor, jumps, constant grip width, the cable (pulley to knot) and rope strands clear of the
// face and body, the hands clear of the head, the down knee on the floor
const ck = X.twoHandChecks(ID, ex, { anchor: ANCHOR, rope: true, bodyIds: ['head', 'jaw', 'ear_r', 'ear_l', 'neck', 'chest'].filter((id) => { try { EQ.pointShape(L.fk(poses.start, contacts), [0, 0, 0], id); return true; } catch (e) { return false; } }) });
const rep = ck.rep;
const kl = Math.max(K.kneeLow(L.fk(poses.start, contacts), 'r'), K.kneeLow(L.fk(poses.start, contacts), 'l'));
if (kl < -0.5 || kl > 1.5) { console.error(`FAIL ${ID}: knee ${kl.toFixed(2)} cm off the floor`); process.exitCode = 1; }

const Wb = L.fk(poses.start, contacts), Wt = L.fk(poses.end, contacts), set = H.setKin(ex), d = X.d;
const elevOf = (W) => V.angle(V.sub(W.elbow_r.p, W.shoulder_r.p), V.sub(W.pelvis.p, W.neck_c7.p));
const hAbd = (W) => { const u = V.sub(W.elbow_r.p, W.shoulder_r.p); return Math.atan2(u[0], u[2]) / L.R.DEG; };
const foreUp = (W) => V.angle(V.sub(W.wrist_r.p, W.elbow_r.p), [0, 1, 0]);
set('Elbow height', 'setup', `Arms reaching to the pulley, ${d(elevOf(Wb))} of elevation`); set('Elbow height', 'peak', `${d(elevOf(Wt))} of elevation, elbow ${Math.round(Wt.elbow_r.p[1] - Wt.shoulder_r.p[1])} cm vs the shoulder joint`);
set('Horizontal abduction', 'setup', `Upper arm ${d(hAbd(Wb))} in front of the frontal plane`); set('Horizontal abduction', 'peak', `Upper arm ${d(Math.abs(hAbd(Wt)))} ${hAbd(Wt) < 0 ? 'behind' : 'in front of'} the frontal plane`);
set('External rotation', 'setup', `Forearm in line with the rope (${d(foreUp(Wb))} from vertical)`); set('External rotation', 'peak', `Forearm ${d(foreUp(Wt))} from vertical, hands in front of the neck (${Math.round(EQ.gripPoint(Wt, 'r').p[1] - Wt.shoulder_r.p[1])} cm vs the shoulder joint)`);
set('Elbow flexion', 'setup', d(C.elbowAng(Wb))); set('Elbow flexion', 'peak', d(C.elbowAng(Wt)));
set('Trunk', 'setup', `Tall kneeling, both knees down; trunk ${d(Math.abs(B.trunkDeg(Wb)))} from vertical`); set('Trunk', 'peak', `Unchanged (${d(Math.abs(B.trunkDeg(Wt)))}); hands ${Math.round(EQ.barAt(Wb).width)} cm apart on the rope ends (${rep.gripWidth.join('-')} cm)`);
set('Tempo', 'setup', 'Pause 0.5 s with the arms long'); set('Tempo', 'peak', '1.2 s pull, 0.4 s hold, 2 s return');
console.log(`${ID}: wrote ${L.write(ex)}\n  keys ${JSON.stringify(err)}\n  anchor ${ANCHOR} G0 ${G0.map(r1)} G1 ${G1} knee ${kl.toFixed(2)}\n  ${JSON.stringify(rep)}\n  ${JSON.stringify({ strand: ck.strand, hand: ck.hand, peak: ck.peak })}`);
