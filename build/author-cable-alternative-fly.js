// Cable Alternative Fly: standing between two cable towers,
// feet about hip width (planted leg contacts), knees soft, trunk leaning slightly forward. One D-handle in each hand, each
// on its own cable from its own pulley a little above shoulder height (tower_r on the right, tower_l on the left). Both
// arms start open in the stretch (hands about in line with the shoulders, soft fixed elbow bend of about 20 degrees). The
// right arm hugs in across the front of the chest to the midline while the left arm holds the stretch, pauses, and opens
// again; then the left arm does the same while the right holds. Alternating (one rep per side per loop). Arm arc as
// author-cable-standing-fly.js (b5-cablepush flyPath); family b7-04.js altFly.
const L = require('./lib');
const { V, r1, clone } = L;
const H = require('./families/hips');
const F = require('./families/b3-shoulders');
const EQ = require('./families/equip');
const C = require('./families/eq-cable');
const CH = require('./families/b3-chest');
const P = require('./families/b5-cablepush');
const M = require('./families/b7-04');

const ID = 'cable-alternative-fly';
const meta = M.meta({
  id: ID, name: 'Cable Alternative Fly', aliases: ['Alternating cable fly', 'Standing alternating cable crossover', 'One-arm-at-a-time cable fly'],
  ref: M.gv(20624, 'cable-alternative-fly-male', 'Cable Alternative Fly'),
  bodyPart: 'Chest', secondary: ['Shoulders (front deltoid)'], difficulty: 'Intermediate', mechanics: 'Isolation (horizontal adduction of the shoulder, one arm at a time)', plane: 'Transverse',
  laterality: 'Bilateral, alternating', equipment: ['Cable machine (two towers, pulleys a little above shoulder height)', 'Two D-handles'],
  muscles: M.FLY_MUSCLES, notes: M.FLY_NOTES,
  breathing: ['Breathe out as each arm hugs in, breathe in as it opens.', 'About 1.2 s in, 0.5 s squeeze, 1.8 s out per arm'],
  rx: ['3', '8-12 per side', '1.2-0.5-1.8 per arm (in-squeeze-out, seconds)', '1-2 times a week', 'Add reps, then load'],
  sources: ['welsch2005'],
  phases: M.ALT_PH((s) => `Breathe out; hug the ${s} arm in across the chest to the midline, elbow soft and fixed, the other arm holding the stretch.`, (s) => `Squeeze the chest with the ${s} hand at the midline; keep the chest square.`, (s) => `Breathe in and open the ${s} arm under control back to the stretch.`,
    'Stand between the towers, feet hip width, knees soft, a slight forward lean; a handle in each hand, both arms open with the hands about in line with the shoulders, elbows softly bent.', 'Hold both arms open for a moment, then start with the right again.'),
  mistakes: [['Turning the trunk toward the working arm', 'Keep the chest square to the front.'], ['Letting the resting arm drift forward', 'Hold it open in the stretch while the other arm works.'], ['Bending and straightening the elbow', 'Keep a soft, fixed elbow bend.'], ['Opening too far', 'Stop with the hands about in line with the shoulders.']],
  kin: [['Elbow flexion', 'Soft and fixed, about 15-25 degrees (clinical opinion)'], ['Arm opening', 'From the hand at the midline to about in line with the shoulder (clinical opinion; fly vs press pectoral activity, Welsch 2005)', ['welsch2005']], ['Trunk', 'Slight forward lean, square to the front (clinical opinion)'], ['Tempo', 'Controlled, about 1 s in and 2 s out per arm (clinical opinion)']],
  safety: { cautions: ['Stop if sharp pain, numbness or tingling occurs.', 'Shoulder pain at the front in the stretch: open less.'], modify: ['Smaller arc.'], regressions: ['Both arms together (cable standing fly).', 'Lighter load.'], progressions: ['Pause 1 s at the midline.', 'Slower 3 s opening.'] },
  camera: 'front', planted: ['leg_r', 'leg_l'], measure: 'rootTravel',
  guides: [{ id: 'handPath', kind: 'path', joint: 'wrist_r', from: 0.5, to: 1.7, label: 'Right hand hugs in' }],
});

const ENV = (k, d) => +(process.env[k] ?? d);
const ANCHOR = [ENV('AX', -8), ENV('AY', 172), ENV('AZ', 88)];
const st = F.standing({ stance: 14, knee: 8, lean: 12 }), contacts = st.contacts;
const base = clone(st.pose);
base.ch.sc_r = { protract: 0, elevate: -2 }; base.ch.sc_l = clone(base.ch.sc_r);
base.ch.neck_c7 = { rot: 0, flex: 0 }; base.ch.head_c1 = { rot: 0, flex: -4 };
const Fr = CH.trunkFrame(L.fk(base, contacts));
const dTop = V.norm(V.add(V.add(V.scale(Fr.v, 0.95), V.scale(Fr.w, -ENV('IN', 0.12))), V.scale(Fr.u, -0.3)));
const dBot = CH.upperArmDir(Fr, 78, 6);
const path = P.flyPath(base, { dTop, dBot, elbow: 20, n: 6, ax: Fr.u });
const { poses, keyframes } = M.altFly(meta, base, path);
const ex = H.module_(meta, contacts, poses, keyframes);
ex.props = [...P.towers(ANCHOR, { offset: [-6, 12] }), ...P.handles(ANCHOR)];
const rep = P.checkTwoHandle(ID, ex, ANCHOR, { minGap: 20 });
ex.checks.measure = { name: 'rootTravel', min: 0, max: 2 };

const Wt = L.fk(poses.R6, contacts), Wb = L.fk(poses.R0, contacts), set = H.setKin(ex), d = M.d;
const horiz = (W) => { const u = V.sub(W.elbow_r.p, W.shoulder_r.p); return Math.atan2(u[2], u[0]) / L.R.DEG; };
set('Elbow flexion', 'setup', `${d(C.elbowAng(Wb))} (soft, fixed)`); set('Elbow flexion', 'peak', `${d(C.elbowAng(Wt))}`);
set('Arm opening', 'setup', `Upper arm ${d(horiz(Wb))} from straight ahead (open)`); set('Arm opening', 'peak', `${d(horiz(Wt))} from straight ahead, hand ${r1(EQ.gripPoint(Wt, 'r').p[2])} cm from the midline`);
set('Trunk', 'setup', `${P.leanText(Wb)}, knees soft`); set('Trunk', 'peak', 'Unchanged, square to the front');
set('Tempo', 'setup', 'Both arms open 0.5 s'); set('Tempo', 'peak', '1.2 s in, 0.5 s squeeze, 1.8 s out, each arm in turn');
console.log(`${meta.exercise.name}: wrote ${L.write(ex)}\n  costs ${path.map((k) => r1(k.pose.__cost))}\n  ${JSON.stringify({ floor: rep.floor, slide: rep.slide, lines: rep.lines, gap: rep.handleGap, hb: rep.handleBody, jump: rep.jump })}`);
