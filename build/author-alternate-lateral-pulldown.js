// Alternate Lateral Pulldown:
// an alternating one-arm lat pulldown. Seated on a box under a high pulley, feet flat and
// planted, a D-handle in each hand on the one cable. One arm at a time: the right elbow drives down to the side of the ribs
// as the right hand comes down to just outside the shoulder and turns to a neutral grip, while the left arm stays long
// overhead holding its handle; the right arm returns under control, then the left arm does the same. Built on the dual-handle
// pulldown (author-cable-dual-handle-lat-pulldown.js): same seat, pulley, arm path and timing per rep, with the resting arm
// held at its start position (build/families/b8-29.js alternate). Bilateral (alternating).
const F = require('./families/b8-29');
const meta = F.altMeta(F.meta('cable-dual-handle-lat-pulldown', {
  id: 'alternate-lateral-pulldown', name: 'Alternate Lateral Pulldown', url: '',
  aliases: ['Alternating lat pulldown', 'Alternating single-arm cable pulldown', 'Alternate arm lat pulldown'],
  exercise: { laterality: 'Bilateral (alternating)' },
  cues: [
    'Sit tall under the high pulley, feet flat; one D-handle in each hand, hands close together overhead, palms forward, arms long.',
    'Breathe out; set the right shoulder blade down, then drive the right elbow down to the side while the left arm stays long overhead.',
    'Right hand just outside the shoulder at chest height, palm facing in, chest up; trunk square.',
    'Breathe in and let the right handle rise back up under control; then pull with the left arm the same way.',
    'Let the shoulder blade lift for a full stretch at the top before each pull.',
  ],
  mistakes: [['Twisting the trunk toward the working arm', 'Keep both shoulders square to the pulley.'], ['Letting the resting arm drop', 'Keep the resting arm long and the handle overhead.'], ['Leaning far back', 'Small lean only; pull with the elbow.'], ['Shrugging the working shoulder', 'Set the shoulder blade down before each pull.']],
}));
meta.exercise.muscles.stabilizer = [...new Set([...(meta.exercise.muscles.stabilizer || []), 'obliques_r', 'obliques_l'])];
for (const s of ['r', 'l']) if (!meta.activation[`obliques_${s}`]) meta.activation[`obliques_${s}`] = [[0, 0.15], [meta.timeline.duration, 0.15]];
meta.exercise.muscleNotes = Object.assign({}, meta.exercise.muscleNotes, { obliques_r: 'Keep the trunk square against the one-arm pull.', obliques_l: 'Keep the trunk square against the one-arm pull.' });
meta.guides = [{ id: 'handPath', kind: 'path', joint: 'wrist_r', from: 0.5, to: 1.8, label: 'Right hand down to the shoulder' }];
require('fs').writeFileSync(require('path').join(__dirname, 'meta/alternate-lateral-pulldown.json'), JSON.stringify(require('./clean-meta')(meta), null, 1));
const ex = F.rebaseFrom('cable-dual-handle-lat-pulldown', meta);
const base = F.read('cable-dual-handle-lat-pulldown'); ex.timeline = base.timeline; ex.activation = require('./meta/cable-dual-handle-lat-pulldown.json').activation;
F.alternate(ex);
ex.timeline = Object.assign({}, ex.timeline, { phases: meta.timeline.phases }); ex.activation = meta.activation; ex.guides = meta.guides;
F.K9.setKin(ex, 'Tempo', 'peak', `${ex.timeline.duration} s per pair: one full rep right, then one left`);
F.finishVariant(ex, 'Alternate Lateral Pulldown', { measurePad: 3 });
