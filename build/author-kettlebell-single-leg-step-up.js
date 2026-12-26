// Kettlebell Single Leg Step-Up:
// standing facing the end of a bench, a kettlebell in each hand hanging
// at the sides by the handles. Place the whole right foot on the bench and drive through the right heel to stand up on
// it, the left foot following without pushing; stand tall, then step the left foot down behind slowly with the right leg
// doing the lowering, and bring the right foot down. Same leg each rep (single-leg emphasis), right side authored. Built
// from the dumbbell step-up author (bench, step path, planted feet) with kettlebells in place of the dumbbells,
// the hands re-solved 6 cm further out so the hanging bells clear the thighs (build/families/b7-09.js).
const D = require('./families/b7-09');

const meta = D.mkMeta('dumbbell-step-up', {
  id: 'kettlebell-single-leg-step-up', name: 'Kettlebell Single Leg Step-Up', url: '',
  aliases: ['Kettlebell step-up', 'Double kettlebell step-up', 'Kettlebell bench step-up'],
  exercise: { equipment: ['Kettlebells (2)', 'Flat bench or box'] },
  cues: [
    'Stand tall facing the end of the bench, a kettlebell in each hand hanging at your sides.',
    'Place the whole right foot on the bench, knee over the middle of the foot.',
    'Breathe out and drive through the right heel to stand up; the left foot follows without pushing hard.',
    'Stand tall on the bench, bells hanging still at your sides.',
    'Breathe in and step the left foot down behind you slowly; the right leg does the lowering.',
    'Bring the right foot down beside the left.',
    'Reset and repeat on the same leg, then switch legs.',
  ],
  mistakes: [
    ['Pushing off the floor with the back foot', 'Let the bench leg do the work; the back foot only follows.'],
    ['Knee caving in on the bench leg', 'Keep the knee over the middle of the foot.'],
    ['Leaning far forward', 'Stay tall with a slight forward lean over the bench foot.'],
    ['Bells swinging', 'Keep the arms long and still.'],
    ['Dropping down fast', 'Lower over about 1.5-2 s.'],
  ],
  safety: { cautions: ['Use a stable bench or box that cannot tip; step up and down carefully (clinical opinion).', 'Knee pain: use a lower box (clinical opinion).'], regressions: ['Bodyweight step-up.', 'Lower box.'], progressions: ['Heavier kettlebells.', 'Higher box.', 'Slower lowering.'] },
});
const ex = D.rebase(D.runAuthor('dumbbell-step-up'), meta);
const bench = ex.props.find((p) => p.kind === 'bench');
ex.props = [bench, D.kb('r'), D.kb('l')];
// the hands hang a little further out than with dumbbells so the bells clear the thighs as the knees come up
const L = require('./lib');
const K = require('./families/b6-12');
const OUT = +(process.env.OUT ?? 6);
for (const n of Object.keys(ex.poses)) {
  let p = ex.poses[n]; const W = L.fk(p, ex.contacts);
  const tr = W.wrist_r.p, tl = W.wrist_l.p;
  const g = (s) => [p.ch[`shoulder_${s}`].plane, p.ch[`shoulder_${s}`].elev, p.ch[`shoulder_${s}`].axial];
  const wr = L.clone(p.ch.wrist_r), wl = L.clone(p.ch.wrist_l);
  p = L.armToTarget(p, [tr[0], tr[1], tr[2] + OUT], { wrist: wr, axial: p.ch.shoulder_r.axial, axialW: 0.05, guess: g('r') });
  p = K.leftTo(p, [tl[0], tl[1], tl[2] - OUT], g('l'), { wrist: wl, axial: p.ch.shoulder_l.axial, axialW: 0.05 });
  ex.poses[n] = p;
}
const box = { id: 'bench', center: bench.center, size: bench.size };
const rep = D.check(ex, { planted: ['leg_r', 'leg_l'], kbs: [{ side: 'r' }, { side: 'l' }], boxes: [box] });
D.finish(ex, rep, 'Kettlebell Single Leg Step-Up');
