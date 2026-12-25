// Resistance Band Seated Hamstring Curl: seated tall on the
// end of a flat bench facing a rack, hands on the bench behind the hips (planted), left foot flat on the floor (planted).
// A band looped low round the rack upright in front runs back to the right ankle (looped round the lower shin). The right
// leg starts reaching forward (knee about 25 degrees, heel off the floor); the knee bends, pulling the heel back and down
// under the knee to about 105 degrees against the band, squeeze, then the leg straightens slowly. Authored on the right.
// Seat and arms as in author-cable-seated-leg-extension.js (gear-g3attach seatedBase / handsOn). The band end is a
// body-mounted band prop (attach ankle_r with an offset up the shin; the player draws the strand to it).
const L = require('./lib');
const { V, r1, clone } = L;
const H = require('./families/hips');
const EQ = require('./families/equip');
const G = require('./families/gear-g3attach');
const BC = require('./families/b5-bandcore');
const K = require('./families/b7-08');

const m = K.meta({
  id: 'resistance-band-seated-hamstring-curl', name: 'Resistance Band Seated Hamstring Curl', url: '',
  aliases: ['Seated band leg curl', 'Seated banded knee flexion', 'Band seated single-leg hamstring curl'], bodyPart: 'Thighs (hamstrings)', secondary: ['Calves'],
  equipment: ['Resistance band', 'Rack (low band anchor)', 'Flat bench'], mechanics: 'Isolation (knee flexion)', plane: 'Sagittal', side: 'right', cam: 'side',
  muscles: { target: ['hamstrings_r'], synergist: ['calves_r'], stabilizer: ['core', 'hip_flexors_r', 'quads_l'], lengthened: ['quads_r'] },
  notes: { hamstrings_r: 'Bend the knee against the band; seated (hip flexed) curls load the hamstrings at a longer length (clinical opinion).', calves_r: 'Gastrocnemius assists knee flexion (clinical opinion).', hip_flexors_r: 'Hold the thigh on the bench (clinical opinion).', quads_l: 'Steady the planted leg (clinical opinion).', core: 'Keeps the trunk tall (clinical opinion).', quads_r: 'Lengthen as the knee bends (clinical opinion).' },
  breathing: { pattern: 'Breathe out as the heel pulls back, breathe in as the leg straightens.', cadence: 'About 1.2 s back, 0.5 s squeeze, 1.8 s forward' },
  rx: { reps: '12-15 per side', tempo: '1-1-2-0', progression: 'Stronger band, or move the bench farther from the rack' },
  ph: [['Leg forward', 0.8, 'Sit tall facing the rack, band from the low anchor round the right shin, leg reaching forward.'], ['Curl', 1.2, 'Breathe out and pull the heel back and down under the knee.'], ['Squeeze', 0.5, 'Squeeze the hamstring with the heel under the knee.'], ['Straighten', 1.8, 'Breathe in and let the band draw the leg forward slowly.'], ['Reset', 0.7, 'Stop just short of straight; repeat, then switch legs.']],
  mistakes: [['Leaning back to help', 'Sit tall; only the knee moves.'], ['Thigh lifting off the bench', 'Keep the thigh down.'], ['Letting the band snap the leg out', 'Straighten slowly, about two seconds.']],
  kin: [['Knee flexion', 'From about 25 to about 105 degrees (clinical opinion)', []], ['Hip', 'Thigh on the bench, trunk tall (clinical opinion)', []], ['Band', 'Low anchor in front, round the lower shin; elastic resistance (Andersen 2010)', ['andersen2010']], ['Tempo', 'Controlled (clinical opinion)', []]],
  safety: { cautions: ['Make sure the band is secure on the shin and the upright before loading it.', 'Hamstring cramp: stop and straighten the leg.'], modify: ['Knee discomfort: a smaller range.'], regressions: ['Band standing leg curl.'], progressions: ['Stronger band.', 'Pause 2 s at the top.'] },
  act: { hamstrings_r: [0.15, 0.8], calves_r: [0.1, 0.3], hip_flexors_r: [0.1, 0.18], quads_l: [0.1, 0.15], core: [0.1, 0.18] },
  guides: [{ id: 'anklePath', kind: 'path', joint: 'ankle_r', from: 0.8, to: 2.0, label: 'Heel pulls back under the knee' }],
  checks: { stillJoints: ['pelvis', 'ankle_l'], plantedContacts: ['arm_r', 'arm_l', 'leg_l'] },
});

const ENV = (k, d) => +(process.env[k] ?? d);
const K0 = ENV('K0', 25), K1 = ENV('K1', 105);
const S = G.seatedBase({ half: 11, toe: 4, hipAbd: 3, pitch: 12, handBack: 14, handZ: 12.5, benchLen: 70 });
const contacts = [...S.contacts.arms, S.contacts.legs[1]];
function poseAt(f) {
  let p = clone(S.pose);
  p.ik = { leg_l: { target: S.FOOT.l.slice(), weight: 1 } };
  p = H.fitLeg(p, 'l', S.contacts.legs[1], S.FOOT.l, { rot: -4 });
  p.ch.hip_r = { flex: r1(p.ch.hip_l.flex + 6), abd: 3, rot: -4 }; p.ch.knee_r = { flex: r1(K0 + (K1 - K0) * f) }; p.ch.ankle_r = { dorsi: r1(5 - 10 * f) };
  return G.handsOn(p, S.contacts.arms, S.HAND, { protract: -8, elevate: -8 });
}
const { poses, keyframes } = G.rep(poseAt);
const ex = H.module_(m, contacts, poses, keyframes);
const Wr = L.fk(poses.rest, contacts);
const OFF = [0, 7, 0]; // in the ankle frame: 7 cm up the shin from the ankle joint
const end0 = V.add(Wr.ankle_r.p, L.Q.rot(Wr.ankle_r.q, OFF));
const AX = r1(Wr.knee_r.p[0] + ENV('AXD', 85)), AY = ENV('AY', 12), AZ = r1(end0[2]);
const rk = BC.uprightZ(AX, AZ, { toward: -1, hookY: 140, facing: -1 }), ANCHOR = rk.anchor(AY);
const band = { id: 'band', kind: 'band', color: '#d9534f', anchor: ANCHOR, attach: { joint: 'ankle_r', offset: OFF } };
ex.props = [S.bench.prop, rk.prop, band];
let footMin = 1e9, line = { d: 1e9 }, len = [1e9, -1e9], bench = 1e9;
const seat = S.bench.prop;
const rep = H.loopReport(ex, { planted: ['arm_r', 'arm_l', 'leg_l'], probe: (W, pz, t) => {
  footMin = Math.min(footMin, H.bottomOf(W, 'foot_r'));
  const e = V.add(W.ankle_r.p, L.Q.rot(W.ankle_r.q, OFF)), c = EQ.lineClear(W, ANCHOR, e, 0.6, { skip: /^(shank|calf|foot)_r$/ });
  if (c.d < line.d) line = { d: +c.d.toFixed(2), id: c.id, t: +t.toFixed(2) };
  const l = V.len(V.sub(e, ANCHOR)); len = [Math.min(len[0], l), Math.max(len[1], l)];
  // shin and foot stay in front of the bench's front edge (below the seat top)
  const front = S.bench.seatX ? S.bench.seatX[1] : seat.center[0] + seat.size[0] / 2;
  for (const j of ['ankle_r', 'toe_r']) if (W[j].p[1] < seat.size[1]) bench = Math.min(bench, W[j].p[0] - front);
} });
const Wt = L.fk(poses.top, contacts), set = H.setKin(ex);
set('Knee flexion', 'setup', `≈${Math.round(H.kneeOf(Wr, 'r'))}° (leg reaching forward, heel ${r1(footMin)} cm or more off the floor)`); set('Knee flexion', 'peak', `≈${Math.round(H.kneeOf(Wt, 'r'))}°, heel under the knee`);
set('Hip', 'setup', `≈${poses.rest.ch.hip_r.flex}° flexion, trunk ${Math.round(G.trunkLean(Wr))}° back of vertical`); set('Hip', 'peak', 'Unchanged');
set('Band', 'setup', `Looped round the rack upright ${r1(AX - Wr.knee_r.p[0])} cm in front of the knee, ${AY} cm up; strand ${Math.round(len[0])} cm`); set('Band', 'peak', `Strand ${Math.round(len[1])} cm with the heel back; at least ${r1(line.d)} cm from the body`);
set('Tempo', 'setup', 'Seated 0.8 s'); set('Tempo', 'peak', '1.2 s back, 0.5 s squeeze, 1.8 s forward, 0.7 s reset');
if (footMin < 0.5) { console.error('FAIL: moving foot scuffs the floor'); process.exitCode = 1; }
if (line.d < 0.3) { console.error(`FAIL: band through the body ${JSON.stringify(line)}`); process.exitCode = 1; }
if (bench < 1) { console.error(`FAIL: foot under the bench edge ${bench}`); process.exitCode = 1; }
console.log(`Seated Hamstring Curl: wrote ${K.finish(ex, rep, { measure: 'kneeFlexion' })}\n  ${JSON.stringify(rep)} footR ${footMin.toFixed(2)} line ${JSON.stringify(line)} len ${len.map(Math.round)} bench ${bench.toFixed(1)}`);
