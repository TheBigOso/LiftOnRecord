// Dumbbell Seated Shoulder Press, parallel grip:
// seated on the adjustable bench with the back pad at 85 degrees, back and buttocks on the pad, feet
// flat. Dumbbells at the front of the shoulders with the palms facing each other and the elbows forward (about 60
// degrees in front of the frontal plane); press straight up to nearly straight arms and lower in about 2 s. Bilateral.
// Family b8-21-arms.js press (b4-shoulders2 pressKeys on the b3-shoulders seated base).
const A = require('./families/b8-21-arms');
const meta = require('./meta/dumbbell-seated-shoulder-press-parallel-grip.json');
A.press(meta, { base: 'pad', plane: 60, palm: [0.1, 0, -1], dz: 4, guess: { plane: 60, elev: 85, axial: -40, flex: 95, pron: 90 },
  rows: (set, W, ex, B) => { const b = W('bottom'), t = W('top'), d = (v) => `≈${Math.round(v)}°`;
    set('Shoulder elevation', 'setup', `${d(A.humElev(b))} (upper arm vs trunk)`); set('Shoulder elevation', 'peak', d(A.humElev(t)));
    set('Elbow flexion', 'setup', `${d(A.elbowAng(b))}, forearm vertical`); set('Elbow flexion', 'peak', `${d(A.elbowAng(t))} (nearly straight)`);
    set('Plane of elevation', 'setup', `elbows ${d(A.planeDeg(b))} in front of the frontal plane`); set('Plane of elevation', 'peak', d(A.planeDeg(t)));
    set('Back pad angle', 'setup', '85° from the floor; back and buttocks on the pad'); set('Back pad angle', 'peak', 'unchanged (trunk still)');
    set('Tempo', 'setup', 'Pause 0.8 s at the shoulders'); set('Tempo', 'peak', '1.5 s up, 0.4 s at the top, 2.0 s down'); } });
