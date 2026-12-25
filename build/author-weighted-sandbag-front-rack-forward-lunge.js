// Weighted Sandbag Front Rack Forward Lunge:
// a 60 cm sandbag held in the front rack, cradled on the forearms against the upper chest, elbows
// down and in front, hands gripping its underside. Take a long step forward with the right foot (heel first, the left
// heel rolling up onto its ball), lower until the front knee is about 90 degrees and the back knee is just above the
// floor, push back off the front foot to standing. The left foot never leaves the floor. Built on lunge.js through
// build/families/b7-33.js lungeSpecs (the forward half of author-barbell-forward-backward-lunge.js); both arms are solved
// onto grip points fixed in the trunk frame (constant grip width). Sandbag drawn by src/gear/b7-33-heavy.js.
// Authored right leg stepping (the player mirrors).
const L = require('./lib');
const { V, r1, clone } = L;
const { makeFamily } = require('./families/lunge');
const H = require('./families/b7-33');

const m = H.meta({
  id: 'weighted-sandbag-front-rack-forward-lunge', name: 'Weighted Sandbag Front Rack Forward Lunge', url: '',
  aliases: ['Sandbag front rack lunge', 'Sandbag forward lunge', 'Front-loaded sandbag lunge'],
  bodyPart: 'Thighs (quadriceps)', secondary: ['Hips (glutes)', 'Core', 'Upper back'], equipment: ['Sandbag'], difficulty: 'Intermediate',
  mechanics: 'Compound (hip, knee and ankle)', plane: 'Sagittal', laterality: 'Unilateral, alternating', side: 'right',
  load: 'Choose a sandbag you can hold high on the chest for the whole set; the load is user-chosen.',
  muscles: { target: ['quads*', 'glute_max*'], synergist: ['hamstrings*', 'adductors*', 'calves*'], stabilizer: ['glute_med*', 'core', 'spinal_extensors*', 'biceps*', 'ant_deltoid*', 'upper_traps*', 'rhomboids_midtrap*'] },
  notes: { quads: 'The front knee extensors brake the landing and the lowering and push back; the forward lunge loads the knee more than the reverse lunge (PMC4641539).', glute_max: 'Front-leg hip extensor at the bottom and on the push back (Park 2016).',
    spinal_extensors: 'Hold the trunk upright against the load in front of the chest.', biceps: 'Keep the elbows bent to cradle the bag.', rhomboids_midtrap: 'Keep the upper back tall so the bag stays high.' },
  breathing: ['Inhale and brace as you step and lower, exhale as you push back.', 'About 0.6 s step, 1.4 s down with a short pause, 1.2 s push back'],
  rx: ['2-3', '6-10 per leg', 'Controlled step and lowering, strong push back', '2-3 times a week', 'Heavier sandbag or walking lunges. The load is user-chosen.'],
  phases: [['setup', 'Sandbag in the front rack', 0, 0.6, 'natural', 0.2, 'Stand tall, sandbag high on the chest, elbows down and in front.'],
    ['step', 'Step forward', 0.6, 1.4, 'inhale', 0.5, 'Take a long step forward and land heel first.'],
    ['lower', 'Lower', 1.4, 2.7, 'inhale', 0.8, 'Lower until the front knee is about 90 degrees and the back knee is just above the floor.'],
    ['push', 'Push back to standing', 2.7, 4.2, 'exhale', 0.95, 'Drive through the front heel and step back in.'],
    ['reset', 'Reset', 4.2, 5.0, 'natural', 0.2, 'Stand tall with the bag high; alternate legs.']],
  mistakes: [['Bag sliding down the chest', 'Keep the elbows up in front and the upper back tall.'], ['Short step (front heel lifts)', 'Step long enough that the front shin stays near vertical.'],
    ['Trunk folding forward', 'Brace and keep the chest up under the bag.'], ['Front knee caving inward', 'Keep the front knee over the 2nd-3rd toe.']],
  kin: [['Step length', 'About one leg length (Song 2023)', ['song2023']], ['Front knee flexion', 'About 90 degrees at the bottom (clinical opinion)', []], ['Back knee', 'Just above the floor (clinical opinion)', []],
    ['Sandbag', 'High on the chest, elbows in front (common coaching)', []], ['Trunk inclination', 'Upright to slightly forward (Farrokhi 2008)', ['farrokhi2008']], ['Tempo', 'Controlled (clinical opinion)', []]],
  sources: ['lunge2015', 'park2016', 'song2023', 'farrokhi2008'],
  safety: { modify: ['Knee pain: switch to the reverse lunge, which loads the knee less (PMC4641539).', 'Balance concerns: shorten the step.'], regressions: ['Bodyweight forward lunge.', 'Sandbag front rack split squat.'], progressions: ['Heavier sandbag.', 'Walking lunges.'] },
  camera: 'side', cameraOver: { side: { yaw: 0, pitch: 6, label: 'Side' } },
  guides: [{ id: 'kneeAngle', kind: 'jointAngle', joint: 'knee_r', normBand: [85, 100], label: 'Front knee about 90' }],
  planted: ['leg_l', 'ball_l'], still: [], measure: 'kneeFlexion',
});

const F = makeFamily({ toe: 6, half: 9 });
const { S } = H.lungeSpecs(F);
const FW = +(process.env.FW ?? 30), UP = +(process.env.UP ?? -20), HW = +(process.env.HW ?? 13), BAG = { up: +(process.env.BU ?? 10), back: +(process.env.BB ?? 5) };
let guessR = null, guessL = null, worst = 0;
function rack(p0) {
  const p = clone(p0); p.ch.sc_r = { protract: 6, elevate: 4 }; p.ch.sc_l = clone(p.ch.sc_r);
  const W = L.fk(p, F.contacts), T = H.trunkFrame(W);
  const palm = (s) => H.unit(V.add(V.scale(T.up, 0.8), V.scale(T.fwd, -0.35)));
  let q = H.armTo(p, 'r', H.at(T, FW, UP, HW), { thumb: T.right, palm: palm('r'), elbow: H.at(T, 14, -32, 16), wElbow: 0.4, guesses: guessR ? [guessR] : undefined, contacts: F.contacts });
  worst = Math.max(worst, q.__err); guessR = H.guessOf(q, 'r');
  q = H.armTo(q, 'l', H.at(T, FW, UP, -HW), { thumb: V.scale(T.right, -1), palm: palm('l'), elbow: H.at(T, 14, -32, -16), wElbow: 0.4, guesses: guessL ? [guessL] : undefined, contacts: F.contacts });
  worst = Math.max(worst, q.__err); guessL = H.guessOf(q, 'l');
  return q;
}
const P = (s) => rack(F.pose(clone(s)));
const poses = {};
for (const n of ['stand', 'lift', 'reach', 'up16', 'up32', 'up48', 'heel', 'ftop', 'f33', 'f66', 'fbottom', 'fsettle', 'f50', 'unload', 'dn48', 'dn32', 'dn16', 'rollDown', 'swingBack', 'preLand']) poses[n] = P(S[n]);
const keyframes = [{ t: 0, pose: 'stand' }, { t: 0.6, pose: 'stand' }, { t: 0.8, pose: 'lift' }, ...H.seqForward(1.0).map((k) => k), { t: 4.2, pose: 'preLand' }, { t: 4.35, pose: 'stand' }, { t: 5.0, pose: 'stand' }];
H.clampLimits(poses);
const ex = H.assemble(m, { contacts: F.contacts, poses, keyframes, props: [H.sandbagProp(BAG)] });
const pr = H.itemProbe((W) => H.sandbagGeom(W, BAG), /^(hand|thumb|forearm)_/);
const rep = F.report(ex), Wf = F.fk(poses.fbottom), Ws = F.fk(poses.stand);
H.kin(ex, {
  'Step length': ['Feet hip width', '80 cm forward between ankle centres'],
  'Front knee': [`${H.deg(F.kneeOf(Ws, 'r'))} standing`, `${H.deg(F.kneeOf(Wf, 'r'))} at the bottom`],
  'Back knee': ['–', `${H.deg(F.kneeOf(Wf, 'l'))}, ${r1(Wf.knee_l.p[1])} cm above the floor (knee joint centre)`],
  Sandbag: ['60 x 28 cm bag on the forearms against the upper chest', 'Stays in the rack through the lunge'],
  'Trunk inclination': [H.deg(F.trunkLean(Ws)), `${H.deg(F.trunkLean(Wf))} at the bottom`],
  Tempo: ['Stand 0.6 s', 'Step 0.65 s, 1.0 s down, 0.3 s pause, 0.75 s up, push back 0.5 s, 0.65 s reset'],
});
H.finish(ex, m, { extra: rep, probe: pr.fn });
console.log('  bag', JSON.stringify(pr.summary()), 'worst grip', worst);
const f = pr.fails(-1.5); if (worst > 1) f.push(`hands off the bag ${worst}`); if (f.length) { console.error('FAIL', f.join(' | ')); process.exitCode = 1; }
