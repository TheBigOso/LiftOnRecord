// Dumbbell Standing Palms In Press:
// standing tall, feet about hip width, knees soft, ribs down. Dumbbells at the front of the shoulders with a
// neutral grip (palms facing each other) and the elbows forward under the wrists (about 60 degrees in front of the frontal
// plane); press straight up to nearly straight arms, palms still in, and lower in about 2 s. Bilateral. Family
// b8-21-arms.js press (b4-shoulders2 pressKeys with a neutral palm and a forward elbow plane).
const A = require('./families/b8-21-arms');
const meta = require('./meta/dumbbell-standing-palms-in-press.json');
A.press(meta, { base: 'stand', plane: 60, palm: [0.1, 0, -1], dz: 4, guess: { plane: 60, elev: 85, axial: -40, flex: 95, pron: 90 },
  rows: (set, W, ex, B) => { const b = W('bottom'), t = W('top'), d = (v) => `≈${Math.round(v)}°`;
    set('Shoulder elevation', 'setup', `${d(A.humElev(b))} (upper arm vs trunk)`); set('Shoulder elevation', 'peak', d(A.humElev(t)));
    set('Elbow flexion', 'setup', `${d(A.elbowAng(b))}, forearm vertical`); set('Elbow flexion', 'peak', `${d(A.elbowAng(t))} (nearly straight)`);
    set('Plane of elevation', 'setup', `elbows ${d(A.planeDeg(b))} in front of the frontal plane`); set('Plane of elevation', 'peak', d(A.planeDeg(t)));
    set('Trunk', 'setup', 'upright, knees soft'); set('Trunk', 'peak', 'unchanged (no lean back, no leg drive)');
    set('Tempo', 'setup', 'Pause 0.8 s at the shoulders'); set('Tempo', 'peak', '1.5 s up, 0.4 s at the top, 2.0 s down'); } });
