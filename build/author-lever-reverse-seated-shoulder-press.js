// Machine Reverse Seated Shoulder Press: seated the
// other way round on a selectorized shoulder press (prop kind 'lever_machine', type shoulder_press, iso-lateral arms, weight
// stack): chest against the pad, knees either side of its post, trunk upright, feet flat. Palms forward on the horizontal
// handles: from beside the head at chin height the handles ride the lever arc up (and slightly forward, the pivot low in
// front) to the arms long overhead, then come back down. Bilateral, right arm solved on the arc and mirrored.
// Family build/families/b8-06.js reversePress (gear-g3m.js arcPress).
const F = require('./families/b8-06');
const meta = F.meta({
  id: 'lever-reverse-seated-shoulder-press', name: 'Machine Reverse Seated Shoulder Press', base: 'lever-military-press-plate-loaded', url: F.gv('videos', 19835, 'lever-reverse-seated-shoulder-press'),
  aliases: ['Reverse-seated machine shoulder press', 'Shoulder press machine facing the pad', 'Chest-supported seated shoulder press (weight stack)'],
  equipment: ['Selectorized shoulder press (weight stack, lever arms), seated facing the pad'],
  cues: ['Sit facing the pad with the chest against it and the knees either side, feet flat; palms forward on the handles beside the head, then press to the start overhead.',
    'Breathe in and lower the handles along the arc until the hands are about level with the chin, elbows under the hands.',
    'Pause at the shoulders with the chest still on the pad.', 'Breathe out and press up along the arc until the arms are long overhead.', 'Hold the arms long with the shoulders down from the ears; chest stays on the pad.'],
  kin: [['Elbow flexion', 'From well bent at the shoulders to nearly straight overhead (clinical opinion)'], ['Shoulder elevation', 'From the upper arms about level with the shoulders to the arms overhead (clinical opinion)'], ['Grip', 'Pronated: palms forward on horizontal handles (clinical opinion)'], ['Lever', 'Facing the pad, the handles ride an arc up and slightly forward (clinical opinion)'], ['Trunk', 'Chest supported and upright; seated pressing needs less trunk work than standing (Saeterbakken and Fimland 2013)', ['saeterbakken2013']], ['Tempo', 'Controlled, about 2 s down and 1-1.5 s press (clinical opinion)']],
  set: {
    'exercise.prescription.load': 'Stack load is user-chosen: set the pin to a weight you can press for the target reps with the chest on the pad and 1-3 reps in reserve.',
    'exercise.safety.cautions': ['Stop if sharp pain, numbness or tingling occurs.', 'Load is user-chosen: start light and keep the chest on the pad.', 'Let the stack come down under control before letting go.', 'Muscle glow colours and activation curves are illustrative, not measured EMG.'],
    'exercise.safety.modify': ['Shoulder discomfort overhead: stop the press just short of straight arms.', 'Low back discomfort: keep the chest on the pad and the feet planted.'],
    'exercise.safety.regressions': ['Lighter stack load.', 'Seated dumbbell shoulder press with light dumbbells.'], 'exercise.safety.progressions': ['Heavier stack load.', 'Standing dumbbell overhead press.'],
  },
});
F.reversePress(meta, { load: 'stack' });
