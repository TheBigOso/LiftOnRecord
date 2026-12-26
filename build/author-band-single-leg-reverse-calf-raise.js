// Band single leg reverse calf raise:
// a banded seated tibialis raise. Sitting tall on a bench (back
// against the upright pad), feet flat, shins about vertical, hands resting on the thighs. A band is looped over the top of
// the right forefoot and anchored low to a rack upright in front of the foot. Keeping the heel on the floor, the right
// foot pulls the toes up toward the shin against the band (about 25 degrees), pauses, and lowers the toes slowly back to
// the floor. The left foot stays flat (planted). The right foot pivots about a fixed point under the heel (per key ik
// target and foot rotation, as the ball pivot of b4-calvesglutes but at the heel); the band is a body-mounted band on the
// right ankle with its end on the top of the forefoot. Seated base from b3-shoulders seated. authoredSide 'right'.
const L = require('./lib');
const { V, Q, r1, clone } = L;
const H = require('./families/hips');
const F = require('./families/b3-shoulders');
const S2 = require('./families/b4-shoulders2');
const B5 = require('./families/b5-bandpush');
const BC = require('./families/b5-bandcore');
const G = require('./families/b6-10');
const EQ = require('./families/equip');
const B8 = require('./families/b8-36');
const ID = 'band-single-leg-reverse-calf-raise';
const meta = B8.meta({
  id: ID, name: 'Band single leg reverse calf raise', url: '',
  aliases: ['Band tibialis raise (single leg)', 'Seated band dorsiflexion', 'Seated banded toe raise'],
  bodyPart: 'Calves', secondary: ['Shins (tibialis anterior)'], equipment: ['Resistance band', 'Rack (band anchor)', 'Bench'], difficulty: 'Beginner',
  mechanics: 'Isolation (ankle dorsiflexion; tibialis anterior)', plane: 'Sagittal', laterality: 'Unilateral (right foot; mirrored for the left)', side: 'right',
  muscles: { target: [], synergist: [], stabilizer: ['quads_r', 'core', 'hip_flexors_r'], lengthened: ['calves_r'] },
  notes: { quads_r: 'Steady the knee.', core: 'Holds the trunk tall.', hip_flexors_r: 'Steady the leg.', calves_r: 'Stretched as the toes pull back.' },
  breathing: ['Breathe steadily: out as the toes pull back, in as they return.', 'About 1 s pull, short pause, about 1.8 s back'],
  rx: ['2-3', '15-25', '1 s pull, 1 s pause, 2 s back', '2-4 times a week', 'Heavier band, then a longer pause'],
  phases: B8.phases5(['Foot flat', 'Toes up', 'Pause', 'Lower slowly', 'Reset'], [
    'Sit tall on the bench, feet flat; band over the top of the right forefoot, anchored low in front.',
    'Pull the toes up toward the shin against the band, keeping the heel down.',
    'Pause with the toes pulled back.',
    'Lower the toes slowly back to the floor.',
    'Short pause with the band still taut.'], { t: [0.6, 1.0, 0.4, 1.8, 0.4] }),
  mistakes: [['Lifting the heel', 'Keep the heel on the floor; pivot on it.'], ['Turning the foot in or out', 'Pull straight back over the second toe.'], ['Short range', 'Lift the toes as high as you can.'], ['Letting the band snap the foot forward', 'Return over about 2 s.']],
  kin: [['Ankle dorsiflexion', 'Toes lift about 20-30 degrees from flat about the heel (common coaching)'], ['Knee', 'About 90 degrees, shin vertical (common coaching)'], ['Band', 'Over the forefoot, anchored low in front, so it resists dorsiflexion (Andersen 2010)', ['andersen2010']], ['Tempo', 'About 1 s pull, 2 s back (clinical opinion)']],
  sources: ['andersen2010'],
  safety: { cautions: ['Make sure the band cannot slip off the toes toward the face; anchor it low.'], modify: ['Lighter band.'], regressions: ['Tibialis raise without the band.'], progressions: ['Heavier band.', 'Standing tibialis raise against a wall.'] },
  camera: 'side', planted: ['leg_l'], measure: 'trunkFlexion',
});
const rig = L.rig; // the rig has no tibialis anterior muscle id: the working muscle (tibialis anterior, the main dorsiflexor) is named in the text only
const sb = F.seated({ angle: 86, stance: 12, footAhead: 6 });
const base = clone(sb.pose), contacts = sb.contacts;
// hands resting on the thighs, palms down
const W0 = L.fk(base, contacts), S = W0.shoulder_r.p;
const handT = V.add(V.lerp(W0.hip_r.p, W0.knee_r.p, 0.6), [0, 9, 4]);
const arm = F.solveArm(base, { wrist: handT, elbow: F.elbowFor(S, handT, [-0.5, 0, 1]), wElbow: 0.3, palm: [0, -1, 0], wPalm: 2, guess: { plane: 40, elev: 40, axial: 0, flex: 40, pron: 0 } });
F.mirrorArm(arm);
// heel pivot: the sole point under the heel (ankle-local), fixed in the world while the foot turns about the local z axis
const footShape = rig.shapes.find((x) => x.id === 'foot_r');
const HX = footShape.c[0] - footShape.r[0] * 0.8, HEEL = [HX, footShape.c[1] - footShape.r[1] * Math.sqrt(Math.max(0, 1 - ((HX - footShape.c[0]) / footShape.r[0]) ** 2)), 0];
const qF0 = W0.ankle_r.q, HW = V.add(W0.ankle_r.p, Q.rot(qF0, HEEL));
const SGN = +(process.env.SGN ?? 1);
const qFor = (d) => Q.mul(qF0, Q.axis([0, 0, 1], SGN * d));
const D1 = 25, FS = [0, 0.2, 0.4, 0.6, 0.8, 1];
const keyAt = (f) => {
  const d = D1 * f, q = qFor(d), tgt = V.sub(HW, Q.rot(q, HEEL)).map((v) => +v.toFixed(3));
  let p = clone(arm); p.ik.leg_r = { target: tgt, weight: 1, handRot: H.qArr(q) };
  p = H.fitLeg(p, 'r', contacts.find((c) => c.id === 'leg_r'), tgt, { handRot: p.ik.leg_r.handRot });
  delete p.__cost; return p;
};
const keys = FS.map(keyAt);
const { poses, keyframes } = G.repKeys(meta, keys, FS);
const ex = H.module_(meta, contacts, poses, keyframes);
const Wa = L.fk(keys[0], contacts), FOOT = [11, 3.5, 0];
const toe = V.add(Wa.ankle_r.p, Q.rot(Wa.ankle_r.q, FOOT));
const UP = BC.uprightZ(r1(toe[0] + 50), r1(Wa.ankle_r.p[2]), { toward: 1, hookY: 100 }), ANCHOR = UP.anchor(8);
ex.props = [sb.bench.prop, UP.prop, { id: 'band', kind: 'band', color: B5.COLOR.medium, attach: { joint: 'ankle_r', offset: FOOT }, anchor: ANCHOR }];
const tl = L.R.buildTimeline(ex); let line = { d: 1e9 }, len = [1e9, -1e9], low = 1e9, drift = 0, toeUp = 0;
for (let i = 0; i <= 200; i++) {
  const W = L.R.evalPose(rig, tl.pose(ex.timeline.duration * i / 200), ex.contacts), end = V.add(W.ankle_r.p, Q.rot(W.ankle_r.q, FOOT));
  const c = EQ.lineClear(W, ANCHOR, end, 0.6, { skip: /^(foot_r|toe_r)/ }); if (c.d < line.d) line = { d: +c.d.toFixed(2), id: c.id };
  const l = V.len(V.sub(end, ANCHOR)); len = [Math.min(len[0], l), Math.max(len[1], l)];
  low = Math.min(low, L.shapeMinY(W).y); drift = Math.max(drift, V.len(V.sub(V.add(W.ankle_r.p, Q.rot(W.ankle_r.q, HEEL)), HW)));
}
const rep = H.loopReport(ex, { planted: ['leg_l'] });
toeUp = r1(V.add(L.fk(keys[5], contacts).ankle_r.p, Q.rot(L.fk(keys[5], contacts).ankle_r.q, FOOT))[1] - toe[1]);
const tf = BC.MEASURE.trunkFlexion(W0);
ex.checks.measure = { name: 'trunkFlexion', min: Math.floor(tf - 3), max: Math.ceil(tf + 3) };
const set = H.setKin(ex);
set('Ankle dorsiflexion', 'setup', `Foot flat (ankle ${Math.round(H.dorsiOf(W0, 'r'))}°)`); set('Ankle dorsiflexion', 'peak', `Toes up ${D1}° about the heel (forefoot ${toeUp} cm higher)`);
set('Knee', 'setup', `≈${Math.round(H.kneeOf(W0, 'r'))}°, shin about vertical`); set('Knee', 'peak', 'Unchanged');
set('Band', 'setup', `Over the forefoot to a rack upright ${r1(ANCHOR[0] - toe[0])} cm ahead, ${ANCHOR[1]} cm up; ${r1(len[0])} cm`); set('Band', 'peak', `${r1(len[1])} cm with the toes pulled back; at least ${line.d} cm from the legs`);
set('Tempo', 'setup', 'Pause 0.6 s flat'); set('Tempo', 'peak', '1 s pull, 0.4 s pause, 1.8 s back');
console.log(`${meta.exercise.name}: wrote ${L.write(ex)}\n  ${JSON.stringify(rep)} band ${JSON.stringify(line)} len ${len.map(r1)} low ${r1(low)} heel drift ${drift.toFixed(3)} toeUp ${toeUp}`);
if (line.d < 0.3 || low < -0.5 || rep.slide > 0.05 || drift > 0.1 || toeUp < 2) { console.error(`FAIL ${ID}`); process.exitCode = 1; }
