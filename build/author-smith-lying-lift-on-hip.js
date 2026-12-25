// Smith lying lift (on hip):
// a Smith machine glute bridge. Supine on a mat under the Smith bar, knees bent, feet flat
// and hip width (planted), the bar across the hip crease (padded) and held there with both hands overhand just outside the
// hips. The pelvis rolls up about the upper back until knees, hips and shoulders form one line, squeeze, and lowers until
// the bar settles back on the safety stops just above the hips. Built from the free-bar glute bridge
// (author-barbell-glute-bridge-hands-on-bar.js) turned into a Smith move: rail line fitted to the bar path and the arms
// re-solved at every key so the hands' midpoint sits on it (gear-g3lower smithify, mode 'arms'). Bilateral.
// Family build/families/b8-29.js.
const L = require('./lib');
const { r1 } = L;
const F = require('./families/b8-29');
const meta = F.meta('barbell-glute-bridge-hands-on-bar', {
  id: 'smith-lying-lift-on-hip', name: 'Smith lying lift (on hip)', url: '',
  aliases: ['Smith machine glute bridge', 'Smith hip lift', 'Smith machine hip bridge'],
  exercise: { equipment: ['Smith machine', 'Mat', 'Bar pad'] },
  cues: [
    'Lie on a mat under the Smith bar, knees bent, feet flat and hip width; roll the padded bar over the hip crease and hold it there with both hands just outside the hips. Set the safety stops just above the hips.',
    'Breathe out, brace and drive through the heels: lift the hips until knees, hips and shoulders form one line; the bar rides up the rails.',
    'Squeeze the glutes hard at the top without arching the lower back.',
    'Lower the hips slowly until the bar settles on the safety stops.',
    'Reset the breath and the brace; keep the feet planted.',
  ],
  mistakes: [['Arching the lower back at the top', 'Stop when the body is in one line; tuck the ribs down.'], ['Pushing through the toes', 'Drive through the heels.'], ['Bar rolling toward the belly', 'Keep it in the hip crease with the hands.'], ['Knees caving in', 'Press the knees out in line with the feet.']],
});
meta.exercise.safety.cautions.unshift('Set the safety stops just above the hips so the bar can never rest on the pelvis with the hips down; use a bar pad.');
require('fs').writeFileSync(require('path').join(__dirname, 'meta/smith-lying-lift-on-hip.json'), JSON.stringify(require('./clean-meta')(meta), null, 1));
F.smithFrom('smith-lying-lift-on-hip', F.read('barbell-glute-bridge-hands-on-bar'), { mode: 'arms', x: 1.5, fail: { barBody: -0.3 }, safetyDrop: 1, smith: { plateD: 35 } });
