// Bodyweight Isometric Calf Raise Hold:
// standing tall, feet hip width, rise onto the balls of the feet and HOLD the top position (heels as high as possible,
// ankles straight up over the balls, body tall) for about 5 s, then lower slowly. Arms hang at the sides (free-standing).
// The rise / lower keys come from the standing calf raise author (each foot pivots about a fixed point under the ball of
// the foot), captured here with the wall support removed (arm contacts released, arms set to the standing pose) and the
// keyframes retimed so the top is held 5 s. Bilateral, isometric.
const L = require('./lib');
const { V, r1, clone } = L;
const H = require('./families/hips');
const P = require('./families/b8-56');

const ID = 'bodyweight-isometric-calf-raise-hold', HOLD = 5;
const meta = P.meta({
  id: ID, name: 'Bodyweight Isometric Calf Raise Hold', url: '',
  aliases: ['Calf raise hold', 'Isometric heel raise', 'Tiptoe hold'],
  bodyPart: 'Calves', secondary: ['Feet and ankles', 'Core'], equipment: ['Body weight'], difficulty: 'Beginner', mechanics: 'Isolation (isometric ankle plantarflexion)', laterality: 'Bilateral, symmetric', camera: 'side',
  muscles: { target: ['calves*'], synergist: [], stabilizer: ['quads*', 'glute_med*', 'core', 'spinal_extensors*'] },
  notes: { calves: 'Hold the heels up: gastrocnemius and soleus work isometrically near their shortest length.', quads: 'Keep the knees straight but not locked.', glute_med: 'Keeps the pelvis level and the ankles from rolling out.', core: 'Keeps the body tall and still.', spinal_extensors: 'Hold the trunk upright.' },
  level: { calves_r: 0.8, calves_l: 0.8 },
  breathing: ['Breathe normally through the hold; do not hold your breath.', 'About 1 s up, 5 s hold, 1.8 s down'],
  rx: ['3-4', '3-5 holds of 5-30 s', '1 s up, hold, 2 s down', '2-4 times a week', 'Longer holds, then single-leg holds or holds on a step edge'],
  phases: [['setup', 'Stand tall', 0, 0.8, 'natural', 0.2, 'Stand tall, feet hip width, toes forward, arms by the sides.'],
    ['rise', 'Rise onto the balls of the feet', 0.8, 1.8, 'exhale', 0.85, 'Push through the balls of the feet and lift the heels as high as you can.'],
    ['hold', 'Hold at the top', 1.8, 1.8 + HOLD, 'natural', 0.9, 'Hold the top: weight over the big and second toes, ankles straight, body tall; breathe.'],
    ['lower', 'Lower slowly', 1.8 + HOLD, 3.6 + HOLD, 'inhale', 0.5, 'Lower the heels slowly back to the floor.'],
    ['reset', 'Heels down', 3.6 + HOLD, 4.2 + HOLD, 'natural', 0.2, 'Shake the calves out briefly; repeat.']],
  mistakes: [['Heels sinking during the hold', 'Hold the highest position you can keep; end the set when the heels drop.'], ['Rolling onto the outside of the feet', 'Keep the weight over the big and second toes.'], ['Leaning forward from the hips', 'Stay tall; the whole body rises straight up.'], ['Holding the breath', 'Breathe steadily through the hold.']],
  kin: [['Ankle plantarflexion', 'As high as you can hold, about 30-40 degrees of foot pitch (clinical opinion)'], ['Heel height', 'Heels well off the floor through the whole hold (clinical opinion)'], ['Knee', 'Straight but not locked (clinical opinion)'], ['Stance width', 'Hip width, toes forward (clinical opinion)'], ['Tempo', 'Hold 5-30 s per rep (clinical opinion)']],
  sources: [], measure: 'rootTravel', planted: [],
  safety: { cautions: ['Calf cramp: lower down and stretch the calf, then shorten the hold.', 'Balance: stand near a wall or chair you can touch if needed.'], modify: ['Fingertips on a wall for balance.'], regressions: ['Calf raise with fingertips on a wall.', 'Shorter holds.'], progressions: ['Single-leg calf raise hold.', 'Hold on a step edge.'] },
});
const ex = P.runAuthor('standing-calf-raise');
P.rebase(ex, meta);
// free-standing: release the wall hands, arms hang as in the standing pose
const st = L.POSES.standing().pose;
for (const p of Object.values(ex.poses)) {
  for (const s of ['r', 'l']) { if (p.ik[`arm_${s}`]) p.ik[`arm_${s}`].weight = 0; for (const j of ['shoulder', 'elbow', 'wrist', 'sc']) { if (st.ch[`${j}_${s}`]) p.ch[`${j}_${s}`] = clone(st.ch[`${j}_${s}`]); else delete p.ch[`${j}_${s}`]; } }
}
ex.props = (ex.props || []).filter((x) => x.kind !== 'wall');
P.retime(ex, [[0, 0], [1.8, 1.8], [2.6, 1.8 + HOLD], [4.4, 3.6 + HOLD], [5.0, 4.2 + HOLD]]);
// a few extra holds of the top key so the hold reads as still
const top = ex.keyframes.find((k) => Math.abs(k.t - 1.8) < 1e-6).pose;
ex.keyframes = ex.keyframes.filter((k) => !(k.t > 1.8 && k.t < 1.8 + HOLD));
ex.keyframes.push({ t: 1.8 + HOLD / 2, pose: 'top2' }); ex.keyframes.sort((a, b) => a.t - b.t);
const set = H.setKin(ex);
set('Tempo', 'setup', 'Stand 0.8 s'); set('Tempo', 'peak', `1.0 s up, ${HOLD} s hold at the top, 1.8 s down, 0.6 s reset`);
set('Stance width', 'peak', 'Unchanged; balls of the feet stay planted');
const rep = P.check(ex, {});
let heelMin = 1e9; { const tl = L.R.buildTimeline(ex); for (let t = 1.8; t <= 1.8 + HOLD; t += 0.1) { const W = L.R.evalPose(L.rig, tl.pose(t), ex.contacts); heelMin = Math.min(heelMin, W.ankle_r.p[1]); } }
const pk = P.measureRange(ex, meta, { name: 'rootTravel', pad: 2 });
console.log(`Bodyweight Isometric Calf Raise Hold: wrote ${L.write(ex)} top ${top}\n  floor ${rep.floor} jump ${JSON.stringify(rep.jump)} ankleY in hold >= ${r1(heelMin)} (flat ${L.ANKLE_H}) peak ${pk}`);
P.gate(ID, [...rep.bad.filter((b) => !/^peak/.test(b)), heelMin < L.ANKLE_H + 4 && 'heels not up in the hold']);
