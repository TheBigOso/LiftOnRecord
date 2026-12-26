// Cable Lying Shrug:
// lying on the back on a mat, legs long, feet toward a low pulley. A straight cable bar is held
// overhand with straight arms over the hips, hands a little wider than the shoulders; the cable runs from the bar over
// the legs to the pulley. From the shoulders drawn down toward the feet by the cable, the athlete shrugs them up toward
// the ears (scapular elevation) without bending the elbows, holds, and lets them back down under control. The arms
// are re-solved at each key (C.armR, left mirrored) so the bar rides with the shoulder girdle at a constant grip width. Bilateral.
const L = require('./lib');
const { V, r1, clone } = L;
const H = require('./families/hips');
const C = require('./families/eq-cable');
const EQ = require('./families/equip');
const CA = require('./families/core-a');
const B5 = require('./families/b5-bandcore');
const X = require('./families/b6-08');
const B7 = require('./families/b7-03');
const ID = 'cable-lying-shrug';
const ENV = (k, d) => +(process.env[k] ?? d);
const meta = B7.meta({
  id: ID, name: 'Cable Lying Shrug', url: B7.gv(ID, 21844), aliases: ['Supine cable shrug', 'Lying cable bar shrug', 'Cable shrug lying on the floor'],
  bodyPart: 'Back (upper trapezius)', secondary: ['Neck', 'Forearms (grip)'], equipment: ['Cable machine (low pulley)', 'Straight bar', 'Mat'], difficulty: 'Beginner',
  mechanics: 'Isolation (scapular elevation)', plane: 'Frontal',
  muscles: { target: ['upper_traps*'], synergist: ['rhomboids_midtrap*'], stabilizer: ['forearm_flexors*', 'triceps*', 'core'] },
  notes: { upper_traps: 'Lift the shoulder blades toward the ears against the cable.', rhomboids_midtrap: 'Help lift and hold the shoulder blades.', forearm_flexors: 'Hold the bar.', triceps: 'Keep the elbows straight.', core: 'Keeps the trunk still on the mat.' },
  breathing: ['Breathe out as you shrug, in as the shoulders go back down.', 'About 1 s up, 1.5 s down'],
  rx: ['3', '12-15', '1 s up, 1 s hold, 1.5 s down', '2 times a week', 'More load; then longer holds at the top'],
  phases: [['setup', 'Shoulders down', 0, 0.6, 'inhale', 0.3, 'Lie on the back, feet toward the low pulley; hold the bar overhand over the hips with straight arms, shoulders drawn down by the cable.'],
    ['lift', 'Shrug', 0.6, 1.6, 'exhale', 1, 'Shrug the shoulders straight up toward the ears; keep the elbows straight.'],
    ['hold', 'Hold', 1.6, 2.4, 'hold', 1, 'Hold the shrug for a moment.'],
    ['lower', 'Lower', 2.4, 3.9, 'inhale', 0.5, 'Let the shoulders slide back down under control.'],
    ['reset', 'Reset', 3.9, 4.3, 'natural', 0.3, 'Full stretch with the shoulders down.']],
  mistakes: [['Bending the elbows', 'Keep the arms straight; the shoulders do the work.'], ['Rolling the shoulders', 'Move straight up and down.'], ['Lifting the head off the mat', 'Keep the head and neck relaxed on the mat.'], ['Too much load (no range)', 'Use a load that allows a full shrug.']],
  kin: [['Scapular elevation', 'Shrugs train the upper trapezius through scapular elevation (Andersen et al. 2010)', ['andersen2010']], ['Bar travel', 'A few centimetres toward the head (common coaching)'], ['Arms', 'Elbows straight (common coaching)'], ['Cable', 'The cable runs over the legs to the low pulley'], ['Tempo', 'About 1 s up, brief hold, 1.5 s down (clinical opinion)']],
  sources: ['andersen2010'],
  safety: { cautions: ['Neck pain: lighten the load and shorten the range.'], modify: ['Lighter load.', 'Shorter hold.'], regressions: ['Band shrug.'], progressions: ['Dumbbell shrug.', 'Barbell shrug.'] },
  camera: 'side', planted: [], measure: 'hipFlexion',
});
const B = CA.lie({ kneeFlex: 0 }), contacts = [];
const P0 = clone(B.pose);
for (const s of ['r', 'l']) { P0.ch[`hip_${s}`] = Object.assign({}, P0.ch[`hip_${s}`], { abd: 6 }); }
const W0 = L.fk(P0), S0 = W0.shoulder_r.p;
const HALF = ENV('HALF', 26), ELEV = ENV('EL', 22), REACH = L.reach(4) + 7;
const G = [r1(S0[0] + Math.sqrt(REACH * REACH - (HALF - S0[2]) ** 2) * Math.cos(ELEV * Math.PI / 180)), r1(S0[1] + Math.sqrt(REACH * REACH - (HALF - S0[2]) ** 2) * Math.sin(ELEV * Math.PI / 180)), HALF];
const DOWN = -6, UP = ENV('UP', 26), FS = [0, 0.1, 0.2, 0.3, 0.4, 0.5, 0.6, 0.7, 0.8, 0.9, 1], poses = {}, errs = [];
const ease = (u) => u * u * (3 - 2 * u);
let guess = { plane: 85, elev: 20, axial: 0, pron: 0, flex: 4 };
FS.forEach((f, i) => {
  const el = r1(DOWN + (UP - DOWN) * ease(f)), q = clone(P0);
  q.ch.sc_r = { protract: 0, elevate: el }; q.ch.sc_l = { protract: 0, elevate: el };
  const Sk = L.fk(q).shoulder_r.p, g = [r1(G[0] + Sk[0] - S0[0]), r1(G[1] + Sk[1] - S0[1]), HALF]; // the bar rides with the shoulders
  const spec = () => ({ grip: g, palm: V.norm([0.15, -1, 0]), axis: [0, 0, 1], wPalm: 2, guess });
  let p = B5.armSide(q, contacts, 'r', spec); errs.push(p.__err); p = B5.armSide(p, contacts, 'l', spec); delete p.__err;
  guess = C.guessOf(p); poses[`k${i}`] = p;
});
const NK = FS.length - 1, KN = FS.map((f, i) => `k${i}`);
poses.hold = clone(poses[`k${NK}`]);
const ph = Object.fromEntries(meta.timeline.phases.map((q) => [q.id, q])), D = meta.timeline.duration;
const seg = (t0, t1, names) => names.map((n, i) => ({ t: +(t0 + ((t1 - t0) * i) / (names.length - 1)).toFixed(3), pose: n }));
const keyframes = [{ t: 0, pose: 'k0' }, ...seg(ph.lift.start, ph.lift.end, KN), { t: ph.hold.end, pose: 'hold' }, ...seg(ph.lower.start, ph.lower.end, ['hold', ...KN.slice(0, -1).reverse()]).slice(1), { t: D, pose: 'k0' }];
const ex = H.module_(meta, contacts, poses, keyframes);
const Wt = L.fk(poses[`k${NK}`]), Wb = L.fk(poses.k0), bar0 = EQ.barAt(Wb), bar1 = EQ.barAt(Wt);
const ANCHOR = [r1(W0.toe_r.p[0] + 30), ENV('AY', 26), 0];
ex.props = [{ id: 'mat', kind: 'mat', center: [-10, 0, 0], size: [190, 1, 70] }, EQ.cableTower(ANCHOR, { offset: [8, 0] }), X.barProp(ANCHOR, 120)];
const rep = C.scan(ex, { planted: [], line: (W) => [ANCHOR, EQ.attachPoint(W, { two: true })] });
C.gate(ID, rep, { minLine: 1 });
C.limits(poses);
let barClr = { d: 1e9 };
for (const n of Object.keys(poses)) { const c = EQ.segmentClear(L.fk(poses[n]), V.add(EQ.barAt(L.fk(poses[n])).c, [0, 0, 60]), V.sub(EQ.barAt(L.fk(poses[n])).c, [0, 0, 60]), 1.5, { skip: /^(hand|thumb|forearm)_/ }); if (c.d < barClr.d) barClr = { d: +c.d.toFixed(2), id: c.id, n }; }
if (barClr.d < 0.5) { console.error(`FAIL ${ID}: bar into the body ${JSON.stringify(barClr)}`); process.exitCode = 1; }
ex.checks.measure = { name: 'hipFlexion', min: -6, max: 6 };
const set = H.setKin(ex);
set('Scapular elevation', 'setup', `Shoulder girdle drawn down (elevation ${DOWN}°)`); set('Scapular elevation', 'peak', `Shrugged up (elevation ${UP}°), shoulder joints ${r1(Wb.shoulder_r.p[0] - Wt.shoulder_r.p[0])} cm toward the head`);
set('Bar travel', 'setup', `Bar ${Math.round(bar0.c[1])} cm above the floor over the hips, hands ${Math.round(bar0.width)} cm apart`); set('Bar travel', 'peak', `${r1(V.len(V.sub(bar1.c, bar0.c)))} cm toward the head; grip unchanged`);
set('Arms', 'setup', `Elbows ${Math.round(C.elbowAng(Wb))}°`); set('Arms', 'peak', 'Unchanged (straight)');
set('Cable', 'setup', `Low pulley ${ANCHOR[1]} cm up beyond the feet`); set('Cable', 'peak', `At least ${rep.line.d} cm clear of the legs`);
set('Tempo', 'setup', 'Pause 0.6 s with the shoulders down'); set('Tempo', 'peak', '1 s up, 0.8 s hold, 1.5 s down');
console.log(`Cable Lying Shrug: wrote ${L.write(ex)}\n  G ${G} err ${JSON.stringify(errs)} bar ${JSON.stringify(barClr)}\n  ${JSON.stringify(rep)}`);
