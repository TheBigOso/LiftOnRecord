// Cable Single Arm Bear Fly: a bear hold beside a low pulley
// on the right: on the left hand (planted under the shoulder) and the balls of both feet, knees bent about 90 degrees and
// hovering a few cm off the floor, back flat and about level (b7-04 bearBase: arm and leg contacts). The right hand holds
// a D-handle (cable attachment 'handle', palm facing in) on the cable from the low pulley out to the right. From the arm
// open out to the side (a little below level, elbow nearly straight) the arm sweeps down and in along a hugging arc,
// the elbow bending and the forearm turning in, until the hand is under the chest, pauses, and opens back out under control, while the hips and shoulders stay
// square and the knees stay hovering (anti-rotation core work on top of the fly). authoredSide 'right' (the player
// mirrors it). Family b7-04.js.
const L = require('./lib');
const { V, r1, clone } = L;
const H = require('./families/hips');
const EQ = require('./families/equip');
const C = require('./families/eq-cable');
const B = require('./families/b5-cablepull');
const M = require('./families/b7-04');

const ID = 'cable-single-arm-bear-fly';
const meta = M.meta({
  id: ID, name: 'Cable Single Arm Bear Fly', aliases: ['Bear hold one-arm cable fly', 'Single-arm cable fly in a bear plank', 'Bear crawl hold cable chest fly'],
  ref: M.gv(22136, 'cable-single-arm-bear-fly-male', 'Cable Single Arm Bear Fly'),
  bodyPart: 'Chest', secondary: ['Waist (core, obliques)', 'Shoulders (front deltoid)'], difficulty: 'Advanced', mechanics: 'Isolation for the chest (horizontal adduction) with an anti-rotation core hold', plane: 'Transverse',
  laterality: 'Unilateral', side: 'right', equipment: ['Cable machine (low pulley)', 'D-handle', 'Mat (optional)'],
  muscles: { target: ['pec_r', 'core'], synergist: ['ant_deltoid_r', 'obliques*', 'biceps_r'], stabilizer: ['serratus*', 'triceps_l', 'pec_l', 'quads*', 'hip_flexors*', 'glute_med*', 'forearm_flexors_r'], lengthened: ['pec_r'] },
  notes: { pec_r: 'Prime mover: sweeps the arm down and in under the chest.', core: 'Holds the flat back and stops the hips sagging or twisting with one arm off the floor.', obliques: 'Resist the trunk rotating toward the cable.', ant_deltoid_r: 'Helps bring the arm in.', biceps_r: 'Bends the elbow through the hug.', serratus: 'Keeps the shoulder blades on the ribcage (the support arm pushes the floor away).', triceps_l: 'Keeps the support arm straight.', pec_l: 'Steadies the support shoulder.', quads: 'Hold the knees bent and hovering.', hip_flexors: 'Hold the hips at 90 degrees.', glute_med: 'Keep the pelvis level.', forearm_flexors_r: 'Grip the handle.' },
  breathing: ['Breathe out as the arm sweeps in, breathe in as it opens; keep the brace.', 'About 1.3 s in, short squeeze, about 2 s out'],
  rx: ['2-3', '6-10 per side', '1.3-0.4-2-0.5 (in-squeeze-out-stretch, seconds)', '1-2 times a week', 'Add reps, then load; keep the hips still'],
  sources: ['saeterbakken2012', 'welsch2005'],
  phases: M.PULL([
    'Get into a bear hold beside the low pulley: left hand under the shoulder, knees under the hips hovering a few cm off the floor, back flat; the right hand holds the handle with the arm open out to the side.',
    'Breathe out; sweep the right arm down and in, hugging, until the hand is under the chest; keep the hips square.',
    'Squeeze the chest with the hand under the chest; knees still hovering.',
    'Breathe in and let the arm open back out to the side under control.',
    'Hold the bear with the arm open, then sweep in again.',
  ], { labels: ['Arm open', 'Sweep in', 'Hand under the chest', 'Open under control', 'Stretch'] }),
  mistakes: [['Hips rotating toward the working arm', 'Keep the hips and shoulders square to the floor.'], ['Knees touching down', 'Keep them hovering a few cm off the floor.'], ['Hips piking up or sagging', 'Keep the back flat and about level.'], ['Pulling the elbow back into a row', 'Sweep the arm in toward the midline, as if hugging.']],
  kin: [['Support', 'Left hand under the shoulder, knees bent about 90 degrees and hovering (clinical opinion)'], ['Elbow flexion', 'From nearly straight (open) to about 80-100 degrees under the chest, a hugging arc (clinical opinion)'], ['Arm path', 'From open out to the side to under the chest (clinical opinion; fly mechanics, Welsch 2005)', ['welsch2005']], ['Trunk', 'Flat and square; one-sided loading raises core activity (Saeterbakken 2012)', ['saeterbakken2012']]],
  safety: { cautions: ['Stop if sharp pain, numbness or tingling occurs.', 'Wrist discomfort on the support hand: use a fist or a handle on the floor.', 'Use a light load; the hold limits the weight, not the chest.'], modify: ['Knees down on the mat (quadruped) instead of hovering.'], regressions: ['Quadruped (knees down) single-arm fly.', 'Standing single-arm cable fly.'], progressions: ['Pause 2 s with the hand under the chest.', 'Slower 3 s opening.'] },
  camera: 'threeQuarter', planted: ['arm_l', 'leg_r', 'leg_l'], measure: 'rootTravel',
  guides: [{ id: 'handPath', kind: 'path', joint: 'wrist_r', from: 0.5, to: 1.8, label: 'Hand sweeps in under the chest' }],
});

const ENV = (k, d) => +(process.env[k] ?? d);
const bear = M.bearBase(), contacts = bear.contacts;
const base = clone(bear.pose);
const S = L.fk(base, contacts).shoulder_r.p;
// arm path: the upper arm sweeps from out to the side (a little below level) to down beside the chest while the elbow
// bends and the forearm turns in toward the midline (a hugging arc), so the hand stays clear of the floor (the shoulder is
// only about 53 cm up, so a long-arm arc straight down would reach the floor).
const U0 = V.norm([0.1, -ENV('U0D', 0.45), 0.89]), U1 = V.norm([ENV('U1X', 0.3), -ENV('U1D', 0.85), ENV('U1Z', 0.42)]);
// forearm: swings about the vertical from pointing out (yaw 10) through forward (90) to in across the body, pitched down
const Y0 = ENV('Y0', 10), Y1 = ENV('Y1', 160), P0 = ENV('P0', -35), P1 = ENV('P1', -28);
const fore = (k) => { const y = (Y0 + (Y1 - Y0) * k) * Math.PI / 180, pp = (P0 + (P1 - P0) * k) * Math.PI / 180; return [Math.cos(pp) * Math.sin(y), Math.sin(pp), Math.cos(pp) * Math.cos(y)]; };
const BP = require('./families/b5-bandpull');
const keys = [], err = [];
let g = { plane: 57, elev: 110, axial: -21, pron: 88, flex: 80 }; // solved from the closed end back (one branch)
const NK = 12;
const Eat = (k) => V.add(S, V.scale(BP.slerp(U0, U1, k), L.UA)), Gat = (k) => V.add(Eat(k), V.scale(fore(k), L.FA + ENV('GO', 7.5)));
for (let i = NK; i >= 0; i--) {
  const k = i / NK, E = Eat(k), G = Gat(k);
  // palm leading the hand along its path (fly), square to the forearm
  const tg = V.norm(V.sub(Gat(Math.min(1, k + 0.02)), Gat(Math.max(0, k - 0.02)))), fk_ = fore(k), palm = V.norm(V.sub(tg, V.scale(fk_, V.dot(tg, fk_))));
  const flex = r1(V.angle(BP.slerp(U0, U1, k), fk_));
  const q = C.armR(base, contacts, { flex, grip: G, elbow: E, wElbow: 2, palm, wPalm: 2, wFlex: ENV('WF', 1), wDev: 0.5, guess: { ...g, flex }, wAxial: 0.01, axialRef: g.axial });
  err[i] = q.__err; g = C.guessOf(q); delete q.__err; keys[i] = q;
}
const poses = {}, names = [], N = keys.length - 1;
keys.forEach((q, i) => { const nm = i === 0 ? 'start' : i === N ? 'end' : `k${i}`; poses[nm] = q; names.push(nm); });
poses.startHold = clone(poses.start); poses.endHold = clone(poses.end);
const keyframes = B.pullFrames(meta, names, { go: 'pull', hold: 'squeeze', back: 'return', rest: 'reset' });
const ex = H.module_(meta, contacts, poses, keyframes);
const ANCHOR = [r1(S[0] + ENV('AX', 0)), 12, r1(S[2] + ENV('AZ', 85))];
ex.props = [EQ.cableTower(ANCHOR, { offset: [0, 12] }), M.handle(ANCHOR)];
let hb = { d: 1e9 }, gripLow = 1e9, gap = 1e9;
const { rep, fail } = M.check(ID, ex, { planted: ['arm_l', 'leg_r', 'leg_l'], lines: [{ anchor: ANCHOR, side: 'r' }], measure: 'rootTravel', probe: (W) => {
  const c = M.gripClear(W, 'r', ['chest', 'pecs_r', 'pecs_l', 'ribcage', 'abdomen', 'head', 'jaw', 'forearm_l', 'upperarm_l', 'hand_l']); if (c.d < hb.d) hb = c;
  gripLow = Math.min(gripLow, EQ.gripPoint(W, 'r').p[1]);
} });
if (hb.d < 0) fail(`handle into the body ${JSON.stringify(hb)}`);
if (gripLow < 5) fail(`handle near the floor ${gripLow.toFixed(1)}`);
if (bear.info.wrist > 0.1) fail(`support hand off its target ${bear.info.wrist}`);

const Wo = L.fk(poses.start, contacts), Wc = L.fk(poses.end, contacts), set = H.setKin(ex), d = M.d;
set('Support', 'setup', `Left hand planted, knees ${d(bear.info.knee)} and ${r1(bear.info.kneeY - 5)} cm off the floor, back about level`); set('Support', 'peak', 'Unchanged');
set('Elbow flexion', 'setup', `${d(C.elbowAng(Wo))} (arm open)`); set('Elbow flexion', 'peak', `${d(C.elbowAng(Wc))}`);
set('Arm path', 'setup', `Arm open, hand ${Math.round(EQ.gripPoint(Wo, 'r').p[2])} cm out from the midline`); set('Arm path', 'peak', `Hand under the chest, ${Math.round(EQ.gripPoint(Wc, 'r').p[1])} cm off the floor`);
set('Trunk', 'setup', `Pelvis ${r1(bear.info.hipY)} cm, shoulders ${r1(bear.info.shY)} cm high`); set('Trunk', 'peak', 'Unchanged, square');
console.log(`${meta.exercise.name}: wrote ${L.write(ex)}\n  bear ${JSON.stringify(bear.info)} err ${JSON.stringify(err)} anchor ${ANCHOR}\n  ${JSON.stringify(rep)}\n  hb ${JSON.stringify(hb)} gripLow ${gripLow.toFixed(1)}`);
