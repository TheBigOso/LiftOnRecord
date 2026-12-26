// Dumbbell Seated Gittleson Shrug:
// seated tall on the end of a flat bench, feet flat, trunk leaning very slightly forward, dumbbells hanging
// straight down beside the bench with the palms facing in. The shoulder girdles elevate straight up toward the ears,
// hold 1 s, lower slowly; the arms stay long. Bilateral. Family b8-21-back.js shrug on the b4-shoulders2 benchEnd seat.
const S = require('./families/b8-21-back');
const meta = require('./meta/dumbbell-seated-gittleson-shrug.json');
S.shrug(meta, { mode: 'seat', lean: 8, low: -3, high: 26, protract: 2,
  hand: (W, Sh) => { const R = require('./lib').reach(6); return [Sh[0] - 2, Sh[1] - Math.sqrt(R * R - 4 - 121), Sh[2] + 11]; },
  rows: (set, { info, LOW, HIGH }) => {
    set('Shoulder girdle', 'setup', `Clavicle ${LOW}° (slight stretch), seated, trunk ≈${Math.round(info.trunk)}° forward of vertical`); set('Shoulder girdle', 'peak', `Clavicle +${HIGH}°: shoulders rise ≈${info.rise} cm, dumbbells ≈${info.handRise} cm`);
    set('Arm position', 'setup', 'Arms hang straight down beside the bench'); set('Arm position', 'peak', `Arms long (hands within ${info.drift} cm of the shoulder path)`);
    set('Tempo', 'setup', 'Sit 0.8 s'); set('Tempo', 'peak', '1.0 s up, 1.0 s hold, 1.5 s down, 0.7 s reset'); } });
