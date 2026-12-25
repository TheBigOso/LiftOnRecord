// Cable Seated Cross Arm Twist:
// seated on a mat side-on to a cable tower, the pulley set at chest height on the
// athlete's right. Knees bent, feet flat (planted), trunk tall and leaning back a little. Both hands hold one D-handle
// together, one hand over the other, the arms long in front of the chest. The ribs and shoulders turn away from the tower
// (to the left) through the spine, mostly thoracic, with the hands staying in front of the breastbone; pause, then turn
// back under control against the cable. Pelvis still. Built from the band seated twist (author-band-seated-twist.js: same
// seat, feet, trunk and hand path) with the band and its rack upright replaced by a cable tower whose pulley sits where the
// band was tied, and a two-hand D-handle (cable 'handle' attachment held by both hands). Authored right (the player
// mirrors it). Family build/families/b8-29.js.
const L = require('./lib');
const EQ = require('./families/equip');
const F = require('./families/b8-29');
const meta = F.meta('band-seated-twist', {
  id: 'cable-seated-cross-arm-twist', name: 'Cable Seated Cross Arm Twist', url: '',
  aliases: ['Cable seated torso twist', 'Seated cable rotation', 'Cable seated Russian twist (arms long)'],
  exercise: { equipment: ['Cable machine (pulley at chest height when seated)', 'D-handle', 'Exercise mat (optional)'] },
  cues: [
    'Sit side-on to the cable tower with the pulley at chest height on your right; knees bent, feet flat, trunk tall and leaning back slightly. Hold the D-handle with both hands, one over the other, arms long in front of the chest.',
    'Breathe out and turn the ribs and shoulders away from the tower, hands staying in front of the breastbone.',
    'Pause at the end of the turn; hips and feet stay still.',
    'Breathe in and turn back toward the tower slowly, resisting the cable.',
    'Stop facing forward with the arms long and repeat; switch sides after the set.',
  ],
  mistakes: [['Swinging the arms instead of turning the trunk', 'Keep the hands in front of the chest; the ribs do the turning.'], ['Rocking the pelvis or lifting the feet', 'Keep the hips and feet planted.'], ['Slouching', 'Sit tall with a long spine.'], ['Letting the cable pull you back fast', 'Control the return.']],
});
const k = meta.exercise.kinematics.find((x) => x.measure === 'Hands'); if (k) { k.norm = 'Both hands on one handle, one over the other, arms long in front of the chest (common coaching)'; k.sources = []; }
meta.exercise.safety.cautions = meta.exercise.safety.cautions.map((c) => c.replace(/the cable and the anchor/gi, 'the cable and the handle clip').replace(/band/gi, 'cable').replace(/rack upright|upright/gi, 'tower'));
require('fs').writeFileSync(require('path').join(__dirname, 'meta/cable-seated-cross-arm-twist.json'), JSON.stringify(require('./clean-meta')(meta), null, 1));
const ex = F.rebaseFrom('band-seated-twist', meta);
const band = ex.props.find((p) => p.kind === 'band'), A = band.anchor.slice();
ex.props = [ex.props.find((p) => p.kind === 'mat'), EQ.cableTower(A, { offset: [0, 8], height: 200 }), { id: 'handle', kind: 'cable', attachment: 'handle', anchor: A, attach: { joint: 'wrist_r', with: 'wrist_l' } }];
const r = (k) => ex.exercise.kinematics.find((x) => x.measure === k);
if (r('Hands')) r('Hands').setup = r('Hands').setup.replace(/handle tied/, 'pulley');
const out = JSON.stringify(ex.exercise.kinematics); if (/band/i.test(out)) for (const x of ex.exercise.kinematics) { x.setup = x.setup.replace(/band tied/gi, 'pulley').replace(/band/gi, 'cable'); x.peak = x.peak.replace(/band/gi, 'cable'); }
F.finishVariant(ex, 'Cable Seated Cross Arm Twist', { cableSkip: /^(hand|thumb|forearm)_/ });
