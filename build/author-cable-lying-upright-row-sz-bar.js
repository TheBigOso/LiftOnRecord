// Cable Lying Upright Row (SZ bar): lying face up
// on a mat, legs long, the feet toward a cable tower, both hands on a cable bar (overhand, hands about 25 cm apart) on
// the cable from a pulley a little above the feet, so the cable runs above the legs. From the arms long with the bar just
// over the thighs, the elbows lead out to the sides and toward the head while the bar travels up along the body to just
// under the chin (the upright row turned on its back), pause, and return under control. The upper arms stay just off the
// mat. Bilateral (right arm solved, left mirrored). Built with build/families/b7-05.js supineBar (core-a lie base).
// Note: the player has no angled (SZ / EZ) cable bar mesh, so the bar is drawn straight; the grip width and hand angle
// follow the SZ bar's inner grip.
const L = require('./lib');
const { V, r1 } = L;
const H = require('./families/hips');
const C = require('./families/eq-cable');
const M = require('./families/b7-05');

const ID = 'cable-lying-upright-row-sz-bar';
const meta = M.meta({
  id: ID, name: 'Cable Lying Upright Row (SZ bar)', url: '',
  aliases: ['Supine cable upright row', 'Lying cable EZ-bar upright row', 'Floor cable upright row'], bodyPart: 'Shoulders (lateral deltoid)', secondary: ['Upper trapezius', 'Biceps'], equipment: ['Cable machine (low pulley)', 'SZ (EZ) cable bar', 'Mat'],
  mechanics: 'Compound (shoulder abduction, elbow flexion)', plane: 'Frontal', side: 'bilateral', cam: 'threeQuarter',
  muscles: { target: ['lat_deltoid_r', 'lat_deltoid_l'], synergist: ['upper_traps_r', 'upper_traps_l', 'ant_deltoid_r', 'ant_deltoid_l', 'biceps_r', 'biceps_l'], stabilizer: ['core', 'forearm_flexors_r', 'forearm_flexors_l', 'infraspinatus_r', 'infraspinatus_l'], lengthened: [] },
  notes: { lat_deltoid_r: 'Raises the elbows out to the sides (gripwidth2013; Campos 2020).', lat_deltoid_l: 'Raises the elbows out to the sides (gripwidth2013; Campos 2020).', upper_traps_r: 'Rotates the shoulder blade upward; less trunk work lying down (clinical opinion; gripwidth2013).', upper_traps_l: 'Rotates the shoulder blade upward (clinical opinion; gripwidth2013).', ant_deltoid_r: 'Assists as the bar rises (clinical opinion).', ant_deltoid_l: 'Assists as the bar rises (clinical opinion).', biceps_r: 'Bend the elbows (clinical opinion).', biceps_l: 'Bend the elbows (clinical opinion).', core: 'Keeps the ribs down (clinical opinion).', forearm_flexors_r: 'Grip the bar (clinical opinion).', forearm_flexors_l: 'Grip the bar (clinical opinion).', infraspinatus_r: 'Steadies the humeral head (clinical opinion).', infraspinatus_l: 'Steadies the humeral head (clinical opinion).' },
  breathing: { pattern: 'Exhale as the bar comes up to the chin, inhale as it returns.', cadence: 'About 1.4 s up, 0.5 s hold, 1.9 s down' },
  rx: { reps: '10-15', tempo: '1-0.5-2-0', progression: 'Add a plate on the stack once 15 smooth reps are easy' },
  phases: M.phases5(['setup', 'pull', 'hold', 'return', 'reset'], ['Bar over the thighs', 'Pull to the chin', 'Hold', 'Return with control', 'Reset'],
    ['Lie on your back, feet toward the tower; hold the SZ bar on the inner grips, arms long, bar just over the thighs.', 'Breathe out and lead with the elbows out to the sides as the bar travels up along the body to the chin.', 'Elbows out wide and level with the shoulders; bar just under the chin.', 'Breathe in and let the bar travel back over the thighs slowly.', 'Keep the bar just off the thighs; repeat.']),
  mistakes: [['Leading with the hands', 'Lead with the elbows; the hands follow.'], ['Driving the elbows past shoulder level', 'Stop with the elbows about level with the shoulders.'], ['Dragging the bar on the body', 'Keep it a hand-width off the body.'], ['Letting the cable snap the arms back', 'Return in about 2 s.']],
  kin: [['Shoulder abduction', 'Upper arms out to about shoulder level at the top (clinical opinion; gripwidth2013)', ['gripwidth2013', 'campos2020']], ['Elbow flexion', 'From near straight to about 90-120 degrees (clinical opinion)', []], ['Grip', 'Overhand on the SZ inner grips, about 25 cm apart (clinical opinion)', ['gripwidth2013']], ['Cable', 'Pulley past the feet, a little above the feet (standard setup)', []], ['Tempo', 'Controlled, slower return (clinical opinion)', []]],
  safety: { cautions: ['Shoulder pinching: keep the elbows at or below shoulder level and use a wider grip.'], modify: ['Wrist discomfort: the SZ angles help; or use a rope.'], regressions: ['Cable lying floor front raise.'], progressions: ['Heavier stack.', 'Pause at the top.'] },
  act: { lat_deltoid_r: [0.1, 0.72], lat_deltoid_l: [0.1, 0.72], upper_traps_r: [0.08, 0.45], upper_traps_l: [0.08, 0.45], ant_deltoid_r: [0.08, 0.38], ant_deltoid_l: [0.08, 0.38], biceps_r: [0.05, 0.35], biceps_l: [0.05, 0.35], core: [0.08, 0.16], forearm_flexors_r: [0.15, 0.28], forearm_flexors_l: [0.15, 0.28], infraspinatus_r: [0.05, 0.2], infraspinatus_l: [0.05, 0.2] },
  guides: [{ id: 'elbowPath', kind: 'path', joint: 'elbow_r', from: 0.6, to: 2.0, label: 'Elbows lead out' }],
  checks: { stillJoints: ['pelvis'] },
});

const Z = 12.5, TH0 = 13, D2R = Math.PI / 180, R0 = L.reach(6) + 7.2;
const G0 = (W) => { const S = W.shoulder_r.p, h = Math.sqrt(R0 * R0 - (Z - S[2]) ** 2); return [S[0] + h * Math.cos(TH0 * D2R), S[1] + h * Math.sin(TH0 * D2R), Z]; };
const G1 = (W) => { const S = W.shoulder_r.p; return [S[0] + +(process.env.G1X ?? 2), +(process.env.G1Y ?? 33), Z]; };
const gripAt = (k, W) => { const a = G0(W), b = G1(W), g = V.add(a, V.scale(V.sub(b, a), k)); g[1] += +(process.env.BUMP ?? 6) * Math.sin(Math.PI * k); g[2] = Z; return g; };
const EDIR = V.norm([+(process.env.EX ?? -0.1), +(process.env.EY ?? 0.1), 0.95]);
const elbowAt = (k, W) => V.add(W.shoulder_r.p, V.scale(V.norm(V.add(V.scale([0.98, 0, 0.2], 1 - k), V.scale(EDIR, k))), L.UA));
const palmAt = (k) => V.norm([0.5 * k, -1, 0]);
const r = M.supineBar({ meta, id: ID, gripAt, palmAt, elbowAt, wElbowAt: (k) => 0.1 + 0.3 * k, guess: { plane: 60, elev: 15, axial: 0, pron: 90, flex: 8 }, pulleyY: 36, barLen: 50, half: 18, N: 12 });
const { ex, poses, contacts } = r;
if (r.elbowFloor < 4) M.fail(ID, `elbow on / through the mat (${r.elbowFloor.toFixed(1)})`);
const Ws = L.fk(poses.start, contacts), We = L.fk(poses.end, contacts), set = H.setKin(ex), d = M.deg;
const abd = (W) => V.angle(V.sub(W.elbow_r.p, W.shoulder_r.p), V.sub(W.pelvis.p, W.neck_c7.p));
set('Shoulder abduction', 'setup', `${d(abd(Ws))} from the trunk line (arms long)`); set('Shoulder abduction', 'peak', `${d(abd(We))} from the trunk line (elbows out, about shoulder level)`);
set('Elbow flexion', 'setup', d(C.elbowAng(Ws))); set('Elbow flexion', 'peak', d(C.elbowAng(We)));
set('Grip', 'setup', `Overhand, hands ${r.width[0]} cm apart (SZ inner grips; bar drawn straight)`); set('Grip', 'peak', 'Unchanged');
set('Cable', 'setup', `Pulley ${r.A[1]} cm high past the feet`); set('Cable', 'peak', `Clears the body by at least ${r.rep.lineMin} cm; bar ${r.barClr.d} cm clear; elbows at least ${r.elbowFloor.toFixed(0)} cm up`);
set('Tempo', 'setup', 'Pause 0.6 s at the bottom'); set('Tempo', 'peak', '1.4 s up, 0.5 s hold, 1.9 s down');
console.log(`${ID}: wrote ${L.write(ex)}\n  err ${M.maxErr(r.err)} ${JSON.stringify(r.err.end)} ${JSON.stringify(r.rep.lines)} bar ${JSON.stringify(r.barClr)} width ${r.width} jump ${JSON.stringify(r.jump)} elbowY ${r.elbowFloor.toFixed(1)} abd ${abd(We).toFixed(0)} elbow ${C.elbowAng(We).toFixed(0)}`);
