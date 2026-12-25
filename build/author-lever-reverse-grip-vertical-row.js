// Machine Reverse Grip Vertical Row: seated on a lever row machine (prop kind
// 'lever_machine', type seated_row re-fitted: iso-lateral arms on a pivot ahead of the athlete, chest pad), feet flat, chest
// on the pad. Palms up on horizontal handles set at shoulder height: from the arms reaching forward both handles are rowed back and slightly down along the lever arc to the lower chest, elbows close to the body, shoulder blades squeezed, then returned.
// Bilateral, right arm solved on the arc and mirrored. Family build/families/b8-05.js (row).
const B = require('./families/b8-05');
const m = B.meta({
  id: 'lever-reverse-grip-vertical-row', name: "Machine Reverse Grip Vertical Row", base: 'cable-seated-supine-grip-row',
  url: '',
  aliases: ["Machine vertical row, underhand grip","Selectorized vertical row (palms up)","Lever chest-supported underhand row"],
  equipment: ["Selectorized vertical row machine (iso-lateral lever arms, chest pad, horizontal handles, weight stack)"],
  measure: { name: 'hipFlexion', min: 70, max: 100 },
  cautions: ['Pick a stack weight you can row with the chest on the pad.', 'Let the levers come back onto their stops before letting go.'],
  modify: ['Shoulder discomfort: shorten the range at the back.'], regressions: ['Lighter load.', "Seated cable row with an underhand bar."], progressions: ['Heavier load.', 'Pause 2 s in the squeeze.'],
  cues: ["Sit with the chest on the pad, handles at shoulder height; reach forward and take both handles, palms up.","Breathe out and row both handles back and slightly down to the lower chest, elbows close to the body.","Squeeze the shoulder blades together with the chest on the pad.","Breathe in and let the handles go forward along their arc until the arms are long.","Let the shoulder blades reach forward at the end, then row again."],
  mistakes: [["Leaning back off the pad","Keep the chest on the pad."],["Curling the handles","Think elbows back, not hands up."],["Shrugging as you row","Keep the shoulders down."],["Short range","Let the arms go long each rep."]],
  kin: B.ROWKIN("Supinated: palms up, handles at shoulder height at the start (clinical opinion)"),
  guides: [{ id: 'handPath', kind: 'path', joint: 'wrist_r', from: 0.5, to: 1.7, label: "Handles to the lower chest" }],
});
const R = B.row(m, { grip: 'supinated', dz: 4, g0: [12, -18], g1: [58, 0], elbow0: [-0.6, -0.75, 0.22], guess0: { plane: -40, elev: 30, axial: 20, pron: 180, flex: 110 }, guess1: { plane: 85, elev: 88, axial: 0, pron: 180, flex: 10 }, params: { load: 'stack', stack: { x: -62, z: 40, h: 120 } } });
B.rowKin(R, { grip: "Palms up on horizontal handles at shoulder height", elbow: "close to the body" });
console.log(require('./families/gear-g3m').summary(m.exercise.name, R));
