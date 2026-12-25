// Kettlebell Seated Reverse Wrist Curl:
// sitting on the end of a bench, feet planted, forearms along the
// thighs with the wrists just past the knees, a kettlebell in each hand held by the handle with the palms down
// (pronated), the bells (light, 18 cm bells) hanging from the handles; the feet are drawn back under the bench edge so the bells clear
// the shins. Lift the knuckles by extending only the wrists, pause, lower slowly
// until the hands point down. Bilateral. Built from the dumbbell reverse wrist curl author (seated base, wrist path); the
// bells are free kettlebell props that hang from the handle under gravity (src/gear/b7-09-kbfree.js), since a rigidly
// held bell would point up as the wrist extends.
const L = require('./lib');
const D = require('./families/b7-09');

const meta = D.mkMeta('dumbbell-reverse-wrist-curl', {
  id: 'kettlebell-seated-reverse-wrist-curl', name: 'Kettlebell Seated Reverse Wrist Curl', url: '',
  aliases: ['Kettlebell reverse wrist curl', 'Seated kettlebell wrist extension', 'Kettlebell palms-down wrist curl'],
  exercise: { equipment: ['Kettlebells (2)', 'Flat bench'] },
  cues: [
    'Sit on the end of the bench, forearms along the thighs, palms down, wrists just past the knees; a kettlebell hangs from each hand by the handle.',
    'Breathe out and lift the knuckles up, bending only at the wrists.',
    'Pause with the backs of the hands up; forearms stay on the thighs.',
    'Breathe in and lower slowly until the hands point down.',
    'Keep the grip firm on the handles; repeat.',
  ],
  mistakes: [
    ['Lifting the forearms off the thighs', 'Keep the forearms pressed down; only the hands move.'],
    ['Swinging the bells', 'Lift and lower slowly so the bells hang still.'],
    ['Too heavy a bell (tiny range)', 'Go lighter and use the full wrist range.'],
    ['Loose grip on the handle', 'Squeeze the handle the whole set.'],
    ['Bending the elbows to help', 'Elbows stay still; it is a wrist movement.'],
  ],
  safety: { progressions: ['Heavier kettlebells.', 'Pause at the top.'], regressions: ['Lighter kettlebells or one at a time.', 'Dumbbell reverse wrist curl.'] },
});
const ex = D.rebase(D.runAuthor('dumbbell-reverse-wrist-curl'), meta);
const bench = ex.props.find((p) => p.kind === 'bench');
ex.props = [bench, D.kbFree('kbR', { hold: 'r', bell: 18 }), D.kbFree('kbL', { hold: 'l', bell: 18 })];
// feet drawn back under the bench edge (shins slope back) so the hanging bells clear the shins
const BACK = +(process.env.BACK ?? 18);
for (const p of Object.values(ex.poses)) for (const k of ['leg_r', 'leg_l']) if (p.ik && p.ik[k]) p.ik[k].target = [L.r1(p.ik[k].target[0] - BACK), p.ik[k].target[1], p.ik[k].target[2]];
D.measureRange(ex, meta, { pad: 4 });
const rep = D.check(ex, { planted: ['leg_r', 'leg_l'], kbs: [{ free: { hold: 'r', hang: true, bell: 18 } }, { free: { hold: 'l', hang: true, bell: 18 } }], boxes: [bench] });
D.finish(ex, rep, 'Kettlebell Seated Reverse Wrist Curl');
