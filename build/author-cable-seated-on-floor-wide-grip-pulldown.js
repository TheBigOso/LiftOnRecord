// Cable Seated on Floor Wide grip Pulldown:
// sitting tall on the floor on a mat under a high pulley, legs long in front with the knees soft and the heels on the mat
// (planted leg contacts). A lat bar (cable attachment 'bar', 120 cm) held overhand wide, about 72 cm between the grip
// points. From the arms long overhead (shoulder blades lifted), the shoulder blades draw down and the elbows drive down
// and out to the sides as the trunk leans back a few degrees, bringing the bar to the upper chest; short squeeze, then the
// bar rises under control to a full stretch. The tower stands behind the athlete with the pulley boom reaching over the
// head (the legs are in front). Bilateral. Family build/families/b8-31.js pulldownKeys on the b4-shoulders2 longSit base.
const L = require('./lib');
const { V, r1, clone } = L;
const H = require('./families/hips');
const EQ = require('./families/equip');
const C = require('./families/eq-cable');
const B = require('./families/b5-cablepull');
const S2 = require('./families/b4-shoulders2');
const X = require('./families/b6-08');
const K = require('./families/b8-31');
const M = K.M;
const ID = 'cable-seated-on-floor-wide-grip-pulldown';
const meta = M.meta(M.LAT_BASE({
  id: ID, name: 'Cable Seated on Floor Wide grip Pulldown',
  aliases: ['Floor-seated wide-grip lat pulldown', 'Seated floor cable pulldown', 'Long-sit wide lat pulldown'],
  ref: K.ref('', 'Cable Seated on Floor Wide grip Pulldown'),
  equipment: ['Cable machine (high pulley)', 'Lat bar', 'Mat'], difficulty: 'Intermediate',
  muscles: { target: ['lats*'], synergist: ['biceps*', 'rhomboids_midtrap*', 'post_deltoid*', 'forearm_flexors*'], stabilizer: ['core', 'upper_traps*', 'spinal_extensors*', 'hamstrings*'], lengthened: ['lats*'] },
  notes: { lats: 'Prime mover: pulls the upper arms down and out to the sides.', biceps: 'Bend the elbows.', rhomboids_midtrap: 'Draw the shoulder blades down and together.', post_deltoid: 'Helps pull the arms down and back.', forearm_flexors: 'Grip the bar.', upper_traps: 'Steady the shoulder girdle; should not shrug.', spinal_extensors: 'Hold the trunk tall without a backrest or seat.', core: 'Braces the trunk; with no thigh pad the trunk must stay still on its own.', hamstrings: 'Long-sitting stretches them; tight hamstrings round the low back (bend the knees more).' },
  phases: K.phasesFrom('cable-kneeling-pulldown', [
    'Sit tall on the mat under the pulley, legs long in front, knees soft; take the lat bar overhand, hands wide, arms long overhead.',
    'Breathe out, draw the shoulder blades down and drive the elbows down and out, leaning back a little; bring the bar to the upper chest.',
    'Brief squeeze with the chest up and the elbows under the bar.',
    'Breathe in and let the bar rise under control until the arms are long.',
    'Let the shoulder blades rise for a full stretch, sitting tall, then start the next rep.',
  ]),
  mistakes: [['Rounding the low back as the bar comes down', 'Sit up tall on the sit bones; bend the knees more if the hamstrings pull you round.'], ['Rocking back to drag the bar down', 'Keep the lean small; lighten the stack (there is no thigh pad to hold you).'], ['Shrugging at the bottom', 'Lead with the shoulder blades down before the elbows bend.'], ['Pulling the bar behind the neck', 'Bring the bar to the upper chest in front of the face.']],
  kin: [['Grip', 'Wide overhand grip; grip width changed lat activity little in pulldowns (Lusk 2010; Andersen 2014 found similar lat activity across grip widths)', ['lusk2010']], ['Elbow flexion', 'From nearly straight overhead to well bent with the bar at the upper chest (clinical opinion)'], ['Shoulder elevation', 'From full overhead reach to the elbows at the sides (clinical opinion); pulldowns to the front recruit the lats well (Signorile 2002)', ['signorile2002']], ['Trunk lean', 'Tall long sit, a small backward lean as the bar comes down (clinical opinion)'], ['Tempo', 'Controlled, about 1-2 s down and 2 s up (clinical opinion)']],
}));
const HALF = 36, BAR = 120;
const ls = S2.longSit({ knee: 14, dorsi: -14, l5: 4, t6: 2 }), contacts = ls.contacts;
const trunkAt = (f, k) => {
  const p = clone(ls.pose);
  p.ch.spine_l5 = { rot: 0, flex: r1(4 - 7 * k), latFlex: 0 }; p.ch.spine_t6 = { rot: 0, flex: r1(2 - 4 * k), latFlex: 0 };
  p.ch.sc_r = { protract: r1(4 - 12 * k), elevate: r1(16 - 22 * k) }; p.ch.sc_l = clone(p.ch.sc_r);
  p.ch.neck_c7 = { rot: 0, flex: r1(2 + 3 * k) }; p.ch.head_c1 = { rot: 0, flex: -4 };
  return p;
};
const { poses, keyframes, G0, G1, err } = K.pulldownKeys(meta, contacts, trunkAt, { HALF, plEnd: -35, elEnd: 55, gy: 3, reverse: true, guess: { plane: -20, elev: 65, axial: -15, pron: 109, flex: 100 } });
const ex = H.module_(meta, contacts, poses, keyframes);
const ANCHOR = [r1(G0[0] + 8), r1(G0[1] + 60), 0];
ex.props = [{ id: 'mat', kind: 'mat', center: [20, 0, 0], size: [150, 0.6, 70] }, EQ.cableTower(ANCHOR, { offset: [-50, 0], height: r1(ANCHOR[1] + 12) }), { id: 'latbar', kind: 'cable', attachment: 'bar', size: [BAR, 3, 3], anchor: ANCHOR, attach: { joint: 'wrist_r', with: 'wrist_l' } }];
ex.checks.measure.max = 1e6;
const ck = X.twoHandChecks(ID, ex, { anchor: ANCHOR, barLen: BAR });
K.autoMeasure(ex);
const Wt = L.fk(poses.start, contacts), Wb = L.fk(poses.end, contacts), set = H.setKin(ex), d = K.d;
set('Grip', 'setup', `Overhand, ${Math.round(EQ.barAt(Wt).width)} cm between the hands on a ${BAR} cm lat bar (shoulders ${Math.round(Wt.shoulder_r.p[2] - Wt.shoulder_l.p[2])} cm apart)`); set('Grip', 'peak', `Unchanged (${ck.rep.gripWidth.join('-')} cm)`);
set('Elbow flexion', 'setup', `${d(C.elbowAng(Wt))} (arms long)`); set('Elbow flexion', 'peak', `${d(C.elbowAng(Wb))} (bar at the upper chest)`);
set('Shoulder elevation', 'setup', `${d(B.armTrunk(Wt))} from the trunk (overhead)`); set('Shoulder elevation', 'peak', d(B.armTrunk(Wb)));
set('Trunk lean', 'setup', `Long sit, trunk ${d(Math.abs(B.trunkDeg(Wt)))} ${B.trunkDeg(Wt) >= 0 ? 'forward' : 'back'} of vertical, knees ${Math.round(poses.start.ch.knee_r.flex)}° bent`); set('Trunk lean', 'peak', `${d(Math.abs(B.trunkDeg(Wb)))} ${B.trunkDeg(Wb) >= 0 ? 'forward' : 'back'}`);
set('Tempo', 'setup', 'Stretch 0.5 s at the top'); set('Tempo', 'peak', '1.2 s down, 0.4 s at the chest, 2 s up');
console.log(`${meta.exercise.name}: wrote ${L.write(ex)}\n  keys ${JSON.stringify(Object.values(err).map((e) => e.grip))}\n  G0 ${G0} G1 ${G1} anchor ${ANCHOR}\n  ${JSON.stringify(ck.rep)}\n  bar ${JSON.stringify(ck.barClr)} measure ${JSON.stringify(ex.checks.measure)}`);
