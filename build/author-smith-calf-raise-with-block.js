// Smith Calf Raise (with block):
// standing calf raise in a Smith machine with the balls of both feet on the edge
// of a 20 cm block, the bar across the upper traps (hands 80 cm apart, elbows down). The heels sink below the block into a
// calf stretch, then rise as high as possible onto the balls of the feet, knees straight but soft; the bar rides up and
// down the rails with the body. Body motion from the step-box calf raise (author-bodyweight-calf-raise-on-a-stepbox.js:
// each foot pivots about a fixed point under its ball on the block edge), the shoulder girdle and arms set to hold a bar on
// the upper back (the arm channels of author-barbell-standing-leg-calf-raise.js, so the bar sits in the same place on the
// trunk), then turned into a Smith move: rail line fitted to the bar path and every key shifted fore-aft so the bar sits on
// it (gear-g3lower smithify, mode 'root'). Bilateral. Family build/families/b8-29.js.
const L = require('./lib');
const { R, V, r1, clone } = L;
const F = require('./families/b8-29');
const BB = require('./families/barbell');
const meta = F.meta('bodyweight-calf-raise-on-a-stepbox', {
  id: 'smith-calf-raise-with-block', name: 'Smith Calf Raise (with block)', url: '',
  aliases: ['Smith machine standing calf raise', 'Smith calf raise on a block', 'Smith machine deficit calf raise'],
  exercise: { equipment: ['Smith machine', 'Block or step (about 20 cm)'], bodyPart: 'Calves', secondaryBodyParts: ['Core'] },
  cues: [
    'Block under the bar, balls of both feet on its edge, heels free; bar on the upper traps, hands just outside the shoulders; turn the bar off the pegs and stand tall, knees straight but soft.',
    'Lower the heels slowly below the block edge; the bar comes down the rails with you.',
    'Pause in the stretch for a moment without bouncing.',
    'Push through the balls of the feet and rise as high as you can, straight up; squeeze the calves at the top.',
    'Lower under control to standing level and repeat. After the last rep, turn the bar back onto the pegs.',
  ],
  mistakes: [['Bouncing out of the stretch', 'Pause at the bottom and rise smoothly.'], ['Bending the knees to push', 'Keep the knees straight but soft; the ankles do the work.'], ['Rolling onto the little toes', 'Press through the big toe and the ball of the foot.'], ['Short range', 'Full stretch at the bottom and full rise at the top.']],
  safety: {
    cautions: ['Use a stable block that cannot slide, placed squarely under the bar.', 'Set the safety stops just under the lowest bar position before the first rep.', 'Practise turning the bar on and off the pegs with an empty bar first.', 'Keep the bar on the muscle of the upper back, never on the bones of the neck.', 'Achilles tendon pain: skip the deficit and work from level (clinical opinion).', 'Stop if sharp pain, numbness or tingling occurs.', 'Muscle glow colours and activation curves are illustrative, not measured EMG.'],
    modify: ['Smaller drop below the block.', 'Lighter load.'], regressions: ['Calf raise on the floor in the Smith machine.', 'Body-weight calf raise on a step.'], progressions: ['Heavier load in small steps.', 'Single-leg Smith calf raise on the block.'],
  },
});
meta.exercise.muscles.stabilizer = ['core', 'quads_r', 'quads_l', 'spinal_extensors_r', 'spinal_extensors_l', 'glute_med_r', 'glute_med_l'];
if (!meta.activation.spinal_extensors_r) { meta.activation.spinal_extensors_r = clone(meta.activation.core); meta.activation.spinal_extensors_l = clone(meta.activation.core); }
const sup = meta.exercise.kinematics.find((k) => k.measure === 'Support'); sup.measure = 'Bar path'; sup.norm = 'Fixed by the guide rails; the bar travels with the body as the heels rise and fall (machine design)'; sup.sources = [];
require('fs').writeFileSync(require('path').join(__dirname, 'meta/smith-calf-raise-with-block.json'), JSON.stringify(require('./clean-meta')(meta), null, 1));
// base: the step-box calf raise with the barbell arms
const base = F.read('bodyweight-calf-raise-on-a-stepbox'), bb = F.read('barbell-standing-leg-calf-raise'), arms = bb.poses[bb.keyframes[0].pose].ch;
for (const p of Object.values(base.poses)) for (const j of ['sc_r', 'sc_l', 'shoulder_r', 'shoulder_l', 'elbow_r', 'elbow_l', 'wrist_r', 'wrist_l']) p.ch[j] = clone(arms[j]);
base.props = [...base.props, BB.barbellProp()];
F.smithFrom('smith-calf-raise-with-block', base, { mode: 'root', edit: (ex, r) => {
  const tl = R.buildTimeline(ex), EQ = require('./families/equip');
  let ys = [1e9, -1e9]; for (let i = 0; i <= 200; i++) { const W = R.evalPose(L.rig, tl.pose((i / 200) * ex.timeline.duration), ex.contacts), y = EQ.barAt(W, 'bar').c[1]; ys = [Math.min(ys[0], y), Math.max(ys[1], y)]; }
  F.K9.setKin(ex, 'Bar path', 'setup', `Smith rails ${Math.abs(r.sm.incline).toFixed(1)}° from vertical`); F.K9.setKin(ex, 'Bar path', 'peak', `Bar ${r1(ys[0])} cm in the stretch to ${r1(ys[1])} cm at the top (${r1(ys[1] - ys[0])} cm)`);
  F.K9.measureRange(ex, meta, { pad: 3 });
} });
