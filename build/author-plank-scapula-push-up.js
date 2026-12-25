// Plank Scapula Push-up: high plank
// on the toes, hands under the shoulders, arms straight throughout, body in one line. Only the shoulder blades move: the
// chest sinks between the arms as they draw together (retraction), then the hands push the floor away so they spread
// around the rib cage (protraction) and the upper back rises. Bilateral. Palms and the balls of the feet planted (family
// push.js, as author-push-up-plus.js); every key is re-solved with the shoulder blade channels set (b6-15 pushKeyer), as
// author-kneeling-scapular-push-up.js does on the knees.
const L = require('./lib');
const { V, r1 } = L;
const H = require('./families/hips');
const { makePush } = require('./families/push');
const B = require('./families/b6-15');
const X = require('./families/b6-14');
const meta = require('./families/b8-28-meta').derive('kneeling-scapular-push-up', {
  id: 'plank-scapula-push-up', name: 'Plank Scapula Push-up', url: '',
  aliases: ['Scapular push-up (full plank)', 'Plank scapular push-up', 'Serratus push-up on the toes'],
  ex: { bodyPart: 'Back (scapular stabilisers) and serratus anterior', difficulty: 'Beginner', prescription: { sets: '2-3', reps: '10-15', tempo: '1-1-1-1', frequency: '2-4 times a week (often in a warm-up)', progression: 'Pause 2 s in each position, then the push-up plus' } },
  phases: [['High plank, arms straight', 0.8, 'natural', 'High plank on the toes: hands under the shoulders, arms straight, body in one line from head to heels.'],
    ['Shoulder blades together', 1.2, 'inhale', 'Keep the arms straight and let the chest sink: the shoulder blades slide together.'],
    ['Hold the squeeze', 0.5, 'hold', 'Shoulder blades pinched, elbows still straight, hips level, neck long.'],
    ['Spread the shoulder blades', 1.2, 'exhale', 'Push the floor away: the shoulder blades spread around the ribs and the upper back rises a few centimetres.'],
    ['Hold the spread', 0.7, 'natural', 'Hold the spread for a moment without shrugging, then sink again.']],
  mistakes: [['Bending the elbows', 'The arms stay straight; only the shoulder blades move.'], ['Hips sagging or piking', 'Squeeze the glutes and keep one straight line from head to heels.'], ['Shrugging toward the ears', 'Keep the shoulders down as the blades spread.']],
  kin: [['Elbow flexion', 'Straight, unchanged (clinical opinion)'], ['Scapular travel', 'From retraction to full protraction (push-up plus pattern, Ludewig 2004)', ['ludewig2004']], ['Chest travel', 'The upper back rises a few cm from sunk to spread (clinical opinion)'], ['Body line', 'Straight from the head to the heels (clinical opinion)'], ['Tempo', 'About 1 s each way with short holds (clinical opinion)']],
  mod: (m) => { m.exercise.muscleNotes = Object.assign({}, m.exercise.muscleNotes || {}, { serratus_r: 'Protracts the shoulder blade around the rib cage; the push-up plus pattern is a classic serratus exercise (Ludewig 2004).', serratus_l: 'Protracts the shoulder blade around the rib cage; the push-up plus pattern is a classic serratus exercise (Ludewig 2004).' }); },
});

const HAND_Z = 21, ELBOW = 6;
const F = makePush({ handY: 0, handZ: HAND_Z, ankleZ: 8, footTilt: -8, flarePole: [-1, 0.4, 0.45] });
const K = B.pushKeyer(F);
const HAND_X = +(process.env.HX || 44);
const SC = { sink: -12, mid: 4, push: 22 };
const at = (pr) => { const f = (pr - SC.sink) / (SC.push - SC.sink); return K.key(HAND_X, { armD: L.reach(ELBOW), sc: { protract: r1(pr), elevate: r1(-1 + 3 * f) }, neck: [r1(1.0 + 1.2 * f), r1(1.2 + 1.0 * f)], spine: [0, r1(2 * f), r1(4 * f)] }); };
const ph = meta.timeline.phases.map((p) => p.end), D = meta.timeline.duration;
const poses = {}, keyframes = [];
const add = (t, pr) => { const n = `p${Math.round(pr * 10)}`; if (!poses[n]) poses[n] = at(pr); keyframes.push({ t: +t.toFixed(3), pose: n }); };
const seg = (t0, t1, a, b, n) => { for (let i = 1; i <= n; i++) add(t0 + ((t1 - t0) * i) / n, a + (b - a) * X.ease(i / n)); };
add(0, SC.push); seg(0, ph[0], SC.push, SC.mid, 4);
seg(ph[0], ph[1], SC.mid, SC.sink, 6); add((ph[1] + ph[2]) / 2, SC.sink + 1); add(ph[2], SC.sink);
seg(ph[2], ph[3], SC.sink, SC.push, 10); add((ph[3] + D) / 2, SC.push - 1); add(D, SC.push);
const ex = H.module_(meta, F.contacts, poses, keyframes);
ex.props = [{ id: 'mat', kind: 'mat', center: [-10, 0, 0], size: [183, 0.6, 61] }];
const sw = F.sweep(ex);
const nS = `p${SC.sink * 10}`, nP = `p${SC.push * 10}`, sS = F.stats(poses[nS]), sP = F.stats(poses[nP]);
const Ws = L.fk(poses[nS], F.contacts), Wp = L.fk(poses[nP], F.contacts), rise = Wp.neck_c7.p[1] - Ws.neck_c7.p[1];
const set = H.setKin(ex), d = (v) => `≈${Math.round(v)}°`;
set('Elbow flexion', 'setup', `${d(sS.elbow)} (arms straight)`); set('Elbow flexion', 'peak', `${d(sP.elbow)} (unchanged)`);
set('Scapular travel', 'setup', `Shoulder blades drawn together (protraction channel ${SC.sink}°)`); set('Scapular travel', 'peak', `Spread around the ribs (protraction ${SC.push}°)`);
set('Chest travel', 'setup', 'Chest sunk between the arms'); set('Chest travel', 'peak', `Upper back (C7) +${r1(rise)} cm when spread`);
set('Body line', 'setup', `Trunk ${d(sS.bodyAng)} above horizontal; trunk-to-leg bend ${sS.bend.toFixed(1)}°`); set('Body line', 'peak', `Trunk ${d(sP.bodyAng)}; bend ${sP.bend.toFixed(1)}°`);
set('Tempo', 'setup', `${ph[0]} s settle`); set('Tempo', 'peak', `${r1(ph[1] - ph[0])} s sink, ${r1(ph[2] - ph[1])} s hold, ${r1(ph[3] - ph[2])} s push, ${r1(D - ph[3])} s hold`);

X.fitMeasure(ex, 'trunkFlexion');
console.log(`Plank Scapula Push-up: wrote ${L.write(ex)} rise ${rise.toFixed(1)} elbow ${sS.elbow.toFixed(1)}/${sP.elbow.toFixed(1)} sweep ${JSON.stringify(sw)}`);
X.finishChecks(ex, 'plank-scapula-push-up', { arm: sw.arm, leg: sw.leg, floor: sw.floor });
if (rise < 1.5) { console.error('FAIL: the push does not lift the upper back'); process.exitCode = 1; }
