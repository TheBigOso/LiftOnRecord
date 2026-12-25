// Machine Linear Delt Row: seated on a lever row machine (prop kind
// 'lever_machine', type seated_row re-fitted: iso-lateral arms on a pivot ahead of the athlete, chest pad), feet flat, chest
// on the pad. Palms down on horizontal handles at shoulder height; the long levers make the handle path nearly straight and level. The elbows stay out at about shoulder level and the handles are rowed straight back until the upper arms are in line with the shoulders, then returned.
// Bilateral, right arm solved on the arc and mirrored. Family build/families/b8-05.js (row).
const B = require('./families/b8-05');
const m = B.meta({
  id: 'lever-linear-delt-row', name: "Machine Linear Delt Row", base: 'cable-dual-handle-elbows-out-row',
  url: '',
  aliases: ["Linear rear delt row machine","Plate-loaded linear delt row","Iso-lateral linear high-elbow row"],
  equipment: ["Plate-loaded linear delt row machine (long iso-lateral lever arms for a nearly straight handle path, chest pad, horizontal handles)","Weight plates"],
  bodyPart: 'Back',
  measure: { name: 'hipFlexion', min: 70, max: 100 },
  cautions: ['Plate load is user-chosen: start light and keep the chest on the pad.', 'Let the levers come back onto their stops before letting go.'],
  modify: ['Shoulder discomfort: shorten the range at the back.'], regressions: ['Lighter load.', "Band face pull or rear delt row."], progressions: ['Heavier load.', 'Pause 2 s in the squeeze.'],
  cues: ["Sit with the chest on the pad, handles at shoulder height; take both handles palms down, elbows up and out.","Breathe out and row the handles straight back, elbows out at shoulder level, until the upper arms line up with the shoulders.","Squeeze the rear shoulders and shoulder blades with the chest on the pad.","Breathe in and let the handles travel straight forward, elbows staying high.","Let the shoulder blades reach forward at the end, then row again."],
  mistakes: [["Elbows dropping to the sides","Keep the elbows up at shoulder level."],["Leaning back off the pad","Keep the chest on the pad."],["Shrugging","Keep the shoulders down away from the ears."],["Jerking the plates","Row smoothly, 2 s back to the start."]],
  kin: B.ROWKIN("Pronated, elbows high and out at about shoulder level (clinical opinion)", "Horizontal abduction: upper arms from in front to in line with the shoulders (clinical opinion)"),
  guides: [{ id: 'handPath', kind: 'path', joint: 'wrist_r', from: 0.5, to: 1.7, label: "Elbows out at shoulder height" }],
});
const R = B.row(m, { grip: 'pronated', dz: 14, g0: [16, -6], g1: [51, -6], elbow0: [-0.3, -0.12, 0.95], radius: 78, side: -1, guess0: { plane: 0, elev: 85, axial: 10, pron: 0, flex: 100 }, guess1: { plane: 85, elev: 85, axial: 0, pron: 0, flex: 10 }, padDrop: 18, padW: 26 });
B.rowKin(R, { grip: "Palms down on horizontal handles, elbows high", elbow: "out at shoulder level" });
console.log(require('./families/gear-g3m').summary(m.exercise.name, R));
