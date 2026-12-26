// Dumbbell Leaning Forward Shrug:
// standing with soft knees and the trunk hinged about 30 degrees forward from the hips (flat back), a dumbbell in each
// hand hanging straight down, palms facing in. The shoulder girdles elevate toward the ears (clavicle about 26 degrees),
// hold 1 s, lower slowly to a slight stretch; the arms stay long and the hinge is held. Bilateral. Family b8-21-back.js
// shrug (b3-back hinge + holdArm, hands follow the shoulders).
const { V, r1 } = require('./lib');
const S = require('./families/b8-21-back');
const meta = require('./meta/dumbbell-leaning-forward-shrug.json');
S.shrug(meta, { mode: 'lean', pitch: -36, knee: 14, low: -3, high: 26, protract: 2,
  hand: (W, Sh) => { const R = require('./lib').reach(6); return [Sh[0] + 6, Sh[1] - Math.sqrt(R * R - 36 - 16), Sh[2] + 4]; },
  rows: (set, { Wd, Wu, info, LOW, HIGH }) => {
    set('Shoulder girdle', 'setup', `Clavicle ${LOW}° (slight stretch), trunk ≈${Math.round(info.trunk)}° forward of vertical`); set('Shoulder girdle', 'peak', `Clavicle +${HIGH}°: shoulders rise ≈${info.rise} cm, dumbbells ≈${info.handRise} cm`);
    set('Arm position', 'setup', 'Arms hang straight down from the shoulders'); set('Arm position', 'peak', `Arms long (hands within ${info.drift} cm of the shoulder path)`);
    set('Tempo', 'setup', 'Hold the lean 0.8 s'); set('Tempo', 'peak', '1.0 s up, 1.0 s hold, 1.5 s down, 0.7 s reset'); } });
