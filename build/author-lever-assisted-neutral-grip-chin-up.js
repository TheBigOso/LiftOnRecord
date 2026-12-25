// Machine Assisted Neutral Grip Chin-up: kneeling on the
// counterweighted lever knee pad of an assisted pull-up machine, hands on its parallel (neutral) handles at pull-up height,
// 52 cm apart, palms facing each other. From a hang with the arms nearly straight the athlete pulls, elbows travelling down
// in front of the body, until the chin rises above the handles (face between them), then lowers under control; the knee
// pad rises and falls with the knees. Bilateral. Hands planted with arm contacts; family build/families/b7-01-assist.js
// (assistedNeutral: gear-g3m.js assisted with the parallel handles of g3-benches.js cagePullup).
const L = require('./lib');
const { r1 } = L;
const C = require('./families/eq-cable');
const G3 = require('./families/gear-g3m');
const B7 = require('./families/b7-01');
const { assistedNeutral } = require('./families/b7-01-assist');
const meta = B7.metaFrom({
  id: 'lever-assisted-neutral-grip-chin-up', name: 'Machine Assisted Neutral Grip Chin-up', base: 'lever-assisted-chin-up',
  url: '',
  aliases: ['Machine assisted hammer-grip chin-up', 'Assisted parallel-grip pull-up', 'Counterweight assisted neutral-grip chin-up'],
  set: { 'exercise.equipment': ['Assisted pull-up machine (counterweighted lever knee pad, parallel neutral handles)'] },
  cues: ['Take the parallel handles with the palms facing each other and kneel on the pad; hang with the arms nearly straight.', 'Breathe out and pull the chest up between the handles, elbows travelling down in front of the body.', 'Pause with the chin above the handles and the shoulders down.', null, null],
  kin: [
    ['Elbow flexion', 'From nearly straight at the bottom to well bent with the chin over the handles (clinical opinion)'],
    ['Grip', 'Neutral: palms facing each other on parallel handles about shoulder width apart (clinical opinion)'],
    ['Body path', 'The body rises nearly straight up; the knees ride the counterweighted pad (clinical opinion)'],
    ['Assistance', 'The counterweight under the knees takes part of body weight, so the pull is lighter than a free pull-up (clinical opinion)'],
    ['Pull-up EMG', 'Pull-up and chin-up variations load the latissimus heavily; grips other than overhand add biceps (Youdas 2010)', ['youdas2010']],
    ['Tempo', 'About 1.3 s up, short pause, about 2 s down (clinical opinion)'],
  ],
});
const R = assistedNeutral(meta, { GZ: 26, TILT: 6, plane: 40 });
const { set, Wh, Wt, rep, M } = R, d = G3.deg;
set('Elbow flexion', 'setup', `${d(C.elbowAng(Wh))} in the hang`); set('Elbow flexion', 'peak', `${d(C.elbowAng(Wt))} at the top`);
set('Grip', 'setup', `Neutral handles ${2 * R.GZ} cm apart, palms facing each other`); set('Grip', 'peak', 'Unchanged (hands planted on the handles)');
set('Body path', 'setup', `Kneeling on the pad, knees ${d(R.poses.hang.ch.knee_r.flex)}`); set('Body path', 'peak', `Body rises ${r1(R.travel)} cm; chin ${r1(R.chin)} cm above the handles`);
set('Assistance', 'setup', `Knee pad on a lever from a pivot ${r1(Wh.knee_r.p[0] - M.toWorld(M.P.pivot)[0])} cm behind the knees`); set('Assistance', 'peak', `Lever swings ${Math.abs(R.A1)}°; pad within ${G3.offArcOf(rep)} cm of the shins`);
set('Tempo', 'setup', 'Hang 0.5 s'); set('Tempo', 'peak', '1.3 s up, 0.4 s hold, 2 s down');
G3.fillDash(R.ex);
console.log(`Machine Assisted Neutral Grip Chin-up: wrote ${L.write(R.ex)}\n  pivot ${M.P.pivot} A1 ${R.A1} chin ${r1(R.chin)} slide ${R.slide} bar ${r1(R.barMin)}\n  ${JSON.stringify({ floor: rep.floor, arms: rep.arms, clear: rep.clear })}`);
