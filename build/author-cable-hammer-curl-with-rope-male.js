// Cable Hammer Curl (with rope) male: standing tall
// facing a low pulley, feet about hip width (planted leg contacts), knees soft. A rope (cable attachment 'rope') in both
// hands with a neutral (hammer) grip, palms facing each other, hands about a hand's width either side of the midline. The
// upper arms stay pinned at the sides (elbow position held: only the elbows bend) while the forearms curl the rope ends up
// from the arms a little bent (about 25 degrees, so the rope hangs clear in front of the thighs) to about 130 degrees of elbow flexion, thumbs leading and palms still facing; short squeeze,
// then lower under control. Bilateral. Family build/families/b8-31.js (hammer keys on eq-cable armR, b5-cablearms
// elbowAt) on the b3-shoulders standing base.
const L = require('./lib');
const { V, r1, clone } = L;
const H = require('./families/hips');
const F = require('./families/b3-shoulders');
const EQ = require('./families/equip');
const C = require('./families/eq-cable');
const CA = require('./families/b5-cablearms');
const X = require('./families/b6-08');
const X6 = require('./families/b7-06');
const K = require('./families/b8-31');
const M = K.M;
const ID = 'cable-hammer-curl-with-rope-male';
const meta = M.meta({
  id: ID, name: 'Cable Hammer Curl (with rope)', aliases: ['Cable rope hammer curl', 'Rope hammer curl', 'Low-pulley neutral-grip rope curl'],
  ref: ['', '', 'Cable Hammer Curl (with rope) male', false],
  bodyPart: 'Upper Arms (biceps, brachialis)', secondary: ['Forearms (brachioradialis)'], difficulty: 'Beginner',
  mechanics: 'Isolation (elbow)', plane: 'Sagittal', laterality: 'Bilateral', side: 'bilateral',
  equipment: ['Cable machine (low pulley)', 'Rope attachment'],
  muscles: { target: ['biceps*', 'forearm_flexors*'], synergist: [], stabilizer: ['ant_deltoid*', 'forearm_extensors*', 'core'] },
  notes: { biceps: 'Bends the elbow (with the brachialis underneath it).', forearm_flexors: 'The brachioradialis works hard in the neutral (hammer) grip and the fingers hold the rope (Coratella 2023 found more brachioradialis with a neutral grip).', ant_deltoid: 'Holds the upper arms still so the elbows do not swing forward.', forearm_extensors: 'Hold the wrists straight.', core: 'Keeps the trunk upright.' },
  breathing: ['Breathe out as you curl the rope up, breathe in as you lower it.', 'About 1.2 s up, short squeeze, 2-3 s down'],
  rx: ['3-4', '10-15', '1.2-0.3-2.4-0.5 (up-squeeze-down-pause, seconds)', '1-2 times a week', 'Add reps, then one plate on the stack; slower lowering'],
  sources: ['coratella2023', 'marcolin2018'],
  phases: [
    ['setup', 'Arms straight', 0, 0.5, 'natural', 0.3, 'Face the low pulley, feet hip width, knees soft; rope in both hands, palms facing each other, arms nearly straight with the rope just in front of the thighs, elbows at your sides.'],
    ['curl', 'Curl up', 0.5, 1.7, 'exhale', 0.9, 'Breathe out and curl the rope ends up toward the shoulders, thumbs leading, moving only at the elbows.'],
    ['top', 'Squeeze', 1.7, 2.0, 'hold', 1, 'Squeeze with the palms still facing; the elbows stay by your ribs.'],
    ['lower', 'Lower under control', 2.0, 4.4, 'inhale', 0.6, 'Breathe in and lower slowly until the arms are nearly straight again, keeping tension on the cable.'],
    ['reset', 'Pause', 4.4, 4.9, 'natural', 0.3, 'Brief pause with the arms straight, trunk still, then repeat.'],
  ],
  mistakes: [['Elbows drifting forward as the hands rise', 'Keep the elbows pinned to your sides; stop where the forearms can go no higher without the elbows moving.'], ['Leaning back to swing the rope up', 'Stand tall with the knees soft; lighten the stack.'], ['Turning the palms up', 'Keep the thumbs on top and the palms facing each other all the way.'], ['Letting the rope snap down', 'Lower over 2-3 s to straight arms.']],
  kin: [['Elbow flexion', 'Full range: mean elbow range was about 117-123 degrees across curl variants (Marcolin 2018)', ['marcolin2018']], ['Upper arm', 'Elbows stay near the sides; a forward swing shifts work to the front deltoid (clinical opinion)'], ['Grip', 'Neutral (hammer): the brachioradialis share rises compared with a supinated grip (Coratella 2023)', ['coratella2023']], ['Cable', 'Low pulley in front, the cable in line with the rope (clinical opinion)'], ['Tempo', 'Controlled, about 1 s up and 2-3 s down (clinical opinion)']],
  safety: { cautions: ['Stop if sharp pain in the elbow or shoulder, numbness or tingling occurs.', 'The cable load is user-chosen: pick a weight you can curl with the elbows still for every rep.'], modify: ['Elbow pain at the bottom: stop a little short of fully straight arms (clinical opinion).'], regressions: ['Lighter load.', 'Dumbbell hammer curl.', 'Band hammer curl.'], progressions: ['Slower 3 s lowering.', 'Single-arm rope hammer curl.', 'Heavier load for 8-10 reps.'] },
  camera: 'threeQuarter', planted: ['leg_r', 'leg_l'], still: ['elbow_r', 'elbow_l'], measure: 'kneeFlexion',
  guides: [{ id: 'wristPath', kind: 'path', joint: 'wrist_r', from: 0.5, to: 1.7, label: 'Forearm swings up, elbow still' }, { id: 'elbowAngle', kind: 'jointAngle', joint: 'elbow_r', normBand: [120, 145], label: 'Elbow fully bent at the top' }],
});
const UA_FWD = 4, GZ = 11;
const st = F.standing({ stance: 12, knee: 6 }), contacts = st.contacts;
const base = clone(st.pose); base.ch.neck_c7 = { rot: 0, flex: 0 }; base.ch.head_c1 = { rot: 0, flex: 4 };
const W0 = L.fk(base, contacts), E = CA.elbowAt(W0, UA_FWD);
const axisAt = (fl) => CA.palmUp(UA_FWD, fl), PALM = [0, 0, -1];
const g0 = { plane: 20, elev: 8, axial: -30, pron: 60, flex: 70 };
const m = C.armR(base, contacts, { flex: 70, elbow: E, wElbow: 4, gripZ: GZ, axis: axisAt(70), palm: PALM, wPalm: 2, guess: g0, axialRef: g0.axial, wAxial: 0.05, wDev: 0.03 });
const FLEX = [24, 40, 56, 72, 92, 112, 130];
const sol = { 70: m }, errs = { 70: m.__err };
for (const list of [FLEX.filter((f) => f > 70), FLEX.filter((f) => f < 70).reverse()]) {
  let g = C.guessOf(m);
  for (const fl of list) { const q = C.armR(base, contacts, { flex: fl, lockUA: true, gripZ: GZ, axis: axisAt(fl), palm: PALM, wPalm: 2, guess: { ...g, flex: fl }, axialRef: g.axial, wAxial: 0.05, wDev: 0.03 }); errs[fl] = q.__err; g = C.guessOf(q); sol[fl] = q; }
}
const keys = FLEX.map((fl) => X6.mirrorArm(X6.strip(clone(sol[fl]))));
const Ws = L.fk(keys[0], contacts), We = L.fk(keys[keys.length - 1], contacts);
const knot = EQ.attachPoint(Ws, { two: true, rope: true, anchor: [100, 14, 0] });
const ANCHOR = [r1(knot[0] + 50), 14, 0];
const props = [EQ.cableTower(ANCHOR, { offset: [10, 0] }), { id: 'rope', kind: 'cable', attachment: 'rope', anchor: ANCHOR, attach: { joint: 'wrist_r', with: 'wrist_l' } }];
const ex = X6.assemble(meta, contacts, keys, props);
let strand = { d: 1e9 };
const { rep, fail } = M.check(ID, ex, { lines: [], measure: 'kneeFlexion', pad: 5, probe: (W, pz, t) => { const r = CA.ropeClear(W, ANCHOR); for (const [k, c] of [['line', r.line], ['strand', r.strand]]) if (c.d < strand.d) strand = { d: +c.d.toFixed(2), id: c.id, what: k, t: +t.toFixed(2) }; } });
if (strand.d < 0.5) fail(`rope into the body ${JSON.stringify(strand)}`);
const ck = { rep: Object.assign(rep, { line: strand }), strand };
const set = H.setKin(ex), d = K.d;
set('Elbow flexion', 'setup', `${d(C.elbowAng(Ws))} (arms nearly straight)`); set('Elbow flexion', 'peak', `${d(C.elbowAng(We))} at the top (range ${d(C.elbowAng(We) - C.elbowAng(Ws))})`);
set('Upper arm', 'setup', `${UA_FWD}° forward of vertical, elbows at the sides`); set('Upper arm', 'peak', 'Unchanged (elbows held still)');
set('Grip', 'setup', `Neutral on the rope ends, ${Math.round(2 * GZ)} cm apart, palms facing`); set('Grip', 'peak', 'Unchanged (thumbs up at the top)');
set('Cable', 'setup', `Low pulley ${Math.round(ANCHOR[0] - knot[0])} cm in front of the rope, ${ANCHOR[1]} cm high`); set('Cable', 'peak', `Clear of the body by at least ${ck.rep.line.d} cm`);
set('Tempo', 'setup', 'Arms straight 0.5 s'); set('Tempo', 'peak', '1.2 s up, 0.3 s squeeze, 2.4 s down');
console.log(`${meta.exercise.name}: wrote ${L.write(ex)}\n  errs ${JSON.stringify(Object.fromEntries(Object.entries(errs).map(([k, v]) => [k, v.grip ?? v])))} anchor ${ANCHOR}\n  ${JSON.stringify(ck.rep)}\n  strand ${JSON.stringify(ck.strand)} measure ${JSON.stringify(ex.checks.measure)}`);
