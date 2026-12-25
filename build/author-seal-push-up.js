// Seal Push-up: the prone press-up
// ("seal"): lie face down with the hands planted a little ahead of the shoulders, elbows bent and tucked; press the hands into the floor
// and straighten the arms to lift the head and chest while the pelvis and legs stay on the mat, so the spine extends like
// a seal raising its head; hold briefly, then lower with control. Bilateral, body weight. The body is the b6-16 prone lie
// with the spine extended in steps (pelvis fixed on the mat); both palms are planted on fixed floor points (arm contacts,
// palm down, elbows back) and the FK arm channels are fitted to them (hips.js fitArm).
const L = require('./lib');
const { V, r1, clone } = L;
const H = require('./families/hips');
const P = require('./families/prone');
const F = require('./families/b7-23');
const M = require('./families/b8-65');
const X = require('./families/b6-14');
const CA = require('./families/core-a');

const ID = 'seal-push-up';
const m = M.meta({
  id: ID, name: 'Seal Push-up', url: '',
  aliases: ['Prone press-up', 'Seal press-up', 'Prone back-extension push-up', 'Cobra push-up'], bodyPart: 'Back', secondary: ['Upper Arms', 'Chest'],
  equipment: ['Body weight', 'Exercise mat (optional)'], difficulty: 'Beginner', mechanics: 'Compound (closed-chain arm press with spinal extension)', plane: 'Sagittal', camera: 'side', planted: ['arm_r', 'arm_l'],
  muscles: { target: ['spinal_extensors*', 'triceps*'], synergist: ['pec*', 'ant_deltoid*', 'serratus*'], stabilizer: ['glute_max*', 'lower_traps*', 'core'], lengthened: ['abs'] },
  notes: { spinal_extensors: 'Extend the spine as the chest rises.', triceps: 'Straighten the elbows to press the chest up.', pec: 'Help press the hands into the floor.', ant_deltoid: 'Helps hold the arms as they push.', serratus: 'Keeps the shoulder blades on the ribs.', glute_max: 'Holds the pelvis heavy on the mat (keep them gently engaged, not clenched).', lower_traps: 'Keep the shoulders down away from the ears.', core: 'Controls the lowering.', abs: 'Stretched at the top.' },
  kin: [['Spine extension', 'The chest rises with the pelvis on the mat; go only as high as is comfortable (McKenzie-style prone press-up, clinical opinion)'], ['Elbow flexion', 'From bent and tucked to straighter arms at the top; full lockout only if the back allows (clinical opinion)'], ['Pelvis', 'Stays on the mat (clinical opinion)'], ['Tempo', 'About 1.5 s up, a short hold, 1.5 s down (clinical opinion)']],
  sources: [], still: ['pelvis'], measure: 'trunkFlexion',
  breathing: ['Breathe out as you press up, in as you lower.', 'About 5 s per rep'],
  rx: ['2-3', '8-12', '1.4-1-1.6-0.4', '3-5 times a week', 'Hold longer at the top, then a fuller press'],
  phases: [
    ['setup', 'Lie face down', 0, 0.8, 'natural', 0.1, 'Lie face down, hands flat on the mat a little ahead of the shoulders, elbows tucked.'],
    ['press', 'Press up', 0.8, 2.2, 'exhale', 0.8, 'Push the floor away and straighten the arms; the chest rises, the hips stay down.'],
    ['hold', 'Hold', 2.2, 3.2, 'natural', 0.85, 'Hold tall through the chest, shoulders down, neck long.'],
    ['lower', 'Lower', 3.2, 4.8, 'inhale', 0.4, 'Bend the elbows and lower the chest slowly to the mat.'],
    ['reset', 'Relax', 4.8, 5.2, 'natural', 0.1, 'Relax, then repeat.'],
  ],
  mistakes: [['Hips lifting off the mat', 'Keep the pelvis heavy; press only as high as the hips allow.'], ['Shrugging', 'Draw the shoulders down away from the ears.'], ['Throwing the head back', 'Keep the neck long and look forward and down.'], ['Squeezing the glutes hard', 'Keep them gently engaged so the low back can extend.']],
  safety: { cautions: ['Stop if pain spreads down a leg or gets worse.', 'Low back pain that is sharp: smaller range, or forearm (sphinx) version.'], regressions: ['Sphinx (on the forearms).', 'Smaller press.'], progressions: ['Longer hold at the top.', 'Push-up.'] },
  props: [{ id: 'mat', kind: 'mat', center: [12, 0, 0], size: [200, 0.6, 160] }],
});
const Bd = F.prone();
const qArr = (q) => q.map((v) => +v.toFixed(6));
const contacts = ['r', 'l'].map((s) => Object.assign(L.handContact(s), { pole: [-1, 0.2, s === 'r' ? 0.35 : -0.35], handRot: qArr(s === 'r' ? L.handRotR : L.handRotL) }));
const SP = [-22, -18, -12];
const bodyAt = (u) => {
  const p = clone(Bd.pose);
  ['spine_l5', 'spine_t12', 'spine_t6'].forEach((j, i) => { p.ch[j] = Object.assign({}, p.ch[j], { flex: r1(SP[i] * u) }); });
  P.head(p, r1(-10 + 6 * u));
  p.ch.sc_r = { protract: r1(4 * u), elevate: r1(-2 * u) }; p.ch.sc_l = clone(p.ch.sc_r);
  return p;
};
// hand targets: a little wider than the shoulders, at the spot that gives a nearly straight arm at the top
const Wtop = L.fk(bodyAt(1)), Sh = Wtop.shoulder_r.p, armD = L.reach(+(process.env.TE || 12));
const HZ = r1(Sh[2] + 6), dy = Sh[1] - P.PALM, dx = Math.sqrt(Math.max(0, armD * armD - dy * dy - (HZ - Sh[2]) ** 2));
const HX = r1(Sh[0] + dx * (+(process.env.FW || 0.85)));
const T = { r: [HX, P.PALM, HZ], l: [HX, P.PALM, -HZ] };
function key(u) {
  let p = bodyAt(u);
  p.ik = { arm_r: { target: T.r, weight: 1 }, arm_l: { target: T.l, weight: 1 } };
  for (const s of ['r', 'l']) { p = H.fitArm(p, s, contacts.find((c) => c.id === `arm_${s}`), T[s], [{ [`shoulder_${s}`]: { plane: 60, elev: 40, axial: 0 }, [`elbow_${s}`]: { flex: 100 } }, { [`shoulder_${s}`]: { plane: 90, elev: 80, axial: 0 }, [`elbow_${s}`]: { flex: 30 } }]); delete p.__cost; }
  for (const j of Object.keys(p.ch)) for (const c in p.ch[j]) p.ch[j][c] = r1(p.ch[j][c]);
  return p;
}
const poses = { rest: key(0), u1: key(0.25), u2: key(0.5), u3: key(0.75), top: key(1), topHold: key(1.03) };
const keyframes = M.kfs([[0, 'rest'], [0.8, 'rest'], [1.15, 'u1'], [1.5, 'u2'], [1.85, 'u3'], [2.2, 'top'], [3.2, 'topHold'], [3.6, 'u3'], [4.0, 'u2'], [4.4, 'u1'], [4.8, 'rest'], [5.2, 'rest']]);
const ex = H.module_(m, contacts, poses, keyframes);
ex.props = clone(m.props);
ex.checks.plantedContacts = ['arm_r', 'arm_l']; ex.checks.stillJoints = ['pelvis'];
const pk = X.fitMeasure(ex, 'trunkFlexion');
const sw = H.loopReport(ex, { planted: ['arm_r', 'arm_l'] });
const el = (p) => { const W = L.fk(p, contacts); return 180 - V.angle(V.sub(W.shoulder_r.p, W.elbow_r.p), V.sub(W.wrist_r.p, W.elbow_r.p)); };
const Wt = L.fk(poses.top, contacts), Wr = L.fk(poses.rest, contacts);
const set = H.setKin(ex);
set('Spine extension', 'setup', 'Flat on the mat'); set('Spine extension', 'peak', `${-(SP[0] + SP[1] + SP[2])}° over three spine segments; chest ${r1(P.bottomOf(Wt, 'chest'))} cm and shoulders ${r1(Wt.shoulder_r.p[1])} cm above the mat`);
set('Elbow flexion', 'setup', `≈${Math.round(el(poses.rest))}°, elbows tucked`); set('Elbow flexion', 'peak', `≈${Math.round(el(poses.top))}° at the top`);
set('Pelvis', 'setup', 'On the mat'); set('Pelvis', 'peak', 'Unchanged (fixed)');
set('Tempo', 'setup', 'Rest 0.8 s'); set('Tempo', 'peak', '1.4 s up, 1 s hold, 1.6 s down');
console.log(`Seal Push-up: wrote ${L.write(ex)}\n  ${JSON.stringify(sw)} trunk ${pk.toFixed(1)} elbows ${r1(el(poses.rest))}/${r1(el(poses.top))} hands ${JSON.stringify(T.r)} wristErr ${r1(V.len(V.sub(Wt.wrist_r.p, T.r)))} restShoulderX ${r1(Wr.shoulder_r.p[0])}`);
X.finishChecks(ex, ID, { slide: sw.slide, floor: sw.floor });
