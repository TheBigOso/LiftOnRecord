// Cable Seated Pullover: sitting tall on the end
// of a flat bench facing a high pulley a little in front, feet flat (planted leg contacts), trunk upright and braced. A
// straight bar (cable attachment 'bar', 50 cm) held overhand, hands about shoulder width (44 cm between the grip points),
// arms reaching up overhead with the elbows soft (fixed at 12 degrees). The straight arms sweep down in front of the face
// to the bar just above the thighs (shoulder extension, lats), short squeeze, then rise back overhead under control.
// Bilateral. Family build/families/b8-31.js pulloverKeys on the b4-shoulders3 seatedFlat base.
const L = require('./lib');
const { V, r1, clone } = L;
const H = require('./families/hips');
const EQ = require('./families/equip');
const C = require('./families/eq-cable');
const B = require('./families/b5-cablepull');
const S3 = require('./families/b4-shoulders3');
const X = require('./families/b6-08');
const K = require('./families/b8-31');
const M = K.M;
const ID = 'cable-seated-pullover';
const meta = M.meta({
  id: ID, name: 'Cable Seated Pullover', aliases: ['Seated cable straight-arm pulldown', 'Seated cable bar pullover', 'Bench-seated cable pullover'],
  ref: K.ref('', 'Cable Seated Pullover'),
  bodyPart: 'Back (lats)', secondary: ['Chest (lower pectoral)', 'Upper arms (triceps long head)', 'Core'], difficulty: 'Beginner',
  mechanics: 'Isolation (shoulder extension with straight arms)', plane: 'Sagittal', laterality: 'Bilateral', side: 'bilateral',
  equipment: ['Cable machine (high pulley)', 'Straight bar', 'Flat bench'],
  muscles: { target: ['lats*'], synergist: ['triceps*', 'post_deltoid*', 'pec*', 'rhomboids_midtrap*'], stabilizer: ['core', 'obliques*', 'spinal_extensors*', 'forearm_flexors*'], lengthened: ['lats*'] },
  notes: { lats: 'Prime mover: sweep the straight arms down from overhead to the thighs.', triceps: 'The long head helps extend the shoulder and holds the elbows straight.', post_deltoid: 'Helps pull the arms down.', pec: 'The lower (sternal) fibres help bring the arms down from overhead.', rhomboids_midtrap: 'Set the shoulder blades down and back at the finish.', core: 'Holds the ribs down so the back does not arch overhead.', obliques: 'Part of the trunk brace.', spinal_extensors: 'Hold the trunk tall on the bench.', forearm_flexors: 'Grip the bar.' },
  breathing: ['Breathe out as you sweep the bar down, breathe in as the arms rise.', 'About 1.2 s down, short squeeze, about 2 s up'],
  rx: ['3', '10-15', '1.2-0.4-2-0.5 (down-squeeze-up-stretch, seconds)', '1-2 times a week', 'Add reps, then one plate on the stack; slower return'],
  sources: ['lehman2004', 'signorile2002'],
  phases: M.PULL([
    'Sit tall on the end of the bench facing the high pulley, feet flat; bar overhand at shoulder width, arms up overhead, elbows soft.',
    'Breathe out and sweep the bar down in an arc in front of the face to just above the thighs, arms straight.',
    'Squeeze the lats with the shoulders down and the chest tall.',
    'Breathe in and let the bar rise back overhead in the same arc under control.',
    'Reach up for a stretch without arching the back, then start the next rep.',
  ], { labels: ['Arms overhead', 'Sweep down', 'Squeeze', 'Return under control', 'Stretch'] }),
  mistakes: [['Bending the elbows to push the bar down', 'Keep the elbows soft and fixed; move only at the shoulders.'], ['Leaning back to drag the bar', 'Sit tall and still; lighten the stack.'], ['Arching the low back overhead', 'Keep the ribs down; stop the stretch where the back stays flat.'], ['Shrugging at the bottom', 'Finish with the shoulders down.']],
  kin: [['Shoulder flexion', 'Arms sweep from overhead to the thighs (clinical opinion); straight-arm pulls load the lats with little biceps help (Lehman 2004 measured back muscles across pulling exercises)', ['lehman2004']], ['Elbow flexion', 'Soft and fixed, about 10-15 degrees (clinical opinion)'], ['Trunk', 'Upright on the bench, held still (clinical opinion)'], ['Grip', 'Overhand, about shoulder width (clinical opinion)'], ['Tempo', 'About 1-1.5 s down, 2 s up (clinical opinion)']],
  safety: { cautions: ['Stop if sharp pain, numbness or tingling occurs.', 'Shoulder pain overhead: shorten the top of the arc.'], modify: ['Start the arc lower if overhead reach is limited.'], regressions: ['Lighter load.', 'Band pullover from a high anchor.'], progressions: ['Pause 1 s at the bottom.', 'Slower 3 s return.'] },
  camera: 'side', planted: ['leg_r', 'leg_l'], measure: 'trunkFlexion',
  guides: [{ id: 'handPath', kind: 'path', joint: 'wrist_r', from: 0.5, to: 1.7, label: 'Arms sweep down in an arc' }],
});
const FLEX = 12, HALF = 22, BAR = 50;
const s = S3.seatedFlat({ seatH: 45, stance: 16 }), contacts = s.contacts;
const trunkAt = (f, k) => {
  const p = clone(s.pose);
  p.ch.sc_r = { protract: r1(4 - 8 * k), elevate: r1(14 - 18 * k) }; p.ch.sc_l = clone(p.ch.sc_r);
  p.ch.neck_c7 = { rot: 0, flex: 0 }; p.ch.head_c1 = { rot: 0, flex: -6 };
  return p;
};
const { poses, keyframes, th1, err } = K.pulloverKeys(meta, contacts, trunkAt, { FLEX, HALF, BAR, th0: 165, barGap: 3 });
const ex = H.module_(meta, contacts, poses, keyframes);
const Ws = L.fk(poses.start, contacts), We = L.fk(poses.end, contacts);
const ANCHOR = [r1(EQ.barAt(Ws).c[0] + 45), r1(Math.max(215, EQ.barAt(Ws).c[1] + 40)), 0];
ex.props = [s.bench.prop, EQ.cableTower(ANCHOR, { offset: [10, 0], height: r1(ANCHOR[1] + 12) }), { id: 'bar', kind: 'cable', attachment: 'bar', size: [BAR, 3, 3], anchor: ANCHOR, attach: { joint: 'wrist_r', with: 'wrist_l' } }];
ex.checks.measure.max = 1e6;
const ck = X.twoHandChecks(ID, ex, { anchor: ANCHOR, barLen: BAR });
K.autoMeasure(ex);
let elb = [1e9, -1e9];
require('./families/hips').loopReport(ex, { probe: (W) => { const e = C.elbowAng(W); elb = [Math.min(elb[0], e), Math.max(elb[1], e)]; } });
if (elb[1] - elb[0] > 3) { console.error(`FAIL ${ID}: elbow angle changes ${elb.map(r1)}`); process.exitCode = 1; }
const set = H.setKin(ex), d = K.d;
set('Shoulder flexion', 'setup', `Upper arm ${d(B.armTrunk(Ws))} from the trunk (overhead)`); set('Shoulder flexion', 'peak', `${d(B.armTrunk(We))} (bar ${Math.round(ck.barClr.d)} cm above the thighs)`);
set('Elbow flexion', 'setup', `${d(elb[0])}-${d(elb[1]).slice(1)} over the loop`); set('Elbow flexion', 'peak', 'Unchanged');
set('Trunk', 'setup', 'Upright on the bench'); set('Trunk', 'peak', 'Unchanged');
set('Grip', 'setup', `Overhand, ${Math.round(EQ.barAt(Ws).width)} cm between the hands on a ${BAR} cm bar`); set('Grip', 'peak', `Unchanged (${ck.rep.gripWidth.join('-')} cm)`);
set('Tempo', 'setup', 'Stretch 0.5 s with the arms up'); set('Tempo', 'peak', '1.2 s down, 0.4 s squeeze, 2 s up');
console.log(`${meta.exercise.name}: wrote ${L.write(ex)}\n  keys ${JSON.stringify(Object.values(err).map((e) => e.grip))} th1 ${th1} anchor ${ANCHOR}\n  ${JSON.stringify(ck.rep)}\n  bar ${JSON.stringify(ck.barClr)} elbow ${elb.map(r1)} measure ${JSON.stringify(ex.checks.measure)}`);
