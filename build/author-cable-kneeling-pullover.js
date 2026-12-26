// Cable Kneeling Pullover: tall kneeling on a mat
// facing a high pulley, knees about hip width under the hips, toes tucked (planted leg contacts), the hips pushed back a
// little so the trunk leans about 25 degrees forward with a flat back. A rope (cable attachment 'rope') in both hands,
// palms facing, arms reaching up and forward toward the pulley with the elbows soft (fixed at 15 degrees). The arms sweep
// down in an arc in front of the face to the rope ends beside the thighs (shoulder extension, lats), short squeeze, then
// rise back to the overhead stretch under control; the trunk stays still. Bilateral. Family build/families/b8-31.js
// pulloverKeys on the b6-08 kneelLean / b5-cablepush tallKneel base.
const L = require('./lib');
const { V, r1, clone } = L;
const H = require('./families/hips');
const EQ = require('./families/equip');
const C = require('./families/eq-cable');
const B = require('./families/b5-cablepull');
const P = require('./families/b5-cablepush');
const X = require('./families/b6-08');
const S3 = require('./families/b4-shoulders3');
const K = require('./families/b8-31');
const M = K.M;
const ID = 'cable-kneeling-pullover';
const meta = M.meta({
  id: ID, name: 'Cable Kneeling Pullover', aliases: ['Kneeling cable rope pullover', 'Kneeling straight-arm rope pulldown', 'Tall-kneeling cable pullover'],
  ref: K.ref('', 'Cable Kneeling Pullover'),
  bodyPart: 'Back (lats)', secondary: ['Chest (lower pectoral)', 'Upper arms (triceps long head)', 'Core'], difficulty: 'Intermediate',
  mechanics: 'Isolation (shoulder extension with straight arms)', plane: 'Sagittal', laterality: 'Bilateral', side: 'bilateral',
  equipment: ['Cable machine (high pulley)', 'Rope attachment', 'Mat'],
  muscles: { target: ['lats*'], synergist: ['triceps*', 'post_deltoid*', 'pec*', 'rhomboids_midtrap*'], stabilizer: ['core', 'obliques*', 'glute_max*', 'forearm_flexors*'], lengthened: ['lats*'] },
  notes: { lats: 'Prime mover: sweep the straight arms down from overhead to the thighs.', triceps: 'The long head helps extend the shoulder and holds the elbows straight.', post_deltoid: 'Helps pull the arms down and back.', pec: 'The lower (sternal) fibres help bring the arms down from overhead.', rhomboids_midtrap: 'Set the shoulder blades down and back at the finish.', core: 'Holds the ribs down so the low back does not arch as the arms go overhead.', obliques: 'Part of the trunk brace.', glute_max: 'Holds the hips in the kneeling hinge.', forearm_flexors: 'Grip the rope.' },
  breathing: ['Breathe out as you sweep the rope down, breathe in as the arms rise.', 'About 1.2 s down, short squeeze, about 2 s up'],
  rx: ['3', '10-15', '1.2-0.4-2-0.5 (down-squeeze-up-stretch, seconds)', '1-2 times a week', 'Add reps, then one plate on the stack; slower return'],
  sources: ['lehman2004', 'signorile2002'],
  phases: M.PULL([
    'Kneel tall facing the high pulley, knees hip width, hips pushed back so the trunk leans forward with a flat back; rope in both hands, arms reaching up toward the pulley, elbows soft.',
    'Breathe out and sweep the rope down in an arc past the face to the thighs, arms straight, trunk still.',
    'Squeeze the lats with the rope ends beside the thighs and the shoulders down.',
    'Breathe in and let the arms rise back up in the same arc under control.',
    'Reach long for a stretch through the lats without arching the back, then start the next rep.',
  ], { labels: ['Arms overhead', 'Sweep down', 'Squeeze', 'Return under control', 'Stretch'] }),
  mistakes: [['Bending the elbows to turn it into a pushdown', 'Keep the elbows soft and fixed; the arms move only at the shoulders.'], ['Rocking the hips and trunk to swing the rope', 'Keep the kneeling hinge still and braced.'], ['Arching the low back as the arms rise', 'Keep the ribs down; stop the stretch where the back stays flat.'], ['Shrugging at the bottom', 'Finish with the shoulders down away from the ears.']],
  kin: [['Shoulder flexion', 'Arms sweep from overhead to the thighs, roughly 120-140 degrees of shoulder extension range (clinical opinion); straight-arm pulldowns load the lats with little biceps help (Lehman 2004 measured back muscles across pulling exercises)', ['lehman2004']], ['Elbow flexion', 'Soft and fixed, about 10-20 degrees (clinical opinion)'], ['Trunk', 'Kneeling hinge, about 20-30 degrees forward, held still (clinical opinion)'], ['Grip', 'Rope, palms facing (clinical opinion)'], ['Tempo', 'About 1-1.5 s down, 2 s up (clinical opinion)']],
  safety: { cautions: ['Stop if sharp pain, numbness or tingling occurs.', 'Use a mat or pad under the knees.', 'Shoulder pain overhead: shorten the top of the arc.'], modify: ['Knee discomfort: do it standing (straight-arm pulldown).'], regressions: ['Lighter load.', 'Band pullover from a high anchor.'], progressions: ['Pause 1 s at the thighs.', 'Slower 3 s return.'] },
  camera: 'side', planted: ['leg_r', 'leg_l'], measure: 'trunkFlexion',
  guides: [{ id: 'handPath', kind: 'path', joint: 'wrist_r', from: 0.5, to: 1.7, label: 'Arms sweep down in an arc' }],
});
const FLEX = 15, HALF = 9, LEAN = 25;
const kn = P.tallKneel({ toePitch: 78 }), contacts = kn.contacts;
const bp = X.kneelLean(kn, LEAN, { spine: { spine_t6: { flex: 2 } } });
const trunkAt = (f, k) => {
  const p = clone(bp);
  p.ch.sc_r = { protract: r1(6 - 10 * k), elevate: r1(12 - 16 * k) }; p.ch.sc_l = clone(p.ch.sc_r);
  p.ch.neck_c7 = { rot: 0, flex: -12 }; p.ch.head_c1 = { rot: 0, flex: -8 };
  return p;
};
const { poses, keyframes, th1, err } = K.pulloverKeys(meta, contacts, trunkAt, { FLEX, HALF, th0: 150, rope: true, barGap: 4 });
const ex = H.module_(meta, contacts, poses, keyframes);
const Ws = L.fk(poses.start, contacts), We = L.fk(poses.end, contacts);
const g0 = EQ.attachPoint(Ws, { two: true, rope: true, anchor: [0, 0, 0] });
const ANCHOR = [r1(g0[0] + 55), r1(Math.max(200, g0[1] + 45)), 0];
ex.props = [{ id: 'mat', kind: 'mat', center: [-10, 0, 0], size: [80, 0.6, 60] }, EQ.cableTower(ANCHOR, { offset: [10, 0], height: r1(ANCHOR[1] + 12) }), { id: 'rope', kind: 'cable', attachment: 'rope', anchor: ANCHOR, attach: { joint: 'wrist_r', with: 'wrist_l' } }];
ex.checks.measure.max = 1e6;
const ck = X.twoHandChecks(ID, ex, { anchor: ANCHOR, rope: true });
K.autoMeasure(ex);
let kl = [1e9, -1e9], elb = [1e9, -1e9];
H.loopReport(ex, { probe: (W) => { const v = Math.min(S3.kneeLow(W, 'r'), S3.kneeLow(W, 'l')); kl = [Math.min(kl[0], v), Math.max(kl[1], v)]; const e = C.elbowAng(W); elb = [Math.min(elb[0], e), Math.max(elb[1], e)]; } });
if (kl[0] < -0.5 || kl[1] > 1.5) { console.error(`FAIL ${ID}: knees ${kl.map((v) => v.toFixed(2))} cm off the floor`); process.exitCode = 1; }
if (elb[1] - elb[0] > 3) { console.error(`FAIL ${ID}: elbow angle changes ${elb.map(r1)}`); process.exitCode = 1; }
const set = H.setKin(ex), d = K.d;
set('Shoulder flexion', 'setup', `Upper arm ${d(B.armTrunk(Ws))} from the trunk (reaching to the pulley)`); set('Shoulder flexion', 'peak', `${d(B.armTrunk(We))} (rope ends by the thighs)`);
set('Elbow flexion', 'setup', `${d(elb[0])}-${d(elb[1]).slice(1)} over the loop`); set('Elbow flexion', 'peak', 'Unchanged');
set('Trunk', 'setup', `${d(B.trunkDeg(Ws))} forward lean in tall kneeling`); set('Trunk', 'peak', 'Unchanged');
set('Grip', 'setup', 'Rope, palms facing, hands about a fist apart'); set('Grip', 'peak', 'Unchanged');
set('Tempo', 'setup', 'Stretch 0.5 s with the arms up'); set('Tempo', 'peak', '1.2 s down, 0.4 s squeeze, 2 s up');
console.log(`${meta.exercise.name}: wrote ${L.write(ex)}\n  keys ${JSON.stringify(Object.values(err).map((e) => e.grip))} th1 ${th1} anchor ${ANCHOR}\n  ${JSON.stringify(ck.rep)}\n  strand ${JSON.stringify(ck.strand)} knees ${kl.map(r1)} elbow ${elb.map(r1)} measure ${JSON.stringify(ex.checks.measure)}`);
