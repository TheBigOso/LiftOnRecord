// Cable Lying Regular grip Curl: lying on the back
// on a mat, legs long with the feet toward a low pulley (set about 30 cm high so the cable passes over the legs). A
// straight bar (cable attachment 'bar', 50 cm) held underhand (regular curl grip) about shoulder width, 40 cm between the
// grip points. The upper arms rest on the mat along the sides of the trunk, elbows on the floor and still; from the
// forearms angled down toward the feet (bar just clear of the hips) the forearms curl the bar up and over to above the
// shoulders, then lower under control. The cable runs from the bar over the legs to the pulley. Bilateral. Family
// build/families/b8-31.js (elbow-fixed curl keys on eq-cable armR, left mirrored) on the core-a lie base (knees straight).
const L = require('./lib');
const { V, R, r1, clone } = L;
const H = require('./families/hips');
const EQ = require('./families/equip');
const C = require('./families/eq-cable');
const CA = require('./families/core-a');
const X6 = require('./families/b7-06');
const K = require('./families/b8-31');
const M = K.M;
const ID = 'cable-lying-regular-grip-curl';
const URL = '';
const meta = M.meta({
  id: ID, name: 'Cable Lying Regular grip Curl', aliases: ['Lying cable curl', 'Supine cable bar curl', 'Floor cable curl (underhand)'],
  ref: ['12135', URL, 'Cable Lying Regular grip Curl (female)', false],
  bodyPart: 'Upper Arms (biceps)', secondary: ['Forearms'], difficulty: 'Beginner',
  mechanics: 'Isolation (elbow)', plane: 'Sagittal', laterality: 'Bilateral', side: 'bilateral',
  equipment: ['Cable machine (low pulley)', 'Straight bar', 'Mat'],
  muscles: { target: ['biceps*'], synergist: ['forearm_flexors*'], stabilizer: ['forearm_extensors*', 'ant_deltoid*', 'core'] },
  notes: { biceps: 'Prime mover: bends the elbows against the cable; lying with the elbows on the floor removes any swing.', forearm_flexors: 'Grip the bar and help bend the elbows.', forearm_extensors: 'Hold the wrists straight.', ant_deltoid: 'Keeps the upper arms on the mat.', core: 'Keeps the trunk still on the mat.' },
  breathing: ['Breathe out as you curl the bar up, breathe in as you lower it.', 'About 1.2 s up, short squeeze, 2-2.5 s down'],
  rx: ['3-4', '10-15', '1.2-0.3-2.5-1 (up-squeeze-down-pause, seconds)', '1-2 times a week', 'Add reps, then one plate on the stack; slower lowering'],
  sources: ['marcolin2018', 'oliveira2009'],
  phases: [
    ['setup', 'Forearms down', 0, 0.8, 'natural', 0.3, 'Lie on your back on the mat, legs long and feet toward the low pulley; bar underhand at shoulder width, upper arms and elbows on the floor beside you, forearms angled down toward your feet.'],
    ['lift', 'Curl up', 0.8, 2.0, 'exhale', 0.9, 'Breathe out and curl the bar up and over toward your shoulders, elbows staying on the floor.'],
    ['top', 'Squeeze', 2.0, 2.3, 'hold', 1, 'Squeeze the biceps with the bar above the shoulders.'],
    ['lower', 'Lower under control', 2.3, 4.8, 'inhale', 0.6, 'Breathe in and lower slowly back toward the hips, keeping tension on the cable.'],
    ['reset', 'Pause', 4.8, 5.8, 'natural', 0.3, 'Pause with the forearms angled down, then repeat.'],
  ],
  mistakes: [['Lifting the elbows off the floor', 'Keep the upper arms and elbows resting on the mat; only the forearms move.'], ['Letting the bar crash onto the hips', 'Lower under control and stop just clear of the hips.'], ['Bending the wrists', 'Keep the wrists straight in line with the forearms.'], ['Lifting the head to watch the bar', 'Rest the head on the mat.']],
  kin: [['Elbow flexion', 'Full curl range: mean elbow range was about 117-123 degrees across curl variants (Marcolin 2018)', ['marcolin2018']], ['Upper arm', 'Resting on the floor along the trunk, so the shoulder does not move (clinical opinion); shoulder position changes biceps activity across curls (Oliveira 2009)', ['oliveira2009']], ['Grip', 'Underhand (regular curl grip), about shoulder width (clinical opinion)'], ['Cable', 'Low pulley beyond the feet, the cable over the legs (clinical opinion)'], ['Tempo', 'About 1 s up and 2-3 s down (clinical opinion)']],
  safety: { cautions: ['Stop if sharp pain in the elbow or shoulder, numbness or tingling occurs.', 'The cable load is user-chosen: pick a weight you can curl with the elbows on the floor for every rep.', 'Set the bar down onto the hips or have the stack lowered before sitting up.'], modify: ['Elbow pain at the bottom: stop the bar a little higher.'], regressions: ['Lighter load.', 'Band lying curl.'], progressions: ['Slower 3 s lowering.', 'Pause 1 s at the top.'] },
  camera: 'side', planted: [], measure: 'hipFlexion',
  guides: [{ id: 'wristPath', kind: 'path', joint: 'wrist_r', from: 0.8, to: 2.0, label: 'Forearms curl up, elbows on the floor' }],
});
const GW = 40, BAR = 50, A1 = 125, CLEAR = 1.5;
const B = CA.lie({ kneeFlex: 0 }), contacts = [];
const base = clone(B.pose);
for (const s of ['r', 'l']) { base.ch[`hip_${s}`] = Object.assign({}, base.ch[`hip_${s}`], { abd: 6 }); base.ch[`sc_${s}`] = { protract: 0, elevate: 0 }; }
const W0 = L.fk(base), S = W0.shoulder_r.p;
const ELB_Y = 5.5, EZ = GW / 2 + 1, dyE = S[1] - ELB_Y, dzE = EZ - S[2];
const E = [r1(S[0] + Math.sqrt(Math.max(1, L.UA * L.UA - dyE * dyE - dzE * dzE))), ELB_Y, EZ];
let gd = null, guess = { plane: 85, elev: 18, axial: 0, pron: 0, flex: 60 };
function solve(a, g0) {
  const fa = [Math.cos(a * R.DEG), Math.sin(a * R.DEG), 0], palm = [-Math.sin(a * R.DEG), Math.cos(a * R.DEG), 0];
  if (gd == null) { const t = C.armR(clone(base), contacts, { elbow: E, wElbow: 4, flex: 60, gripZ: GW / 2, palm, axis: [0, 0, 1], guess }); const Wt = L.fk(t); gd = V.len(V.sub(EQ.gripPoint(Wt, 'r').p, Wt.elbow_r.p)); }
  const dz = GW / 2 - E[2], rr = Math.sqrt(Math.max(1, gd * gd - dz * dz)), g = [E[0] + fa[0] * rr, E[1] + fa[1] * rr, GW / 2];
  const q = C.armR(clone(base), contacts, { elbow: E, wElbow: 4, grip: g, palm, axis: [0, 0, 1], wPalm: 2, guess: g0 || guess, axialRef: (g0 || guess).axial, wAxial: 0.004 });
  return q;
}
const barClear = (q) => { const W = L.fk(X6.mirrorArm(clone(q))), b = EQ.barAt(W); return EQ.segmentClear(W, V.add(b.c, V.scale(b.ax, BAR / 2)), V.sub(b.c, V.scale(b.ax, BAR / 2)), 1.5, { skip: /^(hand|thumb|forearm)_/ }).d; };
let lo = 5, hi = 80; for (let i = 0; i < 14; i++) { const m = (lo + hi) / 2; if (barClear(solve(m)) >= CLEAR) hi = m; else lo = m; }
const A0 = r1(hi + 0.5), FS = Array.from({ length: 15 }, (_, i) => i / 14);
let g = { plane: -60, elev: 9.3, axial: 61.4, pron: -2.5, flex: 132 }; const errs = [];
// solved from the top down so every key stays on the top key's branch (palm up, no forearm flip)
const keys = FS.slice().reverse().map((f) => { const q = solve(A0 + (A1 - A0) * f, g); errs.push(q.__err.grip); g = C.guessOf(q); return X6.mirrorArm(X6.strip(q)); }).reverse();
const Ws = L.fk(keys[0]), We = L.fk(keys[keys.length - 1]);
const ANCHOR = [r1(Math.max(W0.toe_r.p[0], W0.ankle_r.p[0]) + 45), 30, 0];
const props = [{ id: 'mat', kind: 'mat', center: [-10, 0, 0], size: [190, 0.6, 70] }, EQ.cableTower(ANCHOR, { offset: [8, 0] }), { id: 'bar', kind: 'cable', attachment: 'bar', size: [BAR, 3, 3], anchor: ANCHOR, attach: { joint: 'wrist_r', with: 'wrist_l' } }];
const ex = X6.assemble(meta, contacts, keys, props);
let bc = { d: 1e9 }, ln = { d: 1e9 };
const { rep, fail } = M.check(ID, ex, { planted: [], lines: [], measure: 'hipFlexion', checkWidth: true, probe: (W, pz, t) => {
  const b = EQ.barAt(W), c = EQ.segmentClear(W, V.add(b.c, V.scale(b.ax, BAR / 2)), V.sub(b.c, V.scale(b.ax, BAR / 2)), 1.5, { skip: /^(hand|thumb|forearm)_/ });
  if (c.d < bc.d) bc = { d: +c.d.toFixed(2), id: c.id, t: +t.toFixed(2) };
  const lc = EQ.lineClear(W, ANCHOR, b.c, 0.5, { skip: /^(hand|thumb|forearm)_/ }); if (lc.d < ln.d) ln = { d: +lc.d.toFixed(2), id: lc.id, t: +t.toFixed(2) };
} });
if (bc.d < 0.5) fail(`bar into the body ${JSON.stringify(bc)}`);
if (ln.d < 1) fail(`cable into the body ${JSON.stringify(ln)}`);
const set = H.setKin(ex), d = K.d, ea = (W) => C.elbowAng(W);
set('Elbow flexion', 'setup', `${d(ea(Ws))} (forearms angled down toward the feet, bar ${CLEAR} cm clear of the hips)`); set('Elbow flexion', 'peak', `${d(ea(We))} at the top (range ${d(ea(We) - ea(Ws))})`);
set('Upper arm', 'setup', 'On the mat beside the trunk, elbows on the floor'); set('Upper arm', 'peak', 'Unchanged');
set('Grip', 'setup', `Underhand, ${Math.round(EQ.barAt(Ws).width)} cm between the hands on a ${BAR} cm bar`); set('Grip', 'peak', `Unchanged (${rep.gripWidth.join('-')} cm)`);
set('Cable', 'setup', `Low pulley ${ANCHOR[1]} cm high, ${Math.round(ANCHOR[0] - W0.ankle_r.p[0])} cm beyond the ankles`); set('Cable', 'peak', `Clear of the legs by at least ${ln.d} cm`);
set('Tempo', 'setup', 'Pause 0.8 s'); set('Tempo', 'peak', '1.2 s up, 0.3 s squeeze, 2.5 s down');
console.log(`${meta.exercise.name}: wrote ${L.write(ex)}\n  A0 ${A0} gd ${gd.toFixed(1)} errs ${errs.map((v) => +(+v).toFixed(2))} anchor ${ANCHOR}\n  ${JSON.stringify(rep)}\n  bar ${JSON.stringify(bc)} line ${JSON.stringify(ln)}`);
