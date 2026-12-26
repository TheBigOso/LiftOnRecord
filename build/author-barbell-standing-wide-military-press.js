// Barbell Standing Wide Military Press:
// the standing strict press with a wide overhand grip (78 cm between the handle centres,
// well outside the shoulders, forearms angled out at the bottom): feet hip width and planted, knees straight, glutes
// and trunk braced. The bar starts at the front of the shoulders, is pressed past the face
// (chin back a little) to straight arms overhead with the bar over the shoulders and mid-foot, held 0.4 s, and lowered
// under control to the front of the shoulders. No leg drive. Press path from author-barbell-half-kneeling-shoulders-press.js
// on a standing base (build/families/b8-15-press.js). Bilateral.
const L = require('./lib');
const { r1 } = L;
const H = require('./families/hips');
const BB = require('./families/barbell');
const M8 = require('./families/b8-15');
const PR = require('./families/b8-15-press');
const ID = 'barbell-standing-wide-military-press';
const meta = M8.derive({
  id: ID, base: 'barbell-half-kneeling-shoulders-press', name: 'Barbell Standing Wide Military Press', url: M8.gv(2960, ID),
  aliases: ['Wide-grip standing barbell press', 'Wide-grip military press', 'Wide-grip overhead press'],
  equipment: ['Barbell'], secondaryBodyParts: ['Arms (triceps)', 'Upper back (trapezius)', 'Core'],
  cues: ['Bar at the front of the shoulders with a wide overhand grip, hands well outside the shoulders. Feet hip width, knees straight, glutes squeezed and trunk braced.', 'Pull the chin back a little and press the bar straight up past the face; head comes through once the bar passes the forehead. No leg drive.', 'Arms straight, bar over the shoulders and mid-foot, ribs down, no backward lean.', null, null],
  mistakes: [['Leaning back to finish the press', 'Squeeze the glutes and keep the ribs down; lighten the bar.'], ['Using the legs (a push press)', 'Knees stay straight; the arms and shoulders do the work.'], ['Pressing the bar out in front', 'Bar close to the face, finishing over the shoulders and mid-foot.'], ['Grip so wide the shoulders pinch at the bottom', 'Bring the hands in until the bottom position is pain-free; stop the bar at the chin if needed.']],
  kin: { Stance: { norm: 'Standing, feet about hip width, knees straight; no leg drive (common coaching)' }, 'Bar path': { norm: 'Wide grip: shorter bar travel, the lateral deltoid works harder and the triceps less than with a shoulder-width grip; close to the face, finishing over the shoulders (clinical opinion; Saeterbakken 2013 for the press set-up)' } },
  safety: { cautions: ['Take the bar from a rack at shoulder height or clean it with a light load.', 'A very wide grip stresses the front of the shoulder at the bottom: keep the range pain-free.', 'Do not arch the lower back to finish the press.', 'Stop if sharp pain, numbness, tingling or giving-way occurs.', 'Muscle glow colours and activation curves are illustrative, not measured EMG.'], modify: ['Shoulder pain: narrower grip or a neutral-grip dumbbell press in a pain-free range.'], regressions: ['Shoulder-width standing barbell press.', 'Seated dumbbell press.'], progressions: ['Heavier bar.', 'Snatch-grip push press.'] },
  prescription: { load: 'Barbell load is user-chosen; leave about 2-3 reps in reserve (RPE 7-8).', progression: 'Add 1-2.5 kg when every rep locks out without leaning back.' },
  muscles: { stabilizer: ['core', 'obliques_r', 'obliques_l', 'glute_max_r', 'glute_max_l', 'spinal_extensors_r', 'spinal_extensors_l', 'forearm_flexors_r', 'forearm_flexors_l'] },
  act: { glute_max_l: [0.1, 0.3] }, actRef: 'glute_max_r',
  replace: [[/half-kneeling base/g, 'standing base'], [/the half-kneeling/g, 'the standing'], [/Half-kneeling/g, 'Standing']],
});
const r = PR.press(meta, { GW: +(process.env.GW ?? 78), bot: [13, 5], elbow0: [0.3, -0.6, 0.75] });
const { ex, sw, head, Wb, Wt, humElev, barC, path, GW } = r;
const set = H.setKin(ex), d = (v) => `≈${Math.round(v)}°`;
set('Stance', 'setup', `Standing, feet hip width, knees ${d(H.kneeOf(Wb, 'r'))}`); set('Stance', 'peak', 'Unchanged (no leg drive)');
set('Shoulder elevation', 'setup', `${d(humElev(Wb))} with the bar at the front of the shoulders`); set('Shoulder elevation', 'peak', `${d(humElev(Wt))} overhead`);
set('Elbow flexion', 'setup', d(BB.elbowOf(Wb, 'r'))); set('Elbow flexion', 'peak', `${d(BB.elbowOf(Wt, 'r'))} (arms straight)`);
set('Bar path', 'setup', `Front of the shoulders, ${GW} cm wide overhand grip`); set('Bar path', 'peak', `Over the shoulder joints at the top (${r1(barC(Wt)[0] - Wt.shoulder_r.p[0])} cm in front of them); ${r1(head.d)} cm or more from the face`);
set('Tempo', 'setup', `Brace ${r.tS} s at the shoulders`); set('Tempo', 'peak', `${r1(r.tU - r.tS)} s up, ${r1(r.tH - r.tU)} s at the top, ${r1(r.tL - r.tH)} s down`);
ex.checks.measure = { name: 'rootTravel', min: 0, max: 2 };
console.log(`${meta.exercise.name}: wrote ${L.write(ex)}\n  sweep ${JSON.stringify(sw)} head ${JSON.stringify(head)} grip ${path.worst.toFixed(2)} keys ${path.length} top elbow ${BB.elbowOf(Wt, 'r').toFixed(0)} hum ${humElev(Wt).toFixed(0)}`);
M8.fail(ID, r.bad);
