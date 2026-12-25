// Cable High Row (kneeling rope attachment): tall
// kneeling on a mat facing a cable column (both knees down under the hips, toes tucked; planted leg contacts), trunk tall.
// A rope runs from a HIGH pulley (well above head height); the hands hold the rope ends with a neutral grip, thumbs up,
// about 40 cm apart (kept constant). From the arms long, reaching up and forward toward the pulley (shoulder blades
// forward and up), the elbows pull down and back, wide and high, until the hands reach the front of the neck / upper
// chest and the shoulder blades are drawn back and down; then the arms reach back up. Differs from the kneeling rear delt
// row with rope (pulley at shoulder height, straight-back pull) by the high pulley and the down-and-back line of pull.
// Bilateral (right arm solved, left mirrored). Copied from author-cable-kneeling-rear-delt-row-with-rope.js (b6-08
// pullKeys2, kneelLean on the b5-cablepush tallKneel base).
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
const ID = 'cable-high-row-kneeling-rope-attachment';
const meta = M.meta({
  id: ID, name: 'Cable High Row (kneeling rope attachment)', url: '',
  aliases: ['Kneeling rope high row', 'Tall-kneeling high-pulley rope row', 'Kneeling cable rope pull-down row'], bodyPart: 'Back (upper back)', secondary: ['Rear deltoids', 'Latissimus dorsi', 'Biceps'], equipment: ['Cable machine (high pulley)', 'Rope attachment', 'Mat'],
  mechanics: 'Compound (shoulder extension and horizontal abduction, elbow flexion)', plane: 'Multiplanar', side: 'bilateral', cam: 'threeQuarter',
  muscles: { target: ['rhomboids_midtrap_r', 'rhomboids_midtrap_l', 'post_deltoid_r', 'post_deltoid_l'], synergist: ['lats_r', 'lats_l', 'infraspinatus_r', 'infraspinatus_l', 'biceps_r', 'biceps_l'], stabilizer: ['core', 'glute_max_r', 'glute_max_l', 'forearm_flexors_r', 'forearm_flexors_l'], lengthened: [] },
  notes: { post_deltoid_r: 'Horizontal abduction with the elbows wide (Schoenfeld 2013).', post_deltoid_l: 'Horizontal abduction with the elbows wide (Schoenfeld 2013).', rhomboids_midtrap_r: 'Draw the shoulder blades together at the end (clinical opinion; Fenwick 2009 for rowing patterns).', rhomboids_midtrap_l: 'Draw the shoulder blades together at the end (clinical opinion).', infraspinatus_r: 'Steadies the humeral head (clinical opinion).', infraspinatus_l: 'Steadies the humeral head (clinical opinion).', biceps_r: 'Bend the elbows (clinical opinion).', biceps_l: 'Bend the elbows (clinical opinion).', lats_r: 'Draw the arms down from the high reach (clinical opinion).', lats_l: 'Draw the arms down from the high reach (clinical opinion).', core: 'Keeps the kneeling trunk tall (clinical opinion).', glute_max_r: 'Keep the hips extended in tall kneeling (clinical opinion).', glute_max_l: 'Keep the hips extended in tall kneeling (clinical opinion).', forearm_flexors_r: 'Grip the rope (clinical opinion).', forearm_flexors_l: 'Grip the rope (clinical opinion).' },
  breathing: { pattern: 'Exhale as the rope comes down to the neck, inhale as the arms reach up.', cadence: 'About 1.2 s pull, 0.4 s hold, 2 s return' },
  rx: { reps: '12-15', tempo: '1-0.5-2-0', progression: 'Add a plate on the stack once 15 crisp reps are easy' },
  phases: M.phases5(['setup', 'pull', 'squeeze', 'return', 'reset'], ['Arms long, reaching up', 'Row down and back', 'Squeeze', 'Reach back up', 'Reset'],
    ['Kneel tall facing the high pulley, rope ends in your hands, thumbs up, arms long reaching up toward the pulley.', 'Breathe out and pull the elbows down and back, wide, bringing the rope to the front of the neck.', 'Squeeze the shoulder blades back and down; elbows wide, a little below shoulder height.', 'Breathe in and let the arms reach back up slowly.', 'Let the shoulder blades rise and spread; repeat.'], [0.5, 1.7, 2.1, 4.1, 4.6]),
  mistakes: [['Elbows dropping to the ribs', 'Keep the elbows wide; finish with the rope at the neck, not the belly.'], ['Leaning back to pull', 'Stay tall on the knees; brace the glutes and abs.'], ['Shrugging', 'Keep the shoulders down.'], ['Letting the cable pull the arms forward fast', 'Return in about 2 s.']],
  kin: [['Elbow height', 'From the arms reaching up toward the pulley to the elbows a little below shoulder height (clinical opinion)', []], ['Horizontal abduction', 'Elbows finish in line with or just behind the shoulders (clinical opinion; Schoenfeld 2013)', ['schoenfeld2013']], ['External rotation', 'Little: the hands finish in front of the neck (clinical opinion)', []], ['Elbow flexion', 'From near straight to about 90-110 degrees (clinical opinion)', []], ['Trunk', 'Tall kneeling (clinical opinion)', []], ['Tempo', 'Controlled, slower return (clinical opinion)', []]],
  safety: { cautions: ['Kneel on a mat or pad.', 'Use a light load; keep the elbows at or below shoulder height if the shoulder pinches.'], modify: ['Knee discomfort: do it seated or standing.'], regressions: ['Band high row.'], progressions: ['Heavier stack.', 'Pause in the squeeze.'] },
  act: { post_deltoid_r: [0.1, 0.62], post_deltoid_l: [0.1, 0.62], rhomboids_midtrap_r: [0.1, 0.7], rhomboids_midtrap_l: [0.1, 0.7], infraspinatus_r: [0.08, 0.35], infraspinatus_l: [0.08, 0.35], biceps_r: [0.05, 0.35], biceps_l: [0.05, 0.35], lats_r: [0.08, 0.42], lats_l: [0.08, 0.42], core: [0.12, 0.25], glute_max_r: [0.12, 0.2], glute_max_l: [0.12, 0.2], forearm_flexors_r: [0.15, 0.28], forearm_flexors_l: [0.15, 0.28] },
  guides: [{ id: 'elbowPath', kind: 'path', joint: 'elbow_r', from: 0.5, to: 1.7, label: 'Elbows pull down and back, wide' }],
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
const ANCHOR = [r1(S0[0] + ENV('AX', 115)), r1(S0[1] + ENV('AY', 75)), 0];
const toA = V.norm([ANCHOR[0] - S0[0], ANCHOR[1] - S0[1], 0]);
const G0 = V.add([S0[0], S0[1], HALF], V.scale(toA, Math.sqrt(REACH * REACH - (S0[2] - HALF) ** 2)));
const G1 = [r1(S1[0] + ENV('GX', 19)), r1(S1[1] + ENV('GY', -2)), HALF];
const D0 = V.norm(V.sub(G0, S0)), D1 = B.armDir(ENV('PL', -8), ENV('EL', 78));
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
