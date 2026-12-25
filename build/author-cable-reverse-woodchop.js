// Cable Reverse Woodchop.
// Standing side-on to a cable tower with the pulley low on the
// athlete's right (authored right; the player mirrors). Feet a little wider than the hips (planted leg contacts). Both
// hands on one D-handle. Start in a quarter squat turned toward the pulley with the hands low outside the right knee;
// drive up and across to above the left shoulder, arms long, as the legs straighten and the pelvis (root yaw over the
// planted feet) and the ribs (spine rotation, mostly thoracic) turn left together; return slowly. The pulley sits on the
// line of the arms at the start. Pose logic from author-band-twist-down-up.js (build/families/b7-07.js chopModule).
const X = require('./families/b7-07');
const meta = require('./meta/cable-reverse-woodchop.json');
X.chopModule(meta, {
  K: { yaw: [32, -18], rot: [50, -34], knee: [48, 8], pitch: [-26, 0] }, anchor: [34, 10, 74], arm: [52, 51], end: { elev: 48, side: -12 },
  headFlex: [6, 0], elevSc: 6,
  rows: (set, { g0, gN }) => {
    set('Hand path', 'setup', `Hands low outside the right knee at ${Math.round(g0[1])} cm; pulley 10 cm up, 74 cm to the side`); set('Hand path', 'peak', `Above the left shoulder at ${Math.round(gN[1])} cm, ${Math.round(-gN[2])} cm left of the midline`);
    set('Tempo', 'setup', 'Low reach 0.6 s'); set('Tempo', 'peak', '1 s up, 0.3 s pause, 1.5 s down, 0.5 s reach');
  },
});
