// Cable Rotary Pull.
// Standing side-on to a cable tower with the pulley at chest height on the
// athlete's right (authored right; the player mirrors), feet a little wider than the hips, knees soft (planted leg
// contacts). Both hands on one D-handle. Start turned toward the pulley with the arms reaching toward it; the pelvis and
// ribs turn left together while the arms pull the handle in across the front of the chest (elbows bending), finishing
// with the handle in front of the left chest; then the cable turns the athlete back under control. Pose logic from
// author-band-twist-down-up.js (build/families/b7-07.js chopModule).
const X = require('./families/b7-07');
const meta = require('./meta/cable-rotary-pull.json');
X.chopModule(meta, {
  K: { yaw: [32, -20], rot: [50, -28], knee: [16, 12], pitch: [-6, -2] }, anchor: [55, 128, 78], arm: [44, 33], end: { elev: -8, side: -4 }, flexGuess: 40,
  rows: (set, { g0, gN }) => {
    set('Hand path', 'setup', `Arms reaching toward the pulley at ${Math.round(g0[1])} cm (pulley 128 cm up, 78 cm to the side and 55 cm forward)`); set('Hand path', 'peak', `Handle pulled in to ${Math.round(gN[1])} cm, ${Math.round(-gN[2])} cm left of the midline`);
    set('Tempo', 'setup', 'Reach 0.5 s'); set('Tempo', 'peak', '1 s pull, 0.4 s hold, 1.5 s back, 0.5 s pause');
  },
});
