// Swimmer Kick over Sandbag: lying
// face down with the hips on a sandbag (src/gear/b7-29-sandbag.js, drawn on a stability_ball prop with params.shape
// 'sandbag_b729'), forearms on the floor under the shoulders (hands planted), trunk level. The straight legs flutter up and
// down in small alternating kicks from the hips (about 10 degrees above and below the line), toes pointed, like a swimmer's
// kick; four kicks per leg per loop. The sandbag lifts the hips so the legs can kick below the body line. Prone pose:
// gear-g3attach proneLie on the bag top. Bilateral, alternating.
const F = require('./families/b7-29');
const { L, V, r1, clone, H } = F;
const G = require('./families/gear-g3attach');

const BH = 17, BL = 55, BD = 28;   // sandbag height, length (across the body) and depth (along the body), cm
const meta = F.meta({
  id: 'swimmer-kick-over-sandbag', name: 'Swimmer Kick over Sandbag', url: '',
  aliases: ['Prone flutter kicks over a sandbag', 'Sandbag-supported swimmer kicks', 'Prone hip extension flutter'],
  bodyPart: 'Hips (glutes)', secondary: ['Thighs (hamstrings)', 'Lower back (erector spinae)'], equipment: ['Sandbag', 'Exercise mat'],
  difficulty: 'Beginner', mechanics: 'Isolation (alternating hip extension)', plane: 'Sagittal', laterality: 'Bilateral, alternating', side: 'bilateral',
  muscles: { target: ['glute_max*'], synergist: ['hamstrings*', 'spinal_extensors*'], stabilizer: ['core', 'quads*', 'ant_deltoid*', 'triceps*'] },
  notes: { 'glute_max*': 'Drive each straight leg up from the hip; prone hip extension recruits gluteus maximus (Macadam 2019).', 'hamstrings*': 'Assist hip extension and help hold the legs straight.', 'spinal_extensors*': 'Hold the trunk level and the legs up (Kim 2014).', core: 'Keeps the pelvis on the bag and the low back from arching.', 'quads*': 'Keep the knees straight.', 'ant_deltoid*': 'Prop the chest up on the forearms.', 'triceps*': 'Press the forearms into the floor.' },
  breathing: ['Breathe steadily and evenly through the kicks.', 'About 0.5 s per kick'],
  rx: ['2-3', '20-30 s of kicks (or 16-24 kicks)', 'about 0.5 s per kick', '2-3 times a week', 'Longer sets, then light ankle weights'],
  phases: [['setup', 'On the sandbag', 0, 0.6, 'natural', 0.3, 'Lie face down with the hips on a sandbag, forearms on the floor under the shoulders, legs long behind you.'],
    ['kick', 'Flutter kicks', 0.6, 4.6, 'natural', 1, 'Kick the straight legs up and down in small, quick alternating kicks from the hips; toes pointed.'],
    ['reset', 'Reset', 4.6, 5.2, 'natural', 0.3, 'Bring the legs together level with the body and keep going.']],
  mistakes: [['Bending the knees to kick', 'Kick from the hips with long legs.'], ['Arching the low back', 'Keep the hips heavy on the bag; small kicks.'], ['Lifting the head', 'Keep the neck long, eyes down.']],
  kin: [['Hip extension', 'Small alternating kicks, about 10 degrees above and below the body line (clinical opinion; Macadam 2019)', ['macadam2019']], ['Sandbag', 'Under the hips, lifting them so the legs can kick below the line (clinical opinion)'], ['Knee', 'Straight (clinical opinion)'], ['Tempo', 'About 0.5 s per kick (clinical opinion)']],
  sources: ['macadam2019', 'kim2014'],
  safety: { cautions: ['Low back pain: smaller kicks or a lower bag.'], modify: ['A folded towel or cushion instead of the sandbag.'], regressions: ['Single-leg kicks, one at a time.', 'Prone leg lifts on the floor.'], progressions: ['Longer sets.', 'Light ankle weights.'] },
  camera: 'side', planted: ['arm_r', 'arm_l'], still: ['pelvis'],
});

let p = G.proneLie({ y0: BH, rest: ['pelvis'], knee: 3, ankle: -45, neck: -6 });
const W0 = L.fk(p);
const contacts = ['r', 'l'].map((s) => H.handC(s, [-0.2, -1, s === 'r' ? 0.5 : -0.5]));
const HAND = { r: [r1(W0.shoulder_r.p[0] + 24), 2.7, 14], l: [r1(W0.shoulder_r.p[0] + 24), 2.7, -14] };
p.ch.sc_r = { protract: 6, elevate: 4 }; p.ch.sc_l = { protract: 6, elevate: 4 };
const GUESS = (s) => [{ [`shoulder_${s}`]: { plane: 90, elev: 95, axial: 0 }, [`elbow_${s}`]: { flex: 90 }, [`wrist_${s}`]: { pron: 90, flex: 0, dev: 0 } }, { [`shoulder_${s}`]: { plane: 80, elev: 90, axial: -60 }, [`elbow_${s}`]: { flex: 90 }, [`wrist_${s}`]: { pron: 0, flex: 0, dev: 0 } }];
for (const s of ['r', 'l']) { p = H.fitArm(p, s, contacts.find((c) => c.id === `arm_${s}`), HAND[s], GUESS(s)); delete p.__cost; }
p.ik = { arm_r: { target: HAND.r.slice(), weight: 1 }, arm_l: { target: HAND.l.slice(), weight: 1 } };
const base = p, Wb = L.fk(base, contacts);
const H0 = r1(base.ch.hip_r.flex - 7), AMP = 10;
for (const s of ['r', 'l']) base.ch[`hip_${s}`].flex = H0;
const kick = (fr) => { const q = clone(base); q.ch.hip_r = Object.assign({}, base.ch.hip_r, { flex: r1(H0 - AMP * fr) }); q.ch.hip_l = Object.assign({}, base.ch.hip_l, { flex: r1(H0 + AMP * fr) }); return q; };
const poses = { line: base, rUp: kick(1), lUp: kick(-1) };
const kf = [['line', 0], ['line', 0.6]];
for (let i = 0; i < 4; i++) { const t0 = 0.6 + i; kf.push(['rUp', t0 + 0.25], ['lUp', t0 + 0.75]); }
kf.push(['line', 4.6], ['line', 5.2]);
const ex = H.module_(meta, contacts, poses, F.keys(kf));
const hipX = Wb.hip_r.p[0];
const bag = { id: 'sandbag', kind: 'stability_ball', center: [r1(hipX), 0, 0], size: [BL, BH, BD], color: '#4b5233', params: { shape: 'sandbag_b729' } };
ex.props = [F.MAT(r1(hipX + 25), 190, 70), bag];
// body vs bag: elliptical cross-section (x semi-axis BD/2, y semi-axis BH/2, centre y BH/2) under the pelvis
const bagGap = (W) => { let m = 1e9; for (const id of ['pelvis', 'abdomen', 'buttock_r', 'buttock_l', 'thigh_r', 'thigh_l', 'quad_r', 'quad_l']) { const g = F.R.shapeWorld(W, F.rig.shapes.find((x) => x.id === id) || F.rig.shapes.find((x) => x.id === id.replace(/_[rl]$/, ''))); const pts = g.kind === 'capsule' ? [0, 0.25, 0.5, 0.75, 1].map((t) => [V.add(g.a, V.scale(V.sub(g.b, g.a), t)), g.r[0] + (g.r[1] - g.r[0]) * t]) : [[g.c, Math.min(...g.axes.map(V.len))]];
  for (const [c, r] of pts) { const dx = (c[0] - hipX) / (BD / 2); if (Math.abs(dx) >= 1) continue; const top = BH / 2 + (BH / 2) * Math.sqrt(1 - dx * dx); m = Math.min(m, c[1] - r - top); } } return m; };
const rep = F.CA.scan(ex, { feet: (W) => Math.min(H.bottomOf(W, 'foot_r'), H.bottomOf(W, 'foot_l')), bag: bagGap });
const Wu = L.fk(poses.rUp, contacts);
const set = H.setKin(ex);
set('Hip extension', 'setup', `Legs in line (hip ${H0}°)`); set('Hip extension', 'peak', `±${AMP}° alternating (feet ${r1(rep.feet[0])}-${r1(rep.feet[1])} cm off the floor)`);
set('Sandbag', 'setup', `${BH} cm high under the hips; trunk level on the forearms`); set('Sandbag', 'peak', 'Hips stay on the bag');
set('Knee', 'setup', `≈${base.ch.knee_r.flex}°`); set('Knee', 'peak', 'Straight');
set('Tempo', 'setup', 'Legs level 0.6 s'); set('Tempo', 'peak', 'Four kicks per leg in 4 s');
F.finish(ex, rep, { extra: [rep.feet[0] < 0.5 && `feet hit the floor ${rep.feet[0]}`, rep.bag[0] < -1.5 && `body into the sandbag ${rep.bag[0]}`] });
console.log('  arms', JSON.stringify([base.ch.shoulder_r, base.ch.elbow_r, base.ch.wrist_r]), 'elbow y', r1(Wb.elbow_r.p[1]), 'bag gap', rep.bag);
