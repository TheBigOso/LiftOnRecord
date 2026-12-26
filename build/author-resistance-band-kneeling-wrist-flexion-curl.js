// Resistance Band Kneeling Wrist Flexion Curl:
// kneeling on both knees (toes tucked, planted leg contacts) facing
// the side of a flat bench set crosswise, trunk leaning forward from the hips, both forearms lying across the pad with the
// palms up and the wrists just past the far edge. A band end is in each hand; each band runs down past the far edge of
// the bench to an anchor on the floor just beyond it. The forearms stay still; only the wrists move: from extension
// (hands lowered past the edge by the band) to flexion (hands curled up against the band), short squeeze, slow lower.
// Kneeling base and wrist keys from b6-05 (wristCurlModule, as author-dumbbell-over-bench-wrist-curl.js) with the
// dumbbells swapped for bands. Bilateral.
const L = require('./lib');
const { V, r1 } = L;
const H = require('./families/hips');
const W5 = require('./families/b6-05');
const B5 = require('./families/b5-bandpush');
const G = require('./families/b6-10');
const B8 = require('./families/b8-36');
const ID = 'resistance-band-kneeling-wrist-flexion-curl';
const meta = B8.meta({
  id: ID, name: 'Resistance Band Kneeling Wrist Flexion Curl', url: '',
  aliases: ['Band wrist curl over a bench', 'Kneeling band wrist curl', 'Resistance band palms-up wrist curl'],
  bodyPart: 'Forearms', secondary: [], equipment: ['Resistance band (two)', 'Flat bench'], difficulty: 'Beginner',
  mechanics: 'Isolation (wrist flexion)', plane: 'Sagittal', laterality: 'Bilateral, symmetric',
  muscles: { target: ['forearm_flexors*'], synergist: [], stabilizer: ['biceps*', 'triceps*', 'core'], lengthened: ['forearm_flexors*'] },
  notes: { forearm_flexors: 'Main movers: flex the wrists (flexor carpi radialis and ulnaris, finger flexors) against the band.', biceps: 'Hold the forearms on the pad.', triceps: 'Hold the elbows still.', core: 'Holds the forward lean.' },
  breathing: ['Breathe steadily: out as you curl, in as you lower.', 'About 1 s up, short squeeze, about 1.7 s down'],
  rx: ['2-3', '15-20', '1 s up, 0.4 s squeeze, 2 s down', '2-3 times a week', 'Heavier band'],
  phases: [['setup', 'Hands lowered', 0, 0.5, 'natural', 0.3, 'Kneel at the side of the bench, forearms across the pad, palms up, wrists just past the edge; a band end in each hand, the band running down to an anchor on the floor just beyond the bench.'],
    ['lift', 'Curl up', 0.5, 1.5, 'exhale', 1, 'Curl the hands up toward the forearms against the band; forearms stay on the pad.'],
    ['hold', 'Squeeze', 1.5, 1.9, 'hold', 1, 'Squeeze at the top.'],
    ['lower', 'Lower', 1.9, 3.6, 'inhale', 0.5, 'Lower the hands slowly past the edge into a comfortable stretch.'],
    ['reset', 'Bottom', 3.6, 4.0, 'natural', 0.3, 'Short pause with the band still taut.']],
  mistakes: [['Lifting the forearms off the pad', 'Keep the forearms pinned; only the wrists move.'], ['Short range', 'Lower fully, then curl fully.'], ['Bouncing', 'Lower over about 2 s.'], ['Gripping the band loosely', 'Hold the band firmly in the palm.']],
  kin: [['Wrist flexion/extension', 'From about 50-60 degrees of extension to about 50-60 degrees of flexion (functional wrist range, Ryu 1991)', ['ryu1991']], ['Forearm on the bench', 'Forearms supported, still (common coaching)'], ['Kneeling lean', 'Trunk leaning forward from the hips (common coaching)'], ['Band', 'Runs down from the hands to the floor; forearm training improves wrist strength (Szymanski 2004)', ['szymanski2004']], ['Tempo', 'About 1 s up, 2 s down (clinical opinion)']],
  sources: ['ryu1991', 'szymanski2004'],
  safety: { cautions: ['Wrist pain: shorten the range (clinical opinion).'], modify: ['Lighter band.'], regressions: ['Wrist curls without load.'], progressions: ['Heavier band.', 'Dumbbell over bench wrist curl.'] },
  camera: 'threeQuarter', planted: ['leg_r', 'leg_l'], measure: 'trunkFlexion',
});
const LOW = -55, HIGH = 55, mid = (f) => Math.round(LOW + (HIGH - LOW) * f);
const B = W5.kneelBase({ lean: 44.5, uaFwd: 12, palm: 'up', over: 2.5, dz: -4 });
const keys = [[0, LOW], [0.5, LOW], [1.0, mid(0.5)], [1.5, HIGH], [1.9, HIGH + 3], [2.75, mid(0.5)], [3.6, LOW], [4.0, LOW]];
const { ex, rep, W0 } = W5.wristCurlModule(meta, B, { keys, channel: 'flex', held: [], bench: B.bench });
const bench = B.bench, farX = bench.center[0] + bench.size[0] / 2;
const g0 = L.fk(B.pose, B.contacts).wrist_r.p;
const ANCHOR = [r1(Math.max(farX + 16, g0[0] + 16)), 2, r1(g0[2])];
ex.props = [bench, ...B5.bandProps({ anchor: ANCHOR, color: B5.COLOR.light })];
const band = B5.scanBands(ex, { planted: ['leg_r', 'leg_l'], skip: /^(hand|thumb)_/ });
const set = H.setKin(ex), trunk = V.angle(V.sub(W0.neck_c7.p, W0.pelvis.p), [0, 1, 0]);
set('Wrist flexion/extension', 'setup', W5.degTxt.flex(LOW)); set('Wrist flexion/extension', 'peak', `${W5.degTxt.flex(HIGH + 3)} (arc ≈${HIGH + 3 - LOW}°)`);
set('Forearm on the bench', 'setup', `Bench ${bench.size[1]} cm high, set crosswise; wrists 2.5 cm past the far edge`); set('Forearm on the bench', 'peak', `Forearm still (elbow and wrist move ${rep.drift} cm)`);
set('Kneeling lean', 'setup', `Both knees down, trunk ≈${Math.round(trunk)}° forward from vertical`); set('Kneeling lean', 'peak', 'Unchanged');
set('Band', 'setup', `From each hand down past the far edge to the floor (${ANCHOR[0] - r1(farX)} cm beyond the edge); ${band.bandLen[0]} cm`); set('Band', 'peak', `${band.bandLen[1]} cm with the wrists curled`);
set('Tempo', 'setup', 'Bottom 0.5 s'); set('Tempo', 'peak', '1 s up, 0.4 s squeeze, 1.7 s down, 0.4 s at the bottom');
ex.checks.measure = { name: 'trunkFlexion', min: Math.floor(trunk - 8), max: Math.ceil(trunk + 8) };
W5.wristCurlFinish(ex, Object.assign(rep, { body: rep.body || { d: 1 } }), meta.exercise.name, `band ${JSON.stringify(band.band)} len ${band.bandLen}`);
if (band.band.d < 0.3) { console.error(`FAIL ${ID}: band through the body`); process.exitCode = 1; }
