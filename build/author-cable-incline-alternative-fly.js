// Cable Incline Alternative Fly: lying face up on a bench
// inclined about 30 degrees, set midway between two low pulleys (tower_r on the right, tower_l on the left, each pulley
// near the floor beside the bench at about chest level), feet planted on the floor (leg contacts). One D-handle in each
// hand on its own cable. Both arms start open in the stretch (upper arms about level with the bench, soft fixed elbow
// bend of about 20 degrees). The right arm hugs up over the upper chest while the left arm holds the stretch, pauses, and
// opens again; then the left arm does the same while the right holds. Alternating (one rep per side per loop). Bench and
// arc as author-cable-lying-fly.js (b3-chest benchBase, b5-cablepush flyPath); family b7-04.js altFly.
const L = require('./lib');
const { V, r1 } = L;
const H = require('./families/hips');
const EQ = require('./families/equip');
const C = require('./families/eq-cable');
const CH = require('./families/b3-chest');
const P = require('./families/b5-cablepush');
const M = require('./families/b7-04');

const ID = 'cable-incline-alternative-fly';
const meta = M.meta({
  id: ID, name: 'Cable Incline Alternative Fly', aliases: ['Incline alternating cable fly', 'Incline bench one-arm-at-a-time cable fly', 'Alternating low-pulley incline fly'],
  ref: M.gv(20625, 'cable-incline-alternative-fly-male', 'Cable Incline Alternative Fly'),
  bodyPart: 'Chest (upper)', secondary: ['Shoulders (front deltoid)'], difficulty: 'Intermediate', mechanics: 'Isolation (horizontal adduction of the shoulder on an incline, one arm at a time)', plane: 'Transverse',
  laterality: 'Bilateral, alternating', equipment: ['Cable machine (two low pulleys)', 'Two D-handles', 'Adjustable bench (about 30 degrees)'],
  muscles: M.FLY_MUSCLES, notes: Object.assign({}, M.FLY_NOTES, { pec: 'Prime mover, upper (clavicular) fibres stressed by the incline: hugs the arm up over the chest; the open arm holds the stretch under load.' }),
  breathing: ['Breathe out as each arm hugs up, breathe in as it opens.', 'About 1.2 s up, 0.5 s squeeze, 1.8 s down per arm'],
  rx: ['3', '8-12 per side', '1.2-0.5-1.8 per arm (up-squeeze-down, seconds)', '1-2 times a week', 'Add reps, then load'],
  sources: ['welsch2005'],
  phases: M.ALT_PH((s) => `Breathe out; hug the ${s} arm up over the upper chest, elbow soft and fixed, the other arm holding the stretch.`, (s) => `Squeeze the chest with the ${s} hand over the upper chest.`, (s) => `Breathe in and open the ${s} arm under control back to the stretch.`,
    'Lie on the incline bench between the low pulleys, feet flat, shoulder blades set back; a handle in each hand, both arms open about level with the bench, elbows softly bent.', 'Hold both arms open for a moment, then start with the right again.'),
  mistakes: [['Letting the resting arm rise', 'Hold it open in the stretch while the other arm works.'], ['Rolling the trunk toward the working arm', 'Keep both shoulder blades pinned on the pad.'], ['Bending and straightening the elbow', 'Keep a soft, fixed elbow bend.'], ['Dropping the arms below the bench', 'Stop with the upper arms about level with the pad.']],
  kin: [['Bench', 'Incline about 30 degrees (clinical opinion)'], ['Elbow flexion', 'Soft and fixed, about 15-25 degrees (clinical opinion)'], ['Arm opening', 'From over the upper chest to the upper arm about level with the bench (clinical opinion; Welsch 2005)', ['welsch2005']], ['Tempo', 'Controlled, about 1 s up and 2 s down per arm (clinical opinion)']],
  safety: { cautions: ['Stop if sharp pain, numbness or tingling occurs.', 'Shoulder pain at the front in the stretch: open less.'], modify: ['Smaller arc.'], regressions: ['Both arms together.', 'Lighter load.'], progressions: ['Pause 1 s at the top.', 'Slower 3 s opening.'] },
  camera: 'threeQuarter', planted: ['leg_r', 'leg_l'], measure: 'rootTravel',
  guides: [{ id: 'handPath', kind: 'path', joint: 'wrist_r', from: 0.5, to: 1.7, label: 'Right hand hugs up' }],
});

const ENV = (k, d) => +(process.env[k] ?? d);
const ANGLE = 30, ELBOW = 20, TO_FEET = ENV('TF', 12), DIP = ENV('DIP', 4);
const { B, base, contacts } = CH.benchBase(ANGLE);
const W0 = L.fk(base, contacts), Fr = CH.trunkFrame(W0), S = W0.shoulder_r.p;
const dTop = V.norm(V.add(V.add(Fr.v, V.scale(Fr.w, -ENV('WIN', 0.1))), V.scale(Fr.u, -0.1))), dBot = CH.upperArmDir(Fr, 90 - TO_FEET, DIP);
const path = P.flyPath(base, { dTop, dBot, elbow: ELBOW, n: 6, ax: Fr.u });
const { poses, keyframes } = M.altFly(meta, base, path);
const ex = H.module_(meta, contacts, poses, keyframes);
const ANCHOR = [r1(S[0] + ENV('AX', 4)), ENV('AY', 12), ENV('AZ', 95)];
ex.props = [B.prop, ...P.towers(ANCHOR, { offset: [0, 12] }), ...P.handles(ANCHOR)];
const rep = P.checkTwoHandle(ID, ex, ANCHOR, { minGap: 12 });
let elbowR = [999, -999];
const sw = CH.sweep(ex, B, { grips: [], probe: (W) => { const e = C.elbowAng(W); elbowR = [Math.min(elbowR[0], e), Math.max(elbowR[1], e)]; } });
if (sw.bodyBench > 2.5) { console.error(`FAIL ${ID}: body into the bench ${JSON.stringify(sw.bodyBenchAt)} ${sw.bodyBench}`); process.exitCode = 1; }
ex.checks.measure = { name: 'rootTravel', min: 0, max: 2 };

const Wt = L.fk(poses.R6, contacts), Wb = L.fk(poses.R0, contacts), set = H.setKin(ex), d = M.d;
const fromUp = (W) => V.angle(V.sub(W.elbow_r.p, W.shoulder_r.p), Fr.v);
set('Bench', 'setup', `${ANGLE} degree incline`); set('Bench', 'peak', 'Back and head on the pad throughout');
set('Elbow flexion', 'setup', `${d(C.elbowAng(Wb))} (soft, fixed)`); set('Elbow flexion', 'peak', `${d(C.elbowAng(Wt))}`);
set('Arm opening', 'setup', `Upper arm ${d(fromUp(Wb))} from square to the chest (open)`); set('Arm opening', 'peak', `${d(fromUp(Wt))} (over the upper chest)`);
set('Tempo', 'setup', 'Both arms open 0.5 s'); set('Tempo', 'peak', '1.2 s up, 0.5 s squeeze, 1.8 s down, each arm in turn');
console.log(`${meta.exercise.name}: wrote ${L.write(ex)}\n  costs ${path.map((k) => r1(k.pose.__cost))} elbow ${elbowR.map(r1)}\n  ${JSON.stringify({ floor: rep.floor, slide: rep.slide, lines: rep.lines, gap: rep.handleGap, hb: rep.handleBody, jump: rep.jump })}\n  bench ${sw.bodyBench} ${JSON.stringify(sw.bodyBenchAt)}`);
