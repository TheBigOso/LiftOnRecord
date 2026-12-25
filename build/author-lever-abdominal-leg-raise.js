// Machine Abdominal Leg Raise:
// lying on the back on a long
// bench pad, arms along the body on the pad, knees soft. The lower shins sit under a roller on a lever arm that pivots
// on the hip axis beside the bench (prop kind 'lever_machine', leg_extension preset re-fitted). Lift the legs against the
// roller from the pad to about vertical, finishing with a small pelvic curl, then lower under control without arching
// the back. Bilateral. Family b7-03.js leverLegRaise.
const B7 = require('./families/b7-03');
const ID = 'lever-abdominal-leg-raise';
const meta = B7.meta(B7.legRaiseSpec({
  id: ID, name: 'Machine Abdominal Leg Raise', url: B7.gv(ID, 16306), aliases: ['Machine lying leg raise', 'Lever lying leg raise', 'Selectorized leg raise'], equipment: ['Lever (lying leg raise machine)'],
  phases: B7.legRaisePhases('Lie on the pad, legs long with the roller across the lower shins, arms along the body.', 'Lift the legs against the roller to about vertical, knees soft.', 'Curl the pelvis up a little and hold.', 'Lower the legs slowly, low back flat.', 'Let the heels touch the pad.'),
}));
B7.leverLegRaise(meta, {});
