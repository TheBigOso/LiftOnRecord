// Barbell Seated Overhead Press:
// seated tall on the end of a flat 45 cm bench (no back support; b4-shoulders2 benchEnd),
// feet flat and planted, trunk braced, overhand grip just outside the shoulders (58 cm between the handle centres). The bar starts at the front of the shoulders, is pressed past the face
// (chin back a little) to straight arms overhead with the bar over the shoulders and mid-foot, held 0.4 s, and lowered
// under control to the front of the shoulders. Press path from author-barbell-half-kneeling-shoulders-press.js
// on the seated bench-end base (build/families/b8-15-press.js). Bilateral.
const L = require('./lib');
const { r1 } = L;
const H = require('./families/hips');
const BB = require('./families/barbell');
const M8 = require('./families/b8-15');
const PR = require('./families/b8-15-press');
const ID = 'barbell-seated-overhead-press';
const meta = M8.derive({
  id: ID, base: 'barbell-half-kneeling-shoulders-press', name: 'Barbell Seated Overhead Press', url: M8.gv(9221, ID),
  aliases: ['Seated barbell shoulder press', 'Seated military press', 'Seated front barbell press'],
  equipment: ['Barbell', 'Flat bench'], laterality: 'Bilateral', authoredSide: 'bilateral', secondaryBodyParts: ['Arms (triceps)', 'Upper back (trapezius)', 'Core'],
  cues: ['Sit tall on the end of the bench, feet flat and wide, trunk braced. Bar at the front of the shoulders, hands just outside them, forearms vertical.', 'Pull the chin back a little and press the bar straight up past the face; head comes through once the bar passes the forehead. ', 'Arms straight, bar over the shoulders and hips, ribs down, no backward lean.', null, null],
  mistakes: [['Leaning back to finish the press', 'Squeeze the glutes and keep the ribs down; lighten the bar.'], ['Slumping or rounding on the bench', 'Sit tall on the sit bones; brace before each rep.'], ['Pressing the bar out in front', 'Bar close to the face, finishing over the shoulders and mid-foot.'], ['Elbows flaring straight out at the bottom', 'Elbows a little in front of the bar at the start.']],
  kin: { Stance: { norm: 'Seated upright on a bench, feet flat; the seated press removes the legs and lowers the trunk-stabiliser demand (Saeterbakken 2013)', sources: ['saeterbakken2013'] } },
  safety: { cautions: ['Take the bar from a rack or have a partner hand it off at the shoulders.', 'Do not arch the lower back to finish the press.', 'Stop if sharp pain, numbness, tingling or giving-way occurs.', 'Muscle glow colours and activation curves are illustrative, not measured EMG.'], modify: ['Shoulder pain: narrower grip or a neutral-grip dumbbell press in a pain-free range.'], regressions: ['Seated dumbbell press.', 'Seated press with a back rest.'], progressions: ['Heavier bar.', 'Standing barbell press.'] },
  prescription: { load: 'Barbell load is user-chosen; leave about 2-3 reps in reserve (RPE 7-8).', progression: 'Add 1-2.5 kg when every rep locks out without leaning back.' },
  muscles: { stabilizer: ['core', 'obliques_r', 'obliques_l', 'spinal_extensors_r', 'spinal_extensors_l', 'forearm_flexors_r', 'forearm_flexors_l'] },
  notes: { core: 'Brace the trunk against arching back as the bar goes overhead; with no back rest the trunk holds itself up.', obliques_r: 'Resist side bending and rotation while seated.', obliques_l: 'Resist side bending and rotation while seated.' },
  replace: [[/half-kneeling base/g, 'seated base'], [/the half-kneeling/g, 'the seated'], [/Half-kneeling/g, 'Seated']],
});
const r = PR.press(meta, { GW: +(process.env.GW ?? 58), base: PR.seatedBase() });
const { ex, sw, head, Wb, Wt, humElev, barC, path, GW } = r;
const set = H.setKin(ex), d = (v) => `≈${Math.round(v)}°`;
set('Stance', 'setup', `Seated on the bench end, knees ${d(H.kneeOf(Wb, 'r'))}, feet flat`); set('Stance', 'peak', 'Unchanged');
set('Shoulder elevation', 'setup', `${d(humElev(Wb))} with the bar at the front of the shoulders`); set('Shoulder elevation', 'peak', `${d(humElev(Wt))} overhead`);
set('Elbow flexion', 'setup', d(BB.elbowOf(Wb, 'r'))); set('Elbow flexion', 'peak', `${d(BB.elbowOf(Wt, 'r'))} (arms straight)`);
set('Bar path', 'setup', `Front of the shoulders, ${GW} cm overhand grip`); set('Bar path', 'peak', `Over the shoulder joints at the top (${r1(barC(Wt)[0] - Wt.shoulder_r.p[0])} cm in front of them); ${r1(head.d)} cm or more from the face`);
set('Tempo', 'setup', `Brace ${r.tS} s at the shoulders`); set('Tempo', 'peak', `${r1(r.tU - r.tS)} s up, ${r1(r.tH - r.tU)} s at the top, ${r1(r.tL - r.tH)} s down`);
ex.checks.measure = { name: 'rootTravel', min: 0, max: 2 };
console.log(`${meta.exercise.name}: wrote ${L.write(ex)}\n  sweep ${JSON.stringify(sw)} head ${JSON.stringify(head)} grip ${path.worst.toFixed(2)} keys ${path.length} top elbow ${BB.elbowOf(Wt, 'r').toFixed(0)} hum ${humElev(Wt).toFixed(0)}`);
M8.fail(ID, r.bad);
