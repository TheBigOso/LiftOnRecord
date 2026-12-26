// Dumbbell Seated Lateral to Front Raise:
// seated tall on the end of a flat bench, feet flat, dumbbells at the sides with palms in. The arms rise out to the sides (scapular
// plane) to shoulder height, sweep forward at that height until they are in front of the shoulders (palms down), lower in
// front, then return to the sides. Bilateral. Family b8-21-arms.js raise (b3-shoulders armKeys).
const { r1 } = require('./lib');
const A = require('./families/b8-21-arms');
const meta = require('./meta/dumbbell-seated-lateral-to-front-raise.json');
const E0 = 22, FB = E0 > 15 ? 50 : 24, BK = E0 > 15 ? 22 : 45, BE = E0 > 15 ? 16 : 6;
const key = (name, plane, elev, f) => ({ name, plane, elev, axial: r1(-20 - 40 * f), flex: 14, pron: r1(90 + 60 * f), palm: A.palmDown(elev, plane), sc: { protract: r1(2 + 3 * (elev - E0) / 77), elevate: r1(5 * ((elev - E0) / 77) ** 2) } });
const keys = [key('bottom', 22, E0, 0), key('l33', 26, E0 + 26, 0), key('l66', 28, E0 + 52, 0), key('ltop', 30, 86, 0), key('s50', 55, 86, 0.5), key('ftop', 78, 86, 1), key('f50', 76, 54, 1), key('fbot', 72, FB, 1), key('back', BK, E0 + BE, 0.4)];
A.raise(meta, { base: 'seat', trunk: true, keys,
  kf: [[0, 'bottom'], [0.6, 'bottom'], [1.1, 'l33'], [1.65, 'l66'], [2.2, 'ltop'], [2.7, 's50'], [3.2, 'ftop'], [4.0, 'f50'], [4.8, 'fbot'], [5.2, 'back'], [5.6, 'bottom']],
  rows: (set, W) => { const b = W('bottom'), t = W('ltop'), f = W('ftop'), d = (v) => `≈${Math.round(v)}°`;
    set('Shoulder abduction', 'setup', `${d(A.humElev(b))} at the sides`); set('Shoulder abduction', 'peak', `${d(A.humElev(t))} out to the side, ${d(A.humElev(f))} in front`);
    set('Plane of elevation', 'setup', `${d(A.planeDeg(t))} in front of the frontal plane on the way up`); set('Plane of elevation', 'peak', `${d(A.planeDeg(f))} after the sweep to the front`);
    set('Elbow flexion', 'setup', d(A.elbowAng(b))); set('Elbow flexion', 'peak', d(A.elbowAng(f)));
    set('Seat', 'setup', 'end of a flat bench, seat 45 cm, feet flat'); set('Seat', 'peak', 'unchanged (no rocking)');
    set('Tempo', 'setup', 'Pause 0.6 s at the sides'); set('Tempo', 'peak', '1.6 s up, 1.0 s sweep, 1.6 s down in front, 0.8 s back to the sides'); } });
