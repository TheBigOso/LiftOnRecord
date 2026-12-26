// Resistance Band Sitting Floor Tibialis Press:
// long sitting on the floor, legs straight in front, hands on the floor
// behind the hips (planted), trunk tall and leaning back a little. A band looped low round a rack upright in front of the
// feet is hooked over the top of the right forefoot. From the foot pointed (the band drawing it forward) the ankle pulls
// the toes up toward the shin against the band, pause, then the foot lets go slowly. The heel stays down; only the ankle
// moves. Left leg planted (contact). Authored on the right. Long-sit base from b4-shoulders2 longSit, hands as
// gear-g3attach handsOn; band end body-mounted on the forefoot (build/families/b8-37.js ankleBand with a forefoot offset).
const L = require('./lib');
const { V, Q, r1, clone } = L;
const H = require('./families/hips');
const G = require('./families/gear-g3attach');
const BC = require('./families/b5-bandcore');
const B2 = require('./families/b4-shoulders2');
const K = require('./families/b7-08');
const X = require('./families/b8-37');

const m = K.meta({
  id: 'resistance-band-sitting-floor-tibialis-press', name: 'Resistance Band Sitting Floor Tibialis Press', url: '',
  aliases: ['Seated band dorsiflexion', 'Long-sit banded tibialis raise', 'Band ankle dorsiflexion on the floor'], bodyPart: 'Calves (shin, tibialis anterior)', secondary: [],
  equipment: ['Resistance band', 'Rack upright (low band anchor in front)', 'Mat'], mechanics: 'Isolation (ankle dorsiflexion)', plane: 'Sagittal', side: 'right', cam: 'side',
  muscles: { target: [], synergist: [], stabilizer: ['core', 'quads_r'], lengthened: ['calves_r'] },
  notes: { calves_r: 'The calf lengthens as the toes come up. The main movers, tibialis anterior and the toe extensors on the front of the shin, are not separate regions on this rig, so they do not glow.', quads_r: 'Keep the knee straight (clinical opinion).', core: 'Holds the trunk up in long sitting (clinical opinion).' },
  breathing: { pattern: 'Breathe out as the toes pull up, breathe in as the foot lets go.', cadence: 'About 1 s up, 0.5 s hold, 1.5 s down' },
  rx: { reps: '15-25 per side', tempo: '1-1-2-0', progression: 'Stronger band, or slide farther from the upright' },
  ph: [['Long sit, band on the foot', 0.8, 'Sit tall with the legs straight, hands behind you, band from the low anchor over the top of the right foot; let the band point the foot.'], ['Pull the toes up', 1.2, 'Breathe out and pull the toes up toward the shin against the band.'], ['Hold', 0.5, 'Pause with the toes pulled up; heel stays down.'], ['Let go slowly', 1.8, 'Breathe in and let the band point the foot slowly.'], ['Reset', 0.7, 'Keep a little band tension; repeat, then switch feet.']],
  mistakes: [['Bending the knee', 'Keep the leg straight; only the ankle moves.'], ['Turning the foot in or out', 'Pull straight up toward the shin.'], ['Letting the band snap the foot', 'Lower over about 2 s.']],
  kin: [['Ankle', 'From about 35 degrees plantar flexion to about 10 degrees dorsiflexion (clinical opinion)', []], ['Knee', 'Straight (clinical opinion)', []], ['Band', 'Low anchor in front, over the forefoot (elastic resistance, Andersen 2010)', ['andersen2010']], ['Tempo', 'Controlled (clinical opinion)', []]],
  safety: { cautions: ['Cramp at the front of the shin: stop and rest.'], modify: ['Tight hamstrings: sit on a folded towel or bend the knees slightly.'], regressions: ['Same movement without a band.'], progressions: ['Stronger band.', 'Standing tibialis raise against a wall.'] },
  act: { quads_r: [0.1, 0.15], core: [0.1, 0.15] },
  props: [{ id: 'mat', kind: 'mat', center: [40, 0, 0], size: [180, 0.6, 70] }],
  guides: [{ id: 'toePath', kind: 'path', joint: 'toe_r', from: 0.8, to: 2.0, label: 'Toes pull up toward the shin' }],
  checks: { stillJoints: ['pelvis', 'knee_r', 'ankle_r'], plantedContacts: ['arm_r', 'arm_l', 'leg_l'] },
});

const S = B2.longSit({ lean: 6 });
const legL = S.contacts[1];
const Wb = L.fk(S.pose, [legL]);
const arms = ['r', 'l'].map((s) => H.handC(s, [-1, 0.1, s === 'r' ? 0.5 : -0.5]));
const HAND = { r: [r1(Wb.hip_r.p[0] - 20), 2.7, 18], l: [r1(Wb.hip_r.p[0] - 20), 2.7, -18] };
const contacts = [...arms, legL];
const A0 = X.ENV('A0', -35), A1 = X.ENV('A1', 10);
function poseAt(f) {
  const p = clone(S.pose); p.ik = { leg_l: clone(S.pose.ik.leg_l) };
  p.ch.ankle_r = { dorsi: r1(A0 + (A1 - A0) * f) };
  return G.handsOn(p, arms, HAND, { protract: -6, elevate: -6 });
}
const { poses, keyframes } = G.rep(poseAt);
const ex = H.module_(m, contacts, poses, keyframes);
const W0 = L.fk(poses.rest, contacts), Wt = L.fk(poses.top, contacts), Wm = L.fk(poseAt(0.5), contacts);
// band end on the top of the forefoot (ankle frame): 75% of the way to the toe joint, 3 cm out on the dorsal side
const up = V.norm(V.cross(V.sub(Wm.toe_r.p, Wm.ankle_r.p), [0, 0, 1])); // dorsal side for a right foot pointing forward / up
const ptW = V.add(V.lerp(Wm.ankle_r.p, Wm.toe_r.p, 0.75), V.scale(up, -3));
const OFF = Q.rot(Q.conj(Wm.ankle_r.q), V.sub(ptW, Wm.ankle_r.p)).map(r1);
const rk = BC.uprightX(r1(Wm.toe_r.p[0] + X.ENV('AXD', 60)), r1(Wm.toe_r.p[2]), { toward: 1, hookY: 140 }), ANCHOR = rk.anchor(X.ENV('AY', 16));
ex.props = ex.props.concat([rk.prop, X.ankleBand(ANCHOR, { off: OFF })]);
const P = X.ankleProbe(ANCHOR, { off: OFF, skip: /^(foot)_r$/ });
const rep = H.loopReport(ex, { planted: ['arm_r', 'arm_l', 'leg_l'], probe: P.probe });
const set = H.setKin(ex);
const dorsi = (W) => Math.round(H.dorsiOf(W, 'r'));
set('Ankle', 'setup', `Pointed, ${-poses.rest.ch.ankle_r.dorsi}° plantar flexion (channel)`); set('Ankle', 'peak', `${poses.top.ch.ankle_r.dorsi}° dorsiflexion (channel), toes ${Math.round(Wt.toe_r.p[1] - W0.toe_r.p[1])} cm higher`);
set('Knee', 'setup', `≈${Math.round(H.kneeOf(W0, 'r'))}°`); set('Knee', 'peak', 'Unchanged');
set('Band', 'setup', `Looped round the upright ${Math.round(ANCHOR[0] - W0.toe_r.p[0])} cm beyond the toes at ${ANCHOR[1]} cm; strand ${Math.round(P.len[0])} cm`); set('Band', 'peak', `Strand ${Math.round(P.len[1])} cm with the toes up; at least ${r1(P.line.d)} cm from the body`);
set('Tempo', 'setup', 'Long sit 0.8 s'); set('Tempo', 'peak', '1.2 s up, 0.5 s hold, 1.8 s down');
if (P.line.d < 0.3) X.fail(m.exercise.id, `band through the body ${JSON.stringify(P.line)}`);
if (rep.floor < -0.5) X.fail(m.exercise.id, 'below the floor');
ex.checks.measure = { name: 'trunkFlexion', min: 0, max: Math.ceil(G.trunkLean(W0) + 3) };
console.log(`Sitting Floor Tibialis Press: wrote ${K.finish(ex, rep)}\n  ${JSON.stringify(rep)} off ${OFF} line ${JSON.stringify(P.line)} len ${P.len.map(Math.round)} dorsi ${dorsi(W0)}..${dorsi(Wt)}`);
