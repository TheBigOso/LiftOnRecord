// Machine Supinated Grip Seated Row: seated on a lever row machine (prop kind
// 'lever_machine', type seated_row re-fitted: iso-lateral arms on a pivot ahead of the athlete, chest pad), feet flat, chest
// on the pad. Palms up on low horizontal handles: from the arms reaching forward and down both handles are rowed back along the lever arc to the waist, elbows close to the body, shoulder blades squeezed, then returned.
// Bilateral, right arm solved on the arc and mirrored. Family build/families/b8-05.js (row).
const B = require('./families/b8-05');
const m = B.meta({
  id: 'lever-supinated-grip-seated-row', name: "Machine Supinated Grip Seated Row", base: 'cable-seated-supine-grip-row',
  url: '',
  aliases: ["Machine underhand seated row","Selectorized seated row, palms up","Lever underhand low row"],
  equipment: ["Selectorized seated row machine (iso-lateral lever arms, chest pad, horizontal handles, weight stack)"],
  measure: { name: 'hipFlexion', min: 70, max: 100 },
  cautions: ['Pick a stack weight you can row with the chest on the pad.', 'Let the levers come back onto their stops before letting go.'],
  modify: ['Shoulder discomfort: shorten the range at the back.'], regressions: ['Lighter load.', "Seated cable row with an underhand bar."], progressions: ['Heavier load.', 'Pause 2 s in the squeeze.'],
  cues: ["Sit with the chest on the pad and the feet flat; reach forward and take both low handles, palms up.","Breathe out and row both handles back to the waist, elbows close to the body.","Squeeze the shoulder blades together with the chest still on the pad.","Breathe in and let the handles go forward along their arc until the arms are long.","Let the shoulder blades reach forward at the end, chest on the pad, then row again."],
  mistakes: [["Leaning back off the pad","Keep the chest on the pad; the arms and shoulder blades do the work."],["Curling the handles","Think elbows back, not hands up."],["Short range","Let the arms go long each rep."],["Shrugging as you row","Keep the shoulders down."]],
  kin: B.ROWKIN("Supinated: palms up on horizontal handles, elbows close to the body (clinical opinion)"),
  guides: [{ id: 'handPath', kind: 'path', joint: 'wrist_r', from: 0.5, to: 1.7, label: "Handles to the waist" }],
});
const R = B.row(m, { grip: 'supinated', dz: 2, g0: [12, -26], g1: [52, -20], elbow0: [-0.55, -0.8, 0.18], guess0: { plane: -40, elev: 30, axial: 20, pron: 180, flex: 110 }, guess1: { plane: 80, elev: 70, axial: 0, pron: 180, flex: 10 }, params: { load: 'stack', stack: { x: -62, z: 40, h: 120 } } });
B.rowKin(R, { grip: "Palms up on horizontal handles", elbow: "close to the body" });
console.log(require('./families/gear-g3m').summary(m.exercise.name, R));
