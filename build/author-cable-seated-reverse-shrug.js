// Cable Seated Reverse Shrug: seated on a box under a high
// pulley, feet flat on the floor (planted leg contacts), trunk upright with a slight lean back. A lat bar (cable
// attachment 'bar', 120 cm) held overhand a little wider than the shoulders, arms straight overhead. Without bending the
// elbows, the shoulder blades are pulled down from fully lifted (the bar drawing the shoulders up toward the ears) to fully
// depressed, so the bar travels a few cm down; then they rise under control. Also called the scapular pulldown or lat
// pulldown shrug. Bilateral (right arm solved, left mirrored). Family b7-04.js.
const L = require('./lib');
const { V, r1, clone } = L;
const H = require('./families/hips');
const EQ = require('./families/equip');
const C = require('./families/eq-cable');
const B = require('./families/b5-cablepull');
const X = require('./families/b6-08');
const M = require('./families/b7-04');

const ID = 'cable-seated-reverse-shrug';
const meta = M.meta(M.LAT_BASE({
  id: ID, name: 'Cable Seated Reverse Shrug', aliases: ['Scapular pulldown', 'Lat pulldown shrug', 'Straight-arm scapular depression'],
  ref: M.gv(17438, 'cable-seated-reverse-shrug-male', 'Cable Seated Reverse Shrug'),
  bodyPart: 'Back (lower trapezius, lats)', secondary: ['Back (lats)'], mechanics: 'Isolation (scapular depression; elbows and shoulders otherwise still)',
  equipment: ['Cable machine (high pulley)', 'Lat bar', 'Box or bench seat'],
  muscles: { target: ['lats*', 'rhomboids_midtrap*'], synergist: ['serratus*'], stabilizer: ['core', 'forearm_flexors*', 'triceps*', 'spinal_extensors*'], lengthened: ['upper_traps*'] },
  notes: { lats: 'Depresses the shoulder girdle through the upper arm.', rhomboids_midtrap: 'Lower and middle trapezius draw the shoulder blades down and back.', serratus: 'Keeps the shoulder blades on the ribcage.', upper_traps: 'Lengthens as the shoulders drop away from the ears.', forearm_flexors: 'Grip the bar.', triceps: 'Keep the elbows straight.', spinal_extensors: 'Hold the chest up.', core: 'Braces the trunk.' },
  breathing: ['Breathe out as the shoulders pull down, breathe in as they rise.', 'About 1 s down, a 1 s hold, about 1.5 s up'],
  rx: ['2-3', '10-15', '1-1-1.5-0.5 (down-hold-up-stretch, seconds)', '2-3 times a week (warm-up or scapular control work)', 'Longer holds, then more load'],
  sources: ['ekstrom2003', 'lehman2004'],
  phases: M.PULL([
    'Sit tall under the high pulley, feet flat; hold the bar overhand a little wider than the shoulders, arms straight, and let the bar lift the shoulders toward the ears.',
    'Breathe out; keeping the elbows straight, pull the shoulder blades down and slightly back so the bar comes down a few cm.',
    'Hold the shoulders down, neck long, chest up.',
    'Breathe in and let the shoulders rise slowly toward the ears.',
    'Feel the stretch across the upper back, then pull down again.',
  ], { t: [0.5, 1.0, 1.0, 1.5, 0.5], labels: ['Shoulders lifted', 'Pull the shoulders down', 'Hold', 'Rise under control', 'Stretch'] }),
  mistakes: [['Bending the elbows (turning it into a pulldown)', 'Keep the arms straight; only the shoulder blades move.'], ['Leaning back to move the bar', 'Keep the trunk still and upright.'], ['Rushing the rise', 'Let the shoulders up slowly.'], ['Too heavy a load', 'Use a load you can hold at the bottom for a second.']],
  kin: [['Shoulder blades', 'From fully elevated to depressed (clinical opinion; lower trapezius works in scapular depression, Ekstrom 2003)', ['ekstrom2003']], ['Elbow flexion', 'Straight and still (clinical opinion)'], ['Bar travel', 'A few cm only (clinical opinion)'], ['Trunk lean', 'Upright with a slight lean back, still (clinical opinion)']],
  guides: [{ id: 'shPath', kind: 'path', joint: 'shoulder_r', from: 0.5, to: 1.5, label: 'Shoulder drops' }],
}));

const HALF = 26, BAR = 120, FLEX = 6, LEAN = -6;
const base = B.seatedBox({ feet: 'floor', stance: 16, seatH: 46 });
const trunkAt = (f, k) => {
  const p = B.leanTo(base, LEAN);
  p.ch.sc_r = { protract: r1(4 - 8 * k), elevate: r1(30 - 38 * k) }; p.ch.sc_l = clone(p.ch.sc_r);
  p.ch.neck_c7 = { rot: 0, flex: 3 }; p.ch.head_c1 = { rot: 0, flex: -6 };
  return p;
};
// grips: straight arm from the shoulder, a fixed direction (up, slightly forward and out)
const R0 = L.reach(FLEX) + 7.2;
const dirG = (S) => { const dz = (HALF - S[2]) / R0, dx = 0.12; return [dx, Math.sqrt(1 - dz * dz - dx * dx), dz]; };
const W0 = L.fk(trunkAt(0, 0), base.contacts);
const gripAt = (f, k, W) => { const S = W.shoulder_r.p, g = V.add(S, V.scale(dirG(S), R0)); g[2] = HALF; return g; };
const palmAt = () => [1, 0, 0];
const { poses, err, names } = X.pullKeys2({ reverse: false, N: 8,
  contacts: base.contacts, trunkAt, guess: { plane: 40, elev: 165, axial: 0, pron: 90, flex: FLEX }, flexAt: () => FLEX,
  gripAt, palmAt, axis: [0, 0, 1], wPalm: 2,
});
const keyframes = B.pullFrames(meta, names, { go: 'pull', hold: 'squeeze', back: 'return', rest: 'reset' });

const ex = H.module_(meta, base.contacts, poses, keyframes);
const G0 = EQ.barAt(L.fk(poses.start, base.contacts)).c;
const ANCHOR = [r1(G0[0] + 2), 238, 0];
ex.props = [base.seat, EQ.cableTower(ANCHOR, { offset: [-45, 0], height: 248 }), X.barProp(ANCHOR, BAR, 'latbar')];
ex.checks.measure = { name: 'trunkFlexion', min: 0, max: 1e6 };
const ck = X.twoHandChecks(ID, ex, { anchor: ANCHOR, barLen: BAR, seat: base.seat });
const rep = ck.rep;
ex.checks.measure = { name: 'trunkFlexion', min: Math.max(0, Math.floor(ck.peak - 3)), max: Math.ceil(ck.peak + 3) };

const Wt = L.fk(poses.start, base.contacts), Wb = L.fk(poses.end, base.contacts), set = H.setKin(ex), d = M.d;
const travel = EQ.barAt(Wt).c[1] - EQ.barAt(Wb).c[1];
if (travel < 4) { console.error(`FAIL ${ID}: bar travel only ${travel.toFixed(1)} cm`); process.exitCode = 1; }
set('Shoulder blades', 'setup', `Elevated (shoulders up toward the ears)`); set('Shoulder blades', 'peak', `Depressed: the shoulder joint ${Math.round(Wt.shoulder_r.p[1] - Wb.shoulder_r.p[1])} cm lower`);
set('Elbow flexion', 'setup', `${d(C.elbowAng(Wt))} (straight)`); set('Elbow flexion', 'peak', `${d(C.elbowAng(Wb))} (unchanged)`);
set('Bar travel', 'setup', `Overhand, ${Math.round(EQ.barAt(Wt).width)} cm between the hands`); set('Bar travel', 'peak', `${Math.round(travel)} cm down`);
set('Trunk lean', 'setup', `${d(-B.trunkDeg(Wt))} back`); set('Trunk lean', 'peak', 'Unchanged');
console.log(`${meta.exercise.name}: wrote ${L.write(ex)}\n  keys ${JSON.stringify(err)}\n  ${JSON.stringify(rep)}\n  bar ${JSON.stringify(ck.barClr)} travel ${travel.toFixed(1)} peak ${ck.peak}`);
