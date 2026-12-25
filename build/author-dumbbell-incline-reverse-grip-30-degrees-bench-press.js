// Dumbbell Incline Reverse Grip 30 Degrees Bench Press:
// back pad at 30 degrees, seat flat, glutes in the crease, upper back and head on the pad, feet planted
// (leg contacts). A dumbbell in each hand with an underhand (supinated) grip: palms toward the face, handles across the
// body. Elbows tucked about 22 degrees from the trunk, forearms vertical; the dumbbells lower beside the lower chest and
// press back up over the shoulders. Bilateral. Same builder as the flat reverse press (family b6-04.js benchPress).
const { r1 } = require('./lib');
const F = require('./families/b6-04');
const H = require('./families/hips');
const { derive, GV } = require('./families/b8-18');
const meta = derive('dumbbell-reverse-bench-press', {
  id: 'dumbbell-incline-reverse-grip-30-degrees-bench-press', name: 'Dumbbell Incline Reverse Grip 30 Degrees Bench Press', url: GV(22793, 'dumbbell-incline-reverse-grip-30-degrees-bench-press'),
  aliases: ['Incline reverse-grip dumbbell press', 'Underhand incline dumbbell press (30 degrees)', 'Supinated low-incline dumbbell press'],
  ex: { equipment: ['Dumbbell', 'Adjustable bench (30 degrees)'] },
  cues: {
    setup: 'Set the bench to 30 degrees. Sit back into the crease, upper back and head on the pad, feet planted; dumbbells over the shoulders with an underhand grip, palms toward your face.',
    lower: 'Breathe in and lower the dumbbells toward the lower chest, elbows tight to the sides.',
    bottom: 'Dumbbells beside the lower chest, elbows close to the ribs; brief pause.',
    press: 'Breathe out and press up over the shoulders, wrists straight and stacked.',
  },
  kin: { Bench: ['Bench angle', 'Low incline of about 30 degrees: Rodríguez-Ridao 2020 found the highest upper-pectoralis activity near 30 degrees (barbell)', ['rodriguez2020']] }, addSources: ['rodriguez2020'],
  mod: (m) => { const b = m.props.find((p) => p.id === 'bench'); b.backAngle = 30; },
});
F.benchPress(meta, { angle: 30, flare: 22, dip: 12, topTilt: [0.03, 1, 0.08], axAt: F.AX.supinated, label: 'Dumbbell Incline Reverse Grip 30 Degrees Bench Press', kin: (set, m) => {
  const { W0, T } = m, d = F.d0;
  set('Bench angle', 'setup', '30° back pad, flat seat'); set('Bench angle', 'peak', 'Glutes in the crease, upper back and head on the pad');
  set('Grip', 'setup', 'Underhand: palms toward the face, handles across the body'); set('Grip', 'peak', `Unchanged; dumbbell centres ${r1(2 * m.dbB.c[2])} cm apart beside the lower chest`);
  set('Elbow flexion', 'setup', `${d(m.elbowTop)} (arms straight, not locked)`); set('Elbow flexion', 'peak', `${d(m.elbowBot)} at the bottom`);
  set('Elbow tuck', 'setup', 'Arms vertical over the shoulders'); set('Elbow tuck', 'peak', `${d(m.flare)} from the trunk at the bottom; upper arm ${d(m.dip)} below the back plane`);
  set('Knee flexion', 'setup', `${d(H.kneeOf(W0, 'r'))}, feet ${2 * m.foot[2]} cm apart`); set('Knee flexion', 'peak', 'Unchanged (feet planted)');
  set('Tempo', 'setup', `Top ${T.h} s`); set('Tempo', 'peak', `${r1(T.b - T.h)} s down, ${r1(T.p - T.b)} s pause, ${r1(T.r - T.p)} s up, ${r1(T.D - T.r)} s at the top`);
} });
