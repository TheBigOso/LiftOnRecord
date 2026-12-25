// Machine Reverse Shoulder Press (plate loaded):
// seated the other way round on a plate-loaded shoulder press (prop kind 'lever_machine', type shoulder_press, iso-lateral
// arms, plates on the horns): chest against the pad, knees either side of its post, trunk upright, feet flat. Palms forward
// on the horizontal handles: from beside the head at chin height the handles ride the lever arc up (and slightly forward,
// the pivot now low in front) to the arms long overhead. Bilateral, right arm solved on the arc and mirrored.
// Family build/families/b8-06.js reversePress (gear-g3m.js arcPress).
const F = require('./families/b8-06');
const meta = F.meta({
  id: 'lever-reverse-shoulder-press-plate-loaded', name: 'Machine Reverse Shoulder Press (plate loaded)', base: 'lever-military-press-plate-loaded', url: F.gv('animated-gifs', 10206, 'lever-reverse-shoulder-press-plate-loaded'),
  aliases: ['Reverse-seated plate-loaded shoulder press', 'Machine shoulder press facing the pad', 'Chest-supported machine overhead press'],
  equipment: ['Plate-loaded shoulder press (iso-lateral lever arms), seated facing the pad', 'Weight plates'],
  cues: ['Sit facing the pad with the chest against it and the knees either side, feet flat; palms forward on the handles beside the head, then press to the start overhead.',
    'Breathe in and lower the handles along the arc until the hands are about level with the chin, elbows under the hands.',
    'Pause at the shoulders with the chest still on the pad.', 'Breathe out and press up along the arc until the arms are long overhead.', 'Hold the arms long with the shoulders down from the ears; chest stays on the pad.'],
  kin: [['Elbow flexion', 'From well bent at the shoulders to nearly straight overhead (clinical opinion)'], ['Shoulder elevation', 'From the upper arms about level with the shoulders to the arms overhead (clinical opinion)'], ['Grip', 'Pronated: palms forward on horizontal handles (clinical opinion)'], ['Lever', 'Facing the pad, the handles ride an arc up and slightly forward (clinical opinion)'], ['Trunk', 'Chest supported and upright; seated pressing needs less trunk work than standing (Saeterbakken and Fimland 2013)', ['saeterbakken2013']], ['Tempo', 'Controlled, about 2 s down and 1-1.5 s press (clinical opinion)']],
  set: { 'exercise.safety.modify': ['Shoulder discomfort overhead: stop the press just short of straight arms.', 'Low back discomfort: keep the chest on the pad and the feet planted.'] },
});
F.reversePress(meta, { load: 'plates' });
