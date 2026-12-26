// Machine Gravitron Assisted Wide Pull-up: kneeling on the
// counterweighted lever knee pad of an assisted pull-up ("Gravitron") machine (pull-up bar for the top handles,
// lever_machine arm with the knee pad and stack), overhand grip well outside the shoulders (76 cm between the grip
// points). From a hang with the arms nearly straight the athlete sets the shoulder blades down and pulls, elbows driving
// down and out, until the chin clears the bar, then lowers under control; the knee pad rises and falls with the knees.
// Bilateral. Hands planted with arm contacts (as author-pull-up.js); family gear-g3m.js (assisted), as
// author-assisted-pull-up.js with the wide grip.
const L = require('./lib');
const { r1 } = L;
const C = require('./families/eq-cable');
const G3 = require('./families/gear-g3m');
const B7 = require('./families/b7-01');
const meta = B7.metaFrom({
  id: 'lever-gravitron-assisted-wide-pull-up', name: 'Machine Gravitron Assisted Wide Pull-up', base: 'assisted-pull-up',
  url: '',
  aliases: ['Gravitron wide-grip pull-up', 'Machine assisted wide-grip pull-up', 'Counterweight assisted wide pull-up'],
  set: { 'exercise.equipment': ['Assisted pull-up machine ("Gravitron": counterweighted knee pad, overhead handles)'] },
  cues: ['Take the overhead handles with an overhand grip well outside the shoulders and kneel on the pad; hang with the arms nearly straight.', 'Set the shoulder blades down, breathe out and pull the chest up toward the bar, elbows driving down and out to the sides.', null, null, null],
  kin: [
    ['Elbow flexion', 'From nearly straight at the bottom to well bent with the chin over the bar (clinical opinion)'],
    ['Grip', 'Pronated: overhand, about 1.5-2 times shoulder width (clinical opinion)'],
    ['Body path', 'The body rises nearly straight up; the knees ride the counterweighted pad (clinical opinion)'],
    ['Assistance', 'The counterweight under the knees takes part of body weight, so the pull is lighter than a free pull-up (clinical opinion)'],
    ['Pull-up EMG', 'Pull-up variations load the latissimus heavily (Youdas 2010)', ['youdas2010']],
    ['Tempo', 'About 1.3 s up, short pause, about 2 s down (clinical opinion)'],
  ],
});
const R = G3.assisted(meta, { GZ: 38, TILT: 6, plane: 10 });
const { set, Wh, Wt, rep, M } = R, d = G3.deg;
set('Elbow flexion', 'setup', `${d(C.elbowAng(Wh))} in the hang`); set('Elbow flexion', 'peak', `${d(C.elbowAng(Wt))} at the top`);
set('Grip', 'setup', `Overhand, grip points ${2 * R.GZ} cm apart`); set('Grip', 'peak', 'Unchanged (hands planted on the bar)');
set('Body path', 'setup', `Kneeling on the pad, knees ${d(R.poses.hang.ch.knee_r.flex)}`); set('Body path', 'peak', `Body rises ${r1(R.travel)} cm; chin ${r1(R.chin)} cm above the bar`);
set('Assistance', 'setup', `Knee pad on a lever from a pivot ${r1(Wh.knee_r.p[0] - M.toWorld(M.P.pivot)[0])} cm behind the knees`); set('Assistance', 'peak', `Lever swings ${Math.abs(R.A1)}°; pad within ${G3.offArcOf(rep)} cm of the shins`);
set('Tempo', 'setup', 'Hang 0.5 s'); set('Tempo', 'peak', '1.3 s up, 0.4 s hold, 2 s down');
G3.fillDash(R.ex);
console.log(`Machine Gravitron Assisted Wide Pull-up: wrote ${L.write(R.ex)}\n  pivot ${M.P.pivot} A1 ${R.A1} chin ${r1(R.chin)} slide ${R.slide} bar ${r1(R.barMin)}\n  ${JSON.stringify({ floor: rep.floor, arms: rep.arms, clear: rep.clear })}`);
