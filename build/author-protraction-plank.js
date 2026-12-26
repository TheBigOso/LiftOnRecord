// Protraction Plank: a high plank
// on the toes, hands under the shoulders, arms straight, body in one line, held with the shoulder blades fully protracted:
// from a neutral plank the hands push the floor away so the shoulder blades spread around the rib cage and the upper back
// rounds up a little, the spread is held (with a small breathing settle), then released back to the neutral plank. An
// isometric serratus hold, unlike the plank scapula push-up (continuous sink-and-spread reps). Machinery as
// author-plank-scapula-push-up.js (family push.js, b6-15 pushKeyer with the shoulder blade channels set).
const L = require('./lib');
const { V, r1 } = L;
const H = require('./families/hips');
const { makePush } = require('./families/push');
const B = require('./families/b6-15');
const X = require('./families/b6-14');
const meta = require('./families/b8-28-meta').derive('kneeling-scapular-push-up', {
  id: 'protraction-plank', name: 'Protraction Plank', url: '',
  aliases: ['Plank with scapular protraction', 'Serratus plank hold', 'Protracted high plank'],
  ex: { bodyPart: 'Waist (core) and serratus anterior', difficulty: 'Beginner', mechanics: 'Isometric plank with held scapular protraction', secondaryBodyParts: ['Shoulders (serratus anterior)', 'Chest'],
    breathing: { pattern: 'Exhale as you push into the spread, breathe steadily through the hold.', cadence: 'About one breath every 3 s' },
    prescription: { sets: '2-3', reps: '5-8 holds', tempo: 'Push 1 s, hold 3-10 s, release 1 s', frequency: '2-4 times a week (often in a warm-up)', progression: 'Longer holds, then the push-up plus' } },
  phases: [['High plank', 0.8, 'natural', 'High plank on the toes: hands under the shoulders, arms straight, body in one line from head to heels.'],
    ['Push into protraction', 1.0, 'exhale', 'Push the floor away: the shoulder blades spread around the ribs and the upper back rises a little.'],
    ['Hold the spread', 3.0, 'natural', 'Hold the spread with straight arms, shoulders down away from the ears, glutes squeezed; breathe.'],
    ['Release', 0.8, 'inhale', 'Let the shoulder blades settle back to a neutral plank without sagging.'],
    ['Plank', 0.6, 'natural', 'Neutral plank for a moment, then push into the spread again.']],
  mistakes: [['Bending the elbows', 'The arms stay straight; only the shoulder blades move.'], ['Hips sagging or piking', 'Squeeze the glutes and keep one straight line from head to heels.'], ['Shrugging toward the ears', 'Push the floor away and keep the shoulders down.'], ['Rounding the low back', 'Only the upper back rounds slightly; the hips stay level.']],
  kin: [['Elbow flexion', 'Straight, unchanged (clinical opinion)'], ['Scapular travel', 'Neutral to full protraction, held (push-up plus pattern, Ludewig 2004)', ['ludewig2004']], ['Chest travel', 'The upper back rises a few cm into the spread (clinical opinion)'], ['Body line', 'Straight from the head to the heels (clinical opinion)'], ['Tempo', 'About 1 s in, 3-10 s hold, about 1 s out (clinical opinion)']],
  mod: (m) => { const ids = ['setup', 'push', 'hold', 'release', 'reset']; const map = {}; m.timeline.phases.forEach((p, i) => { map[p.id] = ids[i]; p.id = ids[i]; }); for (const c of m.exercise.cues) c.phase = map[c.phase];
    m.exercise.muscleNotes = Object.assign({}, m.exercise.muscleNotes || {}, { serratus_r: 'Holds the shoulder blade protracted around the rib cage (Ludewig 2004 for the protraction pattern).', serratus_l: 'Holds the shoulder blade protracted around the rib cage (Ludewig 2004 for the protraction pattern).', core: 'Holds the plank line.' });
    const P = m.timeline.phases, act = (lo, hi) => [[0, lo], [P[0].end, lo], [P[1].end, hi], [P[2].end, hi], [P[3].end, lo], [P[4].end, lo]];
    for (const k of Object.keys(m.activation)) { const v = m.activation[k].map((x) => x[1]), lo = Math.min(...v), hi = Math.max(...v); m.activation[k] = act(+lo.toFixed(2), +hi.toFixed(2)); }
    if (!m.exercise.muscles.stabilizer.includes('core')) m.exercise.muscles.stabilizer.push('core');
    m.guides = [{ id: 'chestPath', kind: 'path', joint: 'neck_c7', from: P[0].end, to: P[1].end, label: 'Upper back rises into the spread; arms stay straight' }, { id: 'elbowAngle', kind: 'jointAngle', joint: 'elbow_r', normBand: [0, 15], label: 'Elbows stay straight' }]; },
});

const HAND_Z = 21, ELBOW = 6;
const F = makePush({ handY: 0, handZ: HAND_Z, ankleZ: 8, footTilt: -8, flarePole: [-1, 0.4, 0.45] });
const K = B.pushKeyer(F);
const HAND_X = +(process.env.HX || 44);
const SC = { sink: 4, mid: 4, push: 24 };
const at = (pr) => { const f = (pr - SC.sink) / (SC.push - SC.sink); return K.key(HAND_X, { armD: L.reach(ELBOW), sc: { protract: r1(pr), elevate: r1(-1 + 3 * f) }, neck: [r1(1.0 + 1.2 * f), r1(1.2 + 1.0 * f)], spine: [0, r1(2 * f), r1(4 * f)] }); };
const ph = meta.timeline.phases.map((p) => p.end), D = meta.timeline.duration;   // setup, push, hold, release, reset
const poses = {}, keyframes = [];
const add = (t, pr) => { const n = `p${Math.round(pr * 10)}`; if (!poses[n]) poses[n] = at(pr); keyframes.push({ t: +t.toFixed(3), pose: n }); };
const seg = (t0, t1, a, b, n) => { for (let i = 1; i <= n; i++) add(t0 + ((t1 - t0) * i) / n, a + (b - a) * X.ease(i / n)); };
add(0, SC.mid); add(ph[0], SC.mid);
seg(ph[0], ph[1], SC.mid, SC.push, 6); add(ph[1] + (ph[2] - ph[1]) / 3, SC.push - 1.5); add(ph[1] + 2 * (ph[2] - ph[1]) / 3, SC.push); add(ph[2], SC.push);
seg(ph[2], ph[3], SC.push, SC.mid, 6); add(D, SC.mid);
const ex = H.module_(meta, F.contacts, poses, keyframes);
ex.props = [{ id: 'mat', kind: 'mat', center: [-10, 0, 0], size: [183, 0.6, 61] }];
const sw = F.sweep(ex);
const nS = `p${SC.mid * 10}`, nP = `p${SC.push * 10}`, sS = F.stats(poses[nS]), sP = F.stats(poses[nP]);
const Ws = L.fk(poses[nS], F.contacts), Wp = L.fk(poses[nP], F.contacts), rise = Wp.neck_c7.p[1] - Ws.neck_c7.p[1];
const set = H.setKin(ex), d = (v) => `≈${Math.round(v)}°`;
set('Elbow flexion', 'setup', `${d(sS.elbow)} (arms straight)`); set('Elbow flexion', 'peak', `${d(sP.elbow)} (unchanged)`);
set('Scapular travel', 'setup', `Neutral plank (protraction channel ${SC.mid}°)`); set('Scapular travel', 'peak', `Held spread around the ribs (protraction ${SC.push}°)`);
set('Chest travel', 'setup', 'Neutral plank'); set('Chest travel', 'peak', `Upper back (C7) +${r1(rise)} cm in the held spread`);
set('Body line', 'setup', `Trunk ${d(sS.bodyAng)} above horizontal; trunk-to-leg bend ${sS.bend.toFixed(1)}°`); set('Body line', 'peak', `Trunk ${d(sP.bodyAng)}; bend ${sP.bend.toFixed(1)}°`);
set('Tempo', 'setup', `${ph[0]} s neutral plank`); set('Tempo', 'peak', `${r1(ph[1] - ph[0])} s push, ${r1(ph[2] - ph[1])} s hold, ${r1(ph[3] - ph[2])} s release, ${r1(D - ph[3])} s plank`);

X.fitMeasure(ex, 'trunkFlexion');
console.log(`Protraction Plank: wrote ${L.write(ex)} rise ${rise.toFixed(1)} elbow ${sS.elbow.toFixed(1)}/${sP.elbow.toFixed(1)} sweep ${JSON.stringify(sw)}`);
X.finishChecks(ex, 'protraction-plank', { arm: sw.arm, leg: sw.leg, floor: sw.floor });
if (rise < 1) { console.error('FAIL: the push does not lift the upper back'); process.exitCode = 1; }
