// Cable Lying Floor Front Raise: lying face up on
// a mat, legs long, the feet toward a cable tower. Both hands hold a straight cable bar (overhand, shoulder width) on the
// cable from a pulley set a little above the feet, so the cable runs above the legs. From the bar just over the thighs,
// arms long with a soft fixed elbow, the arms raise the bar in an arc until it is straight above the shoulders (shoulder
// flexion to about 90 degrees), pause, and lower it back over the thighs under control. Head, back and legs stay on the
// mat. Bilateral (right arm solved, left mirrored). Built with build/families/b7-05.js supineBar (core-a lie base).
const L = require('./lib');
const { V, r1 } = L;
const H = require('./families/hips');
const C = require('./families/eq-cable');
const M = require('./families/b7-05');

const ID = 'cable-lying-floor-front-raise';
const meta = M.meta({
  id: ID, name: 'Cable Lying Floor Front Raise', url: '',
  aliases: ['Supine cable front raise', 'Lying cable bar front raise', 'Floor cable front raise'], bodyPart: 'Shoulders (anterior deltoid)', secondary: ['Upper chest (clavicular pectoralis)', 'Serratus anterior'], equipment: ['Cable machine (low pulley)', 'Straight cable bar', 'Mat'],
  mechanics: 'Isolation (shoulder flexion)', plane: 'Sagittal', side: 'bilateral', cam: 'side',
  muscles: { target: ['ant_deltoid_r', 'ant_deltoid_l'], synergist: ['pec_r', 'pec_l', 'serratus_r', 'serratus_l', 'biceps_r', 'biceps_l'], stabilizer: ['core', 'triceps_r', 'triceps_l', 'forearm_flexors_r', 'forearm_flexors_l'], lengthened: ['lats_r', 'lats_l'] },
  notes: { ant_deltoid_r: 'Prime mover of shoulder flexion (Campos 2020; Franke 2015).', ant_deltoid_l: 'Prime mover of shoulder flexion (Campos 2020; Franke 2015).', pec_r: 'Clavicular fibres assist flexion (clinical opinion).', pec_l: 'Clavicular fibres assist flexion (clinical opinion).', serratus_r: 'Rotates the shoulder blade upward (clinical opinion).', serratus_l: 'Rotates the shoulder blade upward (clinical opinion).', biceps_r: 'Long head assists flexion (clinical opinion).', biceps_l: 'Long head assists flexion (clinical opinion).', core: 'Keeps the ribs down on the mat (clinical opinion).', triceps_r: 'Hold the soft elbow (clinical opinion).', triceps_l: 'Hold the soft elbow (clinical opinion).', forearm_flexors_r: 'Grip the bar (clinical opinion).', forearm_flexors_l: 'Grip the bar (clinical opinion).', lats_r: 'Lengthen as the arms rise (clinical opinion).', lats_l: 'Lengthen as the arms rise (clinical opinion).' },
  breathing: { pattern: 'Exhale as the bar rises, inhale as it lowers.', cadence: 'About 1.4 s up, 0.5 s hold, 1.9 s down' },
  rx: { reps: '10-15', tempo: '1-0.5-2-0', progression: 'Add a plate on the stack once 15 strict reps are easy' },
  phases: M.phases5(['setup', 'raise', 'hold', 'lower', 'reset'], ['Bar over the thighs', 'Raise', 'Hold above the shoulders', 'Lower with control', 'Reset'],
    ['Lie on your back, feet toward the tower; hold the cable bar overhand, arms long, bar just over the thighs.', 'Breathe out and raise the bar in an arc, arms long, until it is above the shoulders.', 'Hold with the bar straight above the shoulders; keep the ribs down.', 'Breathe in and lower the bar back over the thighs slowly.', 'Keep the bar just off the thighs; repeat.']),
  mistakes: [['Bending the elbows to lift', 'Keep the same soft bend; the arms stay long.'], ['Arching the low back', 'Keep the ribs down and the back on the mat.'], ['Resting the bar on the thighs', 'Stop just above them to keep the tension.'], ['Letting the cable pull the bar down fast', 'Lower in about 2 s.']],
  kin: [['Shoulder flexion', 'From about 15-20 degrees to about 90 degrees (bar above the shoulders) (clinical opinion); the anterior deltoid is the prime mover (Campos 2020)', ['campos2020', 'franke2015']], ['Elbow flexion', 'Soft and fixed, about 5-15 degrees (clinical opinion)', []], ['Grip', 'Overhand, about shoulder width (clinical opinion)', []], ['Cable', 'Pulley past the feet, a little above the feet (standard setup)', []], ['Tempo', 'Controlled, slower down (clinical opinion)', []]],
  safety: { cautions: ['Lie far enough from the tower that the bar does not drag on the thighs at the bottom.'], modify: ['Shoulder discomfort: stop lower than vertical.'], regressions: ['Dumbbell lying front raise (light).'], progressions: ['Heavier stack.', 'Pause at the top.'] },
  act: { ant_deltoid_r: [0.1, 0.72], ant_deltoid_l: [0.1, 0.72], pec_r: [0.08, 0.38], pec_l: [0.08, 0.38], serratus_r: [0.08, 0.3], serratus_l: [0.08, 0.3], biceps_r: [0.06, 0.2], biceps_l: [0.06, 0.2], core: [0.1, 0.2], triceps_r: [0.08, 0.14], triceps_l: [0.08, 0.14], forearm_flexors_r: [0.15, 0.25], forearm_flexors_l: [0.15, 0.25] },
  guides: [{ id: 'barPath', kind: 'path', joint: 'wrist_r', from: 0.6, to: 2.0, label: 'Bar arcs up over the shoulders' }],
  checks: { stillJoints: ['pelvis'] },
});

const FLEX = 8, TH0 = +(process.env.TH0 ?? 13), TH1 = 90, Z = 21;
const D2R = Math.PI / 180, R0 = L.reach(FLEX) + 7.2;
// grip on a circle about the shoulder in the x-y plane at a fixed z (constant grip width)
const gripAt = (k, W) => { const S = W.shoulder_r.p, th = (TH0 + (TH1 - TH0) * k) * D2R, h = Math.sqrt(R0 * R0 - (Z - S[2]) ** 2); return [S[0] + h * Math.cos(th), S[1] + h * Math.sin(th), Z]; };
const palmAt = (k) => { const th = (TH0 + (TH1 - TH0) * k) * D2R; return [Math.sin(th), -Math.cos(th), 0]; }; // overhand: palm faces back along the arc
const r = M.supineBar({ meta, id: ID, gripAt, palmAt, flexAt: () => FLEX, guess: { plane: 90, elev: 20, axial: 0, pron: 90, flex: FLEX }, pulleyY: 36, barLen: 60, half: 24 });
const { ex, poses, contacts } = r;
const Ws = L.fk(poses.start, contacts), We = L.fk(poses.end, contacts), set = H.setKin(ex), d = M.deg;
const flexOf = (W) => V.angle(V.sub(W.elbow_r.p, W.shoulder_r.p), V.sub(W.pelvis.p, W.neck_c7.p));
set('Shoulder flexion', 'setup', `${d(flexOf(Ws))} (bar just over the thighs)`); set('Shoulder flexion', 'peak', `${d(flexOf(We))} (bar above the shoulders)`);
set('Elbow flexion', 'setup', d(C.elbowAng(Ws))); set('Elbow flexion', 'peak', d(C.elbowAng(We)));
set('Grip', 'setup', `Overhand, hands ${r.width[0]} cm apart`); set('Grip', 'peak', 'Unchanged');
set('Cable', 'setup', `Pulley ${r.A[1]} cm high past the feet`); set('Cable', 'peak', `Clears the body by at least ${r.rep.lineMin} cm; bar ${r.barClr.d} cm clear`);
set('Tempo', 'setup', 'Pause 0.6 s at the bottom'); set('Tempo', 'peak', '1.4 s up, 0.5 s hold, 1.9 s down');
console.log(`${ID}: wrote ${L.write(ex)}\n  err ${M.maxErr(r.err)} ${JSON.stringify(r.rep.lines)} bar ${JSON.stringify(r.barClr)} width ${r.width} jump ${JSON.stringify(r.jump)} floor ${r.rep.floor}`);
