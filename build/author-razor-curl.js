// Razor Curl: a Nordic-style
// hamstring curl with the hips hinged. Kneeling on a floor pad with the ankles hooked under a padded roller, arms crossed
// on the chest, start with the knees bent about 90 degrees and the hips flexed so the trunk leans well forward. Extend
// the knees and hips together, lowering the body toward a nearly straight line low over the floor, then curl back up with
// the hamstrings into the hinged start (knee flexion and hip extension combined, Contreras' razor curl). Built by the
// razor() copy of g3-benches nordic (b8-26.js): shins planted, the body turns about the knees. Bilateral.
const M = require('./families/b8-26');
const meta = M.metaFrom('nordic-hamstring-curl', {
  id: 'razor-curl', name: 'Razor Curl', url: '',
  aliases: ['Razor hamstring curl', 'Hinged Nordic curl', 'Floor razor curl'],
  bodyPart: 'Thighs (hamstrings)', difficulty: 'Advanced', mechanics: 'Compound (knee flexion with hip extension, ankles anchored)',
  labels: { setup: 'Kneel, hips hinged', lower: 'Extend knees and hips', bottom: 'Low line', curl: 'Curl back to the hinge', reset: 'Hinged start' },
  cues: {
    setup: 'Kneel on the pad with the ankles under the roller, arms crossed, hips bent so the trunk leans well forward.',
    lower: 'Breathe in and slowly straighten the knees and hips together, lowering the body toward one long line.',
    bottom: 'Hold the lowest point you can control, body nearly straight.',
    curl: 'Breathe out and curl back up with the hamstrings, letting the hips bend back into the hinge.',
    reset: 'Reset in the hinged start; repeat.',
  },
  mistakes: [['Dropping fast', 'Lower as slowly as you can control.'], ['Only bending at the knees', 'Let the hips open as the knees straighten, and fold back in on the way up.'], ['Ankles lifting', 'Anchor the ankles firmly.'], ['Arching the lower back', 'Brace the abs; move at the hips and knees, not the spine.']],
  kin: { 'Knee flexion': 'From about 90 degrees to about 35-45 degrees at the bottom (clinical opinion)', 'Body line': 'Trunk from leaning forward to a long line low over the floor (geometry)', Hip: ['Hip', 'From well flexed at the start to nearly straight at the bottom (clinical opinion)'] },
  safety: { regressions: ['Band-assisted razor curl.', 'Assisted inverse leg curl.'], progressions: ['Nordic Hamstring Curl.', 'Slower lowering.'] },
});
module.exports = { ex: M.razor(meta, { bench: 'floor', k0: 90, h0: +(process.env.H0 || 75), kmin: +(process.env.KMIN || 40), h1: 12, assistRow: ['Anchor', 'Ankles hooked under the padded roller at the end of the pad', 'Ankles stay fixed; the body turns about the knees'] }) };
