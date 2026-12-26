// Kettlebell Sumo Squat off Stepbox:
// standing with one foot on each of two step boxes, wide stance, toes
// turned out, one kettlebell held by the handle in both hands, arms long, the bell hanging in the gap between the boxes.
// Sit straight down, knees out over the toes, chest up, so the bell sinks between the boxes toward the level of the feet (the boxes allow a
// deeper squat without the bell touching the floor), then drive up. Bilateral. Built from the dumbbell bar-grip sumo squat
// author (wide-stance squat path, planted feet) raised onto two boxes, with a two-hand kettlebell in place of the dumbbell
// (build/families/b7-09.js).
const L = require('./lib');
const { r1 } = L;
const D = require('./families/b7-09');

const meta = D.mkMeta('dumbbell-bar-grip-sumo-squat', {
  id: 'kettlebell-sumo-squat-off-stepbox', name: 'Kettlebell Sumo Squat off Stepbox', url: '',
  aliases: ['Kettlebell deficit sumo squat', 'Kettlebell sumo squat on boxes', 'Elevated kettlebell sumo squat'],
  exercise: { equipment: ['Kettlebell', 'Two step boxes'] },
  labels: ['On the boxes, bell hanging', 'Lower', 'Bottom: bell between the boxes', 'Drive up', 'Stand, reset'],
  guideLabels: ['Sit straight down between the boxes', 'Thighs about parallel'],
  cues: [
    'Stand with one foot on each box, wide stance, toes turned out. Hold one kettlebell by the handle with both hands, arms long, the bell hanging between the boxes.',
    'Breathe in, brace, push the knees out over the toes and sit straight down; the bell sinks between the boxes.',
    'Thighs about parallel, the bell down between the boxes near the level of your feet, chest up, heels down.',
    'Squeeze the glutes and drive up; breathe out near the top.',
    'Stand tall, shoulders down, repeat.',
  ],
  mistakes: [
    ['Knees caving in', 'Push the knees out over the toes.'],
    ['Leaning forward to chase depth', 'Sit straight down with the chest up; the boxes give the depth.'],
    ['Bell hitting the boxes', 'Set the boxes far enough apart for the bell to pass.'],
    ['Heels lifting', 'Keep the whole foot on the box.'],
    ['Feet too close to the box edge', 'Stand on the middle of each box.'],
  ],
  safety: { cautions: ['Use stable boxes that cannot tip or slide; step on and off carefully (clinical opinion).', 'Knee or hip pain at depth: reduce the range (clinical opinion).'], regressions: ['Kettlebell sumo squat on the floor.'], progressions: ['Heavier kettlebell.', 'Higher boxes (more depth).'] },
});
const ex = D.rebase(D.runAuthor('dumbbell-bar-grip-sumo-squat'), meta);
const H = +(process.env.BOXH ?? 30);
for (const p of Object.values(ex.poses)) {
  p.root.pos[1] = r1(p.root.pos[1] + H);
  for (const k of Object.keys(p.ik || {})) if (p.ik[k] && p.ik[k].target) p.ik[k].target = [p.ik[k].target[0], r1(p.ik[k].target[1] + H), p.ik[k].target[2]];
}
const st = ex.poses.stand.ik, fz = Math.abs(st.leg_r.target[2]), fx = (st.leg_r.target[0] + st.leg_l.target[0]) / 2;
const BW = +(process.env.BOXW ?? 32);
const boxes = [{ id: 'boxR', kind: 'box', center: [r1(fx + 4), 0, r1(fz + 2)], size: [44, H, BW] }, { id: 'boxL', kind: 'box', center: [r1(fx + 4), 0, r1(-fz - 2)], size: [44, H, BW] }];
ex.props = [...boxes, D.kb2('kettlebell')];
ex.exercise.kinematics.forEach((k) => { if (k.measure === 'Dumbbell') k.measure = 'Kettlebell'; });
D.measureRange(ex, meta, { pad: 8 });
const rep = D.check(ex, { planted: ['leg_r', 'leg_l'], kbs: [{ two: true, side: 'r' }], boxes });
rep.feet = [fx, fz];
D.setKin(ex, 'Kettlebell', 'setup', `Held by the handle in both hands, hanging between the boxes (${H} cm high, inner edges ${r1(2 * (fz + 2 - BW / 2))} cm apart)`);
D.setKin(ex, 'Kettlebell', 'peak', `Lowest point ${rep.bell.floor} cm above the floor, ${r1(rep.bell.floor - H)} cm relative to the box tops`);
D.finish(ex, rep, 'Kettlebell Sumo Squat off Stepbox');
