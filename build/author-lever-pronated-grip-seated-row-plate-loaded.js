// Machine Pronated Grip Seated Row (plate loaded): seated on a lever row machine (prop kind
// 'lever_machine', type seated_row re-fitted: iso-lateral arms on a pivot ahead of the athlete, chest pad), feet flat, chest
// on the pad. Palms down on horizontal handles: from the arms reaching forward both handles are rowed back along the lever arc to the lower chest, elbows travelling back at about 45 degrees from the trunk, shoulder blades squeezed, then returned.
// Bilateral, right arm solved on the arc and mirrored. Family build/families/b8-05.js (row).
const B = require('./families/b8-05');
const m = B.meta({
  id: 'lever-pronated-grip-seated-row-plate-loaded', name: "Machine Pronated Grip Seated Row (plate loaded)", base: 'cable-seated-wide-grip-row',
  url: '',
  aliases: ["Plate-loaded seated row, overhand grip","Iso-lateral seated row (palms down)","Machine pronated-grip row"],
  equipment: ["Plate-loaded seated row machine (iso-lateral lever arms, chest pad, horizontal handles)","Weight plates"],
  measure: { name: 'hipFlexion', min: 70, max: 100 },
  cautions: ['Plate load is user-chosen: start light and keep the chest on the pad.', 'Let the levers come back onto their stops before letting go.'],
  modify: ['Shoulder discomfort: shorten the range at the back.'], regressions: ['Lighter load.', "Seated cable row with a wide bar."], progressions: ['Heavier load.', 'Pause 2 s in the squeeze.'],
  cues: ["Sit with the chest on the pad and the feet flat; reach forward and take both horizontal handles, palms down.","Breathe out and row both handles back to the lower chest, elbows travelling back and a little out.","Squeeze the shoulder blades together with the chest still on the pad.","Breathe in and let the handles go forward along their arc until the arms are long.","Let the shoulder blades reach forward at the end, chest on the pad, then row again."],
  mistakes: [["Leaning back off the pad","Keep the chest on the pad; the arms and shoulder blades do the work."],["Shrugging as you row","Drive the elbows back with the shoulders down."],["Short range","Let the arms go long each rep."],["Bending the wrists back","Keep the wrists straight over the handles."]],
  kin: B.ROWKIN("Pronated: palms down on horizontal handles, elbows out at about 45 degrees (clinical opinion)"),
  guides: [{ id: 'handPath', kind: 'path', joint: 'wrist_r', from: 0.5, to: 1.7, label: "Handles to the lower chest" }],
});
const R = B.row(m, { grip: 'pronated', dz: 8, g0: [12, -16], g1: [58, -8], elbow0: [-0.55, -0.6, 0.55], guess0: { plane: 10, elev: 50, axial: 10, pron: 0, flex: 110 }, guess1: { plane: 80, elev: 80, axial: 0, pron: 0, flex: 10 } });
B.rowKin(R, { grip: "Palms down on horizontal handles", elbow: "out at about 45 degrees from the trunk" });
console.log(require('./families/gear-g3m').summary(m.exercise.name, R));
