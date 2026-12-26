// Cable Kneeling High to Low Fly: tall kneeling midway
// between two cable towers, both knees on the floor about hip width, toes tucked, hips over the knees (planted leg contacts,
// b5-cablepush tallKneel), trunk leaning slightly forward. One D-handle in each hand, each on its own cable from its own
// pulley set high and wide (tower_r on the right, tower_l on the left). From the arms open, up and out toward the pulleys
// (soft fixed elbow bend of about 20 degrees), the arms sweep down and in along an arc until the hands meet in front of
// the lower abdomen, pause, and rise back out under control. Kneeling takes the legs out of it. Bilateral (right arm
// solved, left mirrored). Arc from b5-cablepush flyPath; family b7-04.js.
const L = require('./lib');
const { V, r1, clone } = L;
const H = require('./families/hips');
const EQ = require('./families/equip');
const C = require('./families/eq-cable');
const CH = require('./families/b3-chest');
const B = require('./families/b5-cablepull');
const P = require('./families/b5-cablepush');
const X = require('./families/b6-08');
const M = require('./families/b7-04');

const ID = 'cable-kneeling-high-to-low-fly';
const meta = M.meta({
  id: ID, name: 'Cable Kneeling High to Low Fly', aliases: ['Kneeling high cable crossover', 'Tall-kneeling high-to-low cable fly', 'Kneeling downward cable fly'],
  ref: M.gv(16367, 'cable-kneeling-high-to-low-fly-male', 'Cable Kneeling High to Low Fly'),
  bodyPart: 'Chest (lower)', secondary: ['Shoulders (front deltoid)'], difficulty: 'Beginner', mechanics: 'Isolation (shoulder adduction and horizontal adduction, downward arc)', plane: 'Multiplanar',
  laterality: 'Bilateral', equipment: ['Cable machine (two towers, high pulleys)', 'Two D-handles', 'Mat (optional, for the knees)'],
  muscles: { target: ['pec*'], synergist: ['ant_deltoid*', 'lats*'], stabilizer: ['core', 'serratus*', 'glute_max*', 'forearm_flexors*', 'biceps*'], lengthened: ['pec*'] },
  notes: { pec: 'Prime mover, lower (sternal) fibres: draws the arms down and in.', ant_deltoid: 'Helps bring the arms forward and in.', lats: 'Help draw the arms down.', core: 'Holds the trunk still in the kneel.', serratus: 'Steadies the shoulder blades.', glute_max: 'Keep the hips over the knees.', forearm_flexors: 'Grip the handles.', biceps: 'Hold the soft elbow bend.' },
  breathing: ['Breathe out as the hands sweep down together, breathe in as they rise.', 'About 1.3 s down, short squeeze, about 2 s up'],
  rx: ['3', '10-15', '1.3-0.4-2-0.5 (down-squeeze-up-stretch, seconds)', '1-2 times a week', 'Add reps, then load'],
  sources: ['welsch2005'],
  phases: M.PULL([
    'Kneel tall between the towers, knees hip width, hips over the knees, a slight forward lean; a handle in each hand, arms up and out toward the high pulleys, elbows softly bent.',
    'Breathe out; sweep the arms down and in along an arc until the hands meet in front of the lower stomach.',
    'Squeeze the chest with the hands together; keep the hips forward.',
    'Breathe in and let the arms rise back up and out under control.',
    'Feel the stretch across the chest, then sweep down again.',
  ], { labels: ['Arms up and out', 'Sweep down', 'Hands together', 'Rise under control', 'Stretch'] }),
  mistakes: [['Sitting back on the heels', 'Keep the hips over the knees.'], ['Bending the elbows into a press', 'Keep a soft, fixed elbow bend.'], ['Rounding forward to finish', 'Keep the chest up; the arms do the work.'], ['Letting the cables pull the arms behind the body', 'Stop with the hands about in line with the shoulders.']],
  kin: [['Elbow flexion', 'Soft and fixed, about 15-25 degrees (clinical opinion)'], ['Arm path', 'From up and out to the hands together low in front (clinical opinion; fly mechanics, Welsch 2005)', ['welsch2005']], ['Trunk', 'Tall kneeling, slight forward lean, still (clinical opinion)'], ['Tempo', 'Controlled, about 1 s down and 2 s up (clinical opinion)']],
  safety: { cautions: ['Stop if sharp pain, numbness or tingling occurs.', 'Kneel on a mat if the knees are sensitive.'], modify: ['Smaller arc.'], regressions: ['Lighter load.', 'Standing high-to-low fly.'], progressions: ['Pause 1 s with the hands together.', 'Slower 3 s rise.'] },
  camera: 'front', planted: ['leg_r', 'leg_l'], measure: 'rootTravel',
  guides: [{ id: 'handPath', kind: 'path', joint: 'wrist_r', from: 0.5, to: 1.8, label: 'Hands sweep down and in' }],
});

const ENV = (k, d) => +(process.env[k] ?? d);
const kn = P.tallKneel({ toePitch: 76 }), contacts = kn.contacts;
const base = X.kneelLean(kn, ENV('LEAN', 8));
base.ch.sc_r = { protract: 0, elevate: -2 }; base.ch.sc_l = clone(base.ch.sc_r);
base.ch.neck_c7 = { rot: 0, flex: -4 }; base.ch.head_c1 = { rot: 0, flex: -4 };
const W0 = L.fk(base, contacts), Fr = CH.trunkFrame(W0), S = W0.shoulder_r.p;
const dOpen = V.norm(V.add(V.add(V.scale(Fr.u, ENV('OU', 0.55)), V.scale(Fr.w, 0.8)), V.scale(Fr.v, ENV('OV', -0.15))));
const dShut = V.norm(V.add(V.add(V.scale(Fr.u, -0.78), V.scale(Fr.v, ENV('SV', 0.6))), V.scale(Fr.w, -ENV('SW', 0.15))));
const path = P.flyPath(base, { dTop: dOpen, dBot: dShut, elbow: 20, n: 8, ax: (f) => V.norm(V.cross(CH.slerpV(dOpen, dShut, f), V.cross(dOpen, dShut))) });
const poses = {}, names = [], N = path.length - 1;
path.forEach((k, i) => { const nm = i === 0 ? 'start' : i === N ? 'end' : `k${i}`; poses[nm] = C.mirrorArm(P.strip(k.pose)); names.push(nm); });
poses.startHold = clone(poses.start); poses.endHold = clone(poses.end);
const keyframes = B.pullFrames(meta, names, { go: 'pull', hold: 'squeeze', back: 'return', rest: 'reset' });
const ex = H.module_(meta, contacts, poses, keyframes);
const g0 = EQ.gripPoint(L.fk(poses.start, contacts), 'r').p;
const ANCHOR = V.add(g0, V.scale(V.norm(V.sub(g0, S)), ENV('AD', 70))).map(r1);
ex.props = [...P.towers(ANCHOR, { offset: [0, 12], height: Math.max(215, ANCHOR[1] + 12) }), ...P.handles(ANCHOR)];
const rep = P.checkTwoHandle(ID, ex, ANCHOR, { minGap: 12 });
ex.checks.measure = { name: 'rootTravel', min: 0, max: 2 };

const Wt = L.fk(poses.start, contacts), Wb = L.fk(poses.end, contacts), set = H.setKin(ex), d = M.d;
set('Elbow flexion', 'setup', `${d(C.elbowAng(Wt))} (soft, fixed)`); set('Elbow flexion', 'peak', `${d(C.elbowAng(Wb))}`);
set('Arm path', 'setup', `Upper arm ${d(B.armTrunk(Wt))} from the trunk, up and out toward the pulley`); set('Arm path', 'peak', `${d(B.armTrunk(Wb))} from the trunk, hands ${Math.round(V.len(V.sub(EQ.gripPoint(Wb, 'r').p, EQ.gripPoint(Wb, 'l').p)))} cm apart in front of the lower stomach`);
set('Trunk', 'setup', `Tall kneeling, ${d(B.trunkDeg(Wt))} forward lean`); set('Trunk', 'peak', 'Unchanged');
set('Tempo', 'setup', 'Stretch 0.5 s with the arms open'); set('Tempo', 'peak', '1.3 s down, 0.4 s squeeze, 2 s up');
console.log(`${meta.exercise.name}: wrote ${L.write(ex)}\n  costs ${path.map((k) => r1(k.pose.__cost))} anchor ${ANCHOR}\n  ${JSON.stringify({ floor: rep.floor, slide: rep.slide, lines: rep.lines, gap: rep.handleGap, hb: rep.handleBody, jump: rep.jump })}`);
