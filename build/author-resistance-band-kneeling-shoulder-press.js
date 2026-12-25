// Resistance Band Kneeling Shoulder Press: tall kneeling,
// both knees on the floor about hip width, toes tucked, hips over the knees (planted leg contacts, b5-cablepush
// tallKneel), facing a rack about half a metre in front. One band per hand is looped round the foot of each rack upright
// (just off the floor), so the strands run up in front of the arms to a handle in each hand at the shoulders, palms
// forward, elbows under the wrists. (Strands rising from under the knees were tried first; they cut through the upper
// arms near the elbows.) Both hands press straight up to near lockout over the shoulders and
// lower under control. Press path from b4-shoulders2 pressKeys (right arm solved, left mirrored). Bilateral.
const L = require('./lib');
const { V, r1, clone } = L;
const H = require('./families/hips');
const S2 = require('./families/b4-shoulders2');
const P = require('./families/b5-cablepush');
const B5 = require('./families/b5-bandpush');
const G10 = require('./families/b6-10');
const K = require('./families/b7-08');
const { both } = require('./families/gear-g3attach');

const m = K.meta({
  id: 'resistance-band-kneeling-shoulder-press', name: 'Resistance Band Kneeling Shoulder Press', url: '',
  aliases: ['Tall-kneeling band shoulder press', 'Kneeling banded overhead press', 'Band half-kneeling press (both knees)'], bodyPart: 'Shoulders (deltoids)', secondary: ['Triceps', 'Upper chest', 'Core'],
  equipment: ['Resistance band (two)', 'Rack (low band anchors)', 'Mat'], mechanics: 'Compound (shoulder and elbow)', plane: 'Frontal', side: 'bilateral', cam: 'front',
  muscles: { target: both('ant_deltoid', 'lat_deltoid'), synergist: both('triceps', 'upper_traps', 'serratus'), stabilizer: [...both('pec', 'glute_max', 'obliques'), 'core'] },
  notes: { ant_deltoid_r: 'Main mover of the press (Saeterbakken 2013).', lat_deltoid_r: 'Abducts the arm through the press (Saeterbakken 2013).', triceps_r: 'Extends the elbows (clinical opinion).', upper_traps_r: 'Upwardly rotate the shoulder blades near the top (clinical opinion).', serratus_r: 'Upwardly rotates the shoulder blades (clinical opinion).', glute_max_r: 'Holds the hips extended in tall kneeling (clinical opinion).', core: 'Kneeling removes leg drive, so the trunk must stay braced (Saeterbakken 2013).' },
  breathing: { pattern: 'Breathe out as you press, breathe in as you lower.', cadence: 'About 1.2 s up, 0.3 s pause, 1.8 s down' },
  rx: { reps: '10-15', tempo: '1-0-2-0', progression: 'Stronger band, or kneel farther from the rack' },
  ph: [['Handles at the shoulders', 0.6, 'Tall kneel facing the rack, bands looped low on the uprights, glutes tight; handles at the shoulders, palms forward.'], ['Press', 1.2, 'Breathe out and press both hands straight up over the shoulders.'], ['Top', 0.3, 'Arms nearly straight, biceps by the ears; ribs down.'], ['Lower', 1.8, 'Breathe in and lower the handles back to the shoulders slowly.'], ['Reset', 0.5, 'Elbows under the wrists; repeat.']],
  mistakes: [['Arching the low back', 'Squeeze the glutes and keep the ribs down.'], ['Sitting back on the heels', 'Keep the hips stacked over the knees.'], ['Pressing forward', 'Press straight up so the hands end over the shoulders.'], ['Shrugging at the bottom', 'Start with the shoulders down.']],
  kin: [['Shoulder elevation', 'From about 80 to 165 degrees (clinical opinion; Saeterbakken 2013)', ['saeterbakken2013']], ['Elbow flexion', 'About 90 degrees at the bottom to nearly straight (clinical opinion)', []], ['Kneeling base', 'Tall kneel: hips over the knees, trunk upright (clinical opinion)', []], ['Band', 'Looped low round the rack uprights in front; elastic resistance (Andersen 2010)', ['andersen2010']], ['Tempo', 'Controlled (clinical opinion)', []]],
  safety: { cautions: ['Use a mat under the knees.'], modify: ['Knee discomfort: more padding, or press seated.'], regressions: ['Band seated shoulder press.'], progressions: ['Half-kneeling version.', 'Stronger band.'] },
  act: { ant_deltoid_r: [0.25, 0.85], ant_deltoid_l: [0.25, 0.85], lat_deltoid_r: [0.2, 0.75], lat_deltoid_l: [0.2, 0.75], triceps_r: [0.2, 0.7], triceps_l: [0.2, 0.7], upper_traps_r: [0.15, 0.45], upper_traps_l: [0.15, 0.45], serratus_r: [0.15, 0.4], serratus_l: [0.15, 0.4], pec_r: [0.1, 0.25], pec_l: [0.1, 0.25], glute_max_r: [0.25, 0.32], glute_max_l: [0.25, 0.32], obliques_r: [0.15, 0.25], obliques_l: [0.15, 0.25], core: [0.25, 0.4] },
  props: [{ id: 'mat', kind: 'mat', center: [-10, 0, 0], size: [120, 0.6, 70] }],
  guides: [{ id: 'handPath', kind: 'path', joint: 'wrist_r', from: 0.6, to: 1.8, label: 'Hands press overhead' }],
  checks: { plantedContacts: ['leg_r', 'leg_l'] },
});

const ENV = (k, d) => +(process.env[k] ?? d);
const kn = P.tallKneel({ toePitch: 78, width: 12 }), contacts = kn.contacts;
const base = clone(kn.pose); base.ch.neck_c7 = { rot: 0, flex: 0 }; base.ch.head_c1 = { rot: 0, flex: 0 };
const FS = [0, 0.2, 0.4, 0.6, 0.8, 1];
const { poses: pk, err } = S2.pressKeys(base, Object.fromEntries(FS.map((f, i) => [`k${i}`, f])), { plane: 30, elev0: 80, topFlex: 10, dz: 4 });
const keys = FS.map((f, i) => pk[`k${i}`]);
const { poses, keyframes } = G10.repKeys(m, keys, FS);
const ex = H.module_(m, contacts, poses, keyframes);
const W0 = L.fk(poses.k0, contacts);
// one band per hand looped round the foot of each rack upright in front
const BP = require('./families/b5-bandpull');
const RP = BP.rackPair({ x: r1(W0.knee_r.p[0] + ENV('FX', 55) + 3), y: 4, width: r1(2 * (W0.knee_r.p[2] + ENV('OUT', 18))), hookY: 140 });
ex.props = ex.props.concat([RP.rack, ...RP.bands]);
const hc = K.minProbe((W) => { const a = K.handClear(W, 'r', { r: 2 }); return a; });
const rep = G10.bandCheck(m.exercise.id, ex, { minLine: 0.5, probe: hc.probe });
if (hc.d < 0) { console.error(`FAIL: hand into the body ${JSON.stringify(hc)}`); process.exitCode = 1; }
const Wb = L.fk(poses.k0, contacts), Wt = L.fk(poses.k5, contacts), set = H.setKin(ex);
set('Shoulder elevation', 'setup', `${K.d0(K.humElev(Wb))} (handles at the shoulders)`); set('Shoulder elevation', 'peak', `${K.d0(K.humElev(Wt))} at the top`);
set('Elbow flexion', 'setup', `${K.d0(K.elbowAng(Wb))}`); set('Elbow flexion', 'peak', `${K.d0(K.elbowAng(Wt))} (not locked)`);
set('Kneeling base', 'setup', `Knees ${r1(2 * Math.abs(Wb.knee_r.p[2]))} cm apart, hip joints ${r1(Wb.hip_r.p[1])} cm up, trunk ${K.d0(K.trunkLean(Wb))} from vertical`); set('Kneeling base', 'peak', 'Unchanged');
set('Band', 'setup', `Looped round the foot of each rack upright ${r1(RP.anchors.r[0] - Wb.knee_r.p[0])} cm in front of the knees, ${2 * RP.anchors.r[2]} cm apart; strands ${rep.strand[0]} cm`); set('Band', 'peak', `Strands ${rep.strand[1]} cm at the top; at least ${r1(rep.line.d)} cm from the body`);
set('Tempo', 'setup', 'Pause 0.6 s at the shoulders'); set('Tempo', 'peak', '1.2 s up, 0.3 s pause, 1.8 s down, 0.5 s pause');
console.log(`Band Kneeling Shoulder Press: wrote ${K.finish(ex, rep)}\n  err ${JSON.stringify(err)} hand ${JSON.stringify(hc)}\n  ${JSON.stringify(rep)}`);
