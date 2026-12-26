// Band Push Sit Up:
// lying on a mat with the knees bent and the feet flat (planted), head toward a power rack. A
// band is tied round each rack upright behind the head at about 60 cm and one end is held in each hand at the front of the shoulders.
// Curl up and sit all the way up while pushing both hands forward against the bands to straight arms in front of the chest
// at the top; then roll back down with control, the hands returning to the shoulders. Body: the sit-up (author-sit-up.js,
// captured: curl, rise, roll-down keys and planted feet); both arms re-solved in every key on a push that follows the
// trunk (hands at the shoulders lying, arms long at the top; build/families/b5-bandcore.js armSide). Bilateral.
const L = require('./lib');
const { V, Q, r1, clone } = L;
const X = require('./families/b8-38');
const EQ = require('./families/equip');

const src = require('./meta/sit-up.json').exercise;
const muscles = { target: ['core', 'hip_flexors_r', 'hip_flexors_l'], synergist: ['obliques_r', 'obliques_l', 'quads_r', 'quads_l', 'pec_r', 'pec_l', 'triceps_r', 'triceps_l', 'ant_deltoid_r', 'ant_deltoid_l'], stabilizer: ['adductors_r', 'adductors_l', 'serratus_r', 'serratus_l'] };
const act = Object.assign({}, require('./meta/sit-up.json').activation);
const press = [[0, 0.05], [0.8, 0.06], [1.5, 0.2], [2.4, 0.5], [2.9, 0.5], [5.0, 0.12], [6.4, 0.05]];
for (const m of ['pec_r', 'pec_l', 'triceps_r', 'triceps_l', 'ant_deltoid_r', 'ant_deltoid_l']) act[m] = press;
for (const m of ['serratus_r', 'serratus_l']) act[m] = press.map(([t, v]) => [t, +(v * 0.5).toFixed(2)]);
const meta = X.mkMeta('sit-up', {
  id: 'band-push-sit-up', name: 'Band push sit up', url: X.GV(2464, 'band-push-sit-up', true),
  aliases: ['Band push sit-up', 'Sit-up with band press', 'Resistance band sit-up and push', 'Band punch sit-up'],
  exercise: { muscles, equipment: ['Resistance bands (two)', 'Power rack (band anchors)', 'Mat'], bodyPart: 'Waist (abdominals)', secondaryBodyParts: ['Hip flexors', 'Chest and triceps (press)'], mechanics: 'Compound: sit-up with a forward band press' },
  activation: act,
  labels: ['Lying, hands at the shoulders', 'Curl up', 'Sit up and push', 'Sit tall, arms long', 'Roll down, hands back', 'Reset'],
  cues: [
    'Lie with the head toward the rack, knees bent, feet flat and anchored. A band end in each hand at the front of the shoulders.',
    'Breathe out, tuck the chin and curl the head and shoulder blades off the mat.',
    'Keep curling and sit all the way up, pushing both hands forward against the bands.',
    'Sit tall with the arms straight out in front of the chest.',
    'Breathe in and roll down slowly, low back first, bringing the hands back to the shoulders.',
    'Head down, hands at the shoulders; repeat.',
  ],
  mistakes: [
    ['Throwing the arms forward to get up', 'Curl the trunk first; the push follows the trunk.'],
    ['Feet lifting', 'Anchor the feet; slow down.'],
    ['Pulling on the neck', 'Chin tucked, neck long; the hands are busy with the bands.'],
    ['Dropping back down', 'Roll down over about 2 s; the bands try to pull you back fast.'],
    ['Bending the elbows at the top', 'Finish with the arms long in front of the chest.'],
  ],
  safety: { cautions: ['Stop if you feel sharp low-back pain or neck pain.', 'Check the bands and the anchors before each set: a band that slips or snaps can hit you.', 'Band tension is user-chosen.'], regressions: ['Sit-up without the band, arms reaching forward.', 'Crunch with the band press.', 'Lighter bands.'], progressions: ['Stronger bands.', 'Pause at the top with the arms long.', 'Slower roll-down.'] },
  muscleNotes: Object.assign({}, src.muscleNotes, {
    pec_r: 'Pushes the hands forward against the band (clinical opinion).', pec_l: 'Pushes the hands forward against the band (clinical opinion).',
    triceps_r: 'Straightens the elbow in the push (clinical opinion).', triceps_l: 'Straightens the elbow in the push (clinical opinion).',
    ant_deltoid_r: 'Raises the arm forward in the push (clinical opinion).', ant_deltoid_l: 'Raises the arm forward in the push (clinical opinion).',
    serratus_r: 'Reaches the shoulder blade forward at the end of the push (clinical opinion).', serratus_l: 'Reaches the shoulder blade forward at the end of the push (clinical opinion).',
  }),
});
const ex = X.rebase(X.runAuthor('sit-up'), meta);
// push progress per key from the trunk angle (0 lying, 1 sitting tall)
const trunkUp = (W) => 90 - V.angle(V.sub(W.neck_c7.p, W.pelvis.p), [0, 1, 0]);
const Ws = Object.fromEntries(Object.entries(ex.poses).map(([n, p]) => [n, L.fk(p, ex.contacts)]));
const tMax = Math.max(...Object.values(Ws).map(trunkUp)), tMin = Math.min(...Object.values(Ws).map(trunkUp));
const prog = (W) => Math.max(0, Math.min(1, (trunkUp(W) - tMin) / (tMax - tMin)));
const spec = (f) => (W) => {
  const S = W.shoulder_r.p, q = W.spine_t6.q, fwd = Q.rot(q, [1, 0, 0]), up = Q.rot(q, [0, 1, 0]);
  const dir = V.norm(V.lerp(fwd, [1, 0.22, 0], Math.min(1, f * 1.3)));
  const g = V.add(V.add(S, V.scale(dir, 14 + 45 * f)), V.add(V.scale(up, -6 * (1 - f)), [0, 0, -3]));
  const e = V.add(S, V.scale(V.norm(V.add(V.scale(dir, 0.15 + 0.85 * f), V.scale(up, -(1 - f) * 0.95))), L.UA));
  return { grip: g, axis: up, palm: [0, 0, -1], wPalm: 1, elbow: e, wElbow: 0.9 * (1 - f) + 0.2, guess: { plane: 70, elev: 30 + 60 * f, axial: 10, pron: 20, flex: 110 - 100 * f },
    extra: [(Wx) => [Math.max(0, 4 - Wx.elbow_r.p[1]) * 2, Math.max(0, 4 - Wx.wrist_r.p[1]) * 2]] };
};
let worst = 0; const fr = {};
for (const n of Object.keys(ex.poses)) { fr[n] = +prog(Ws[n]).toFixed(2); const r = X.bothArms(ex.poses[n], ex.contacts, spec(fr[n])); ex.poses[n] = r.pose; worst = Math.max(worst, r.err); }
// rack behind the head: bands low round both uprights
const W0 = L.fk(ex.poses.lie, ex.contacts), headX = Math.min(W0.head_c1.p[0], W0.neck_c7.p[0]);
const RX = r1(headX - 45), AY = +(process.env.AY ?? 60);
const rk = EQ.rack({ x: RX, hookY: 120 });
ex.props = ex.props.concat([rk.prop, X.B5.band('band_r', { joint: 'wrist_r' }, [RX, AY, 60]), X.B5.band('band_l', { joint: 'wrist_l' }, [RX, AY, -60])]);
X.measureRange(ex, meta, { name: 'trunkFlexion', pad: 6 });
const Wt = L.fk(ex.poses.top, ex.contacts), C = require('./families/eq-cable');
// strands may run along the holding arm (skipped: hands, forearms, upper arms, deltoids); legs, trunk and head are checked
const rep = X.check(ex, { planted: ['leg_r', 'leg_l'], bands: true, bandSkip: /^(hand|thumb|forearm|upperarm|biceps|deltoid)_/ });
rep.armErr = +worst.toFixed(2); rep.prog = fr; rep.elbowTop = Math.round(C.elbowAng(Wt));
if (worst > 2) rep.bad.push(`arm off the handle by ${worst} cm`);
X.finish(ex, rep, 'Band push sit up');
