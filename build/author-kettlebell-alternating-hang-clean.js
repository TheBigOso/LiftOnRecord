// Kettlebell Alternating Hang Clean:
// a kettlebell in each hand, arms long at the sides. Hinge to the hang
// (bells just above the knees, flat back), drive the hips and clean the right bell to the rack (bell on the back of the
// forearm, elbow tucked, soft knees) while the left bell stays hanging; stand tall, lower the right bell back to the hang;
// then clean the left bell the same way. Clean keys from build/families/b4-power.js (hinge bodies, clean arm path and the
// kettlebell rack key, as author-kettlebell-clean-and-push-press.js), solved for the right arm; the left arm hangs with its
// bell (the standing hang key mirrored). The left half of the loop is the right half mirrored (b4-squats2 mirrorPose). Both
// bells use the 'rack' grip the whole loop, so while hanging they are drawn against the back of the hand (the player
// cannot change grips mid-loop). Alternating (bilateral loop).
const L = require('./lib');
const { V, r1, clone } = L;
const P = require('./families/b4-power');
const T = require('./families/b7-10');
const K4 = require('./families/b4-squats2');
const X = require('./families/b8-38');

const muscles = { target: ['glute_max_r', 'glute_max_l', 'hamstrings_r', 'hamstrings_l', 'upper_traps_r', 'upper_traps_l'], synergist: ['quads_r', 'quads_l', 'lat_deltoid_r', 'lat_deltoid_l', 'biceps_r', 'biceps_l', 'calves_r', 'calves_l', 'forearm_flexors_r', 'forearm_flexors_l'], stabilizer: ['spinal_extensors_r', 'spinal_extensors_l', 'core', 'obliques_r', 'obliques_l'] };
const ROWS = (S) => [
  [`hinge${S}`, 'Hinge to the hang', 0.7, 'inhale', 0.45, `Hinge with a flat back until the bells are just above the knees, arms long.`],
  [`clean${S}`, `Clean the ${S === 'R' ? 'right' : 'left'} bell`, 0.7, 'exhale', 1, `Drive the hips and knees, pull the ${S === 'R' ? 'right' : 'left'} elbow up and tuck it as the bell rolls onto the back of the forearm; soft knees.`],
  [`stand${S}`, 'Stand tall in the rack', 0.6, 'natural', 0.4, 'Stand tall, bell in the rack, the other bell hanging at the side.'],
  [`lower${S}`, 'Lower to the hang', 1.0, 'inhale', 0.35, 'Let the bell roll off the forearm and lower it to the side under control.'],
  [`reset${S}`, 'Stand', 0.6, 'natural', 0.2, S === 'R' ? 'Stand tall; now the other side.' : 'Stand tall and repeat.'],
];
const Ph = X.phased([...ROWS('R'), ...ROWS('L')], muscles, { glute_max: 0.75, hamstrings: 0.65, upper_traps: 0.6 });
const meta = X.mkMeta('kettlebell-clean-and-push-press', {
  id: 'kettlebell-alternating-hang-clean', name: 'Kettlebell Alternating Hang Clean', url: X.GV(2016, 'kettlebell-alternating-hang-clean', true),
  aliases: ['Alternating kettlebell hang clean', 'Double kettlebell alternating clean', 'KB hang clean, alternating arms'],
  exercise: { muscles, bodyPart: 'Upper arms and shoulders (clean pull)', secondaryBodyParts: ['Hips (glutes, hamstrings)', 'Back (trapezius)'], equipment: ['Kettlebells (two)'], mechanics: 'Compound explosive hip hinge with an alternating one-arm clean', laterality: 'Alternating arms', authoredSide: 'bilateral' },
  cues: Ph.cues, timeline: Ph.timeline, activation: Ph.activation,
  mistakes: [
    ['Curling the bell up with the arm', 'Let the hip drive lift the bell; the arm guides it close to the body.'],
    ['Bell banging onto the forearm', 'Keep the elbow close and rotate the hand round the handle as the bell arrives.'],
    ['Rounding the back in the hinge', 'Flat back, hips back, bells just above the knees.'],
    ['Twisting toward the working side', 'Shoulders square; the hanging bell keeps you balanced.'],
    ['Dropping the bell from the rack', 'Lower it under control to the hang.'],
  ],
  kinematics: [
    { measure: 'Hinge', setup: '', peak: '', norm: 'Flat back, bells just above the knees at the hang (common coaching)', sources: [] },
    { measure: 'Catch', setup: '', peak: '', norm: 'Bell racked on the forearm, elbow tucked, soft knees (common coaching)', sources: [] },
    { measure: 'Other arm', setup: '', peak: '', norm: 'Hangs long with its bell (clinical opinion)', sources: [] },
    { measure: 'Tempo', setup: '', peak: '', norm: 'Controlled hinge, explosive drive, controlled lower (clinical opinion)', sources: [] },
  ],
  muscleNotes: {
    glute_max_r: 'Hip drive of the clean (clinical opinion).', glute_max_l: 'Hip drive of the clean (clinical opinion).', hamstrings_r: 'Load the hinge and drive the hips forward (clinical opinion).', hamstrings_l: 'Load the hinge and drive the hips forward (clinical opinion).',
    upper_traps_r: 'Shrug and elbow pull that guide the bell up (clinical opinion).', upper_traps_l: 'Shrug and elbow pull that guide the bell up (clinical opinion).',
    quads_r: 'Knee drive and the soft-knee catch (clinical opinion).', quads_l: 'Knee drive and the soft-knee catch (clinical opinion).', lat_deltoid_r: 'Lifts the elbow in the pull (clinical opinion).', lat_deltoid_l: 'Lifts the elbow in the pull (clinical opinion).',
    biceps_r: 'Guides the bell into the rack (clinical opinion).', biceps_l: 'Guides the bell into the rack (clinical opinion).', calves_r: 'Ankle drive (clinical opinion).', calves_l: 'Ankle drive (clinical opinion).',
    forearm_flexors_r: 'Grip the handle (clinical opinion).', forearm_flexors_l: 'Grip the handle (clinical opinion).', spinal_extensors_r: 'Hold the back flat in the hinge (clinical opinion).', spinal_extensors_l: 'Hold the back flat in the hinge (clinical opinion).',
    core: 'Braces the trunk (clinical opinion).', obliques_r: 'Resist the side pull of the uneven load (clinical opinion).', obliques_l: 'Resist the side pull of the uneven load (clinical opinion).',
  },
  guides: [{ id: 'bellPath', kind: 'path', joint: 'wrist_r', from: 0.7, to: 1.4, label: 'Right bell travels close to the body into the rack' }],
  checks: { stillJoints: [], plantedContacts: ['leg_r', 'leg_l'], measure: { name: 'kneeFlexion', min: 0, max: 0 }, floorTolerance: 0.5 },
  safety: { cautions: ['Learn the kettlebell clean with one light bell before alternating two.', 'Stop if sharp low-back, wrist or shoulder pain occurs.', 'Bell load is user-chosen; keep the back flat on every rep.'], modify: ['Wrist bruising: loosen the grip as the bell rolls round, and wear a sleeve.'], regressions: ['One kettlebell hang clean, one side at a time.', 'Kettlebell deadlift and high pull.'], progressions: ['Heavier bells.', 'Double kettlebell hang clean (both at once).', 'Alternating clean and press.'] },
});

const F = P.makeFamily({ toe: 8, half: 11 });
const Bd = P.cleanBodies(F), A = Object.assign({}, P.CLEAN_ARMS);
const KR = { w: (W) => V.add(W.shoulder_r.p, [15, -6, 0]), elbow: (W) => V.add(W.shoulder_r.p, [8, -26, 4]), thumb: [-1, 0, 0], elbowW: 1 };
for (const k of ['catch', 'absorb', 'rise', 'rack']) A[k] = KR;
A.stand = P.hangKey(4, 4, 5); A.h50 = P.hangKey(4, 4, 5); A.hang = P.hangKey(2, 3, 5);
const ph = Object.fromEntries(meta.timeline.phases.map((p) => [p.id, p])), HALF = ph.resetR.end;
const Kk = (name, t, n) => ({ name, t: +t.toFixed(3), cfg: Bd[name], arm: A[name], n });
const a = ph.hingeR, c = ph.cleanR, s = ph.standR, l = ph.lowerR;
const at = (p, f) => p.start + (p.end - p.start) * f;
const keys = [Kk('stand', 0), Kk('h50', at(a, 0.5)), Kk('hang', at(a, 0.92)), { same: 'hang', t: +a.end.toFixed(3) }, Kk('ext', at(c, 0.25), 2), Kk('pull', at(c, 0.45), 2), Kk('turn', at(c, 0.6), 1), Kk('catch', at(c, 0.75), 1),
  Kk('absorb', c.end), Kk('rise', at(s, 0.6)), Kk('rack', s.end), Kk('low1', at(l, 0.4), 1), Kk('low2', at(l, 0.75), 1), { ref: 'stand', t: +l.end.toFixed(3), n: 1 }, { same: 'stand', t: +HALF.toFixed(3) }];
const { poses, keyframes, err } = P.chain(F, keys, { both: false });
// left arm: the standing hang key of the right arm, copied to the left (channels are side-symmetric), in every key
const hangArm = clone(poses.stand);
for (const p of Object.values(poses)) for (const j of ['sc', 'shoulder', 'elbow', 'wrist']) p.ch[`${j}_l`] = clone(hangArm.ch[`${j}_r`]);
// second half: every key mirrored
const names = Object.keys(poses);
for (const n of names) { const q = K4.mirrorPose(poses[n]); delete q.__err; poses[`${n}_M`] = q; }
const kf = keyframes.filter((k) => k.t < HALF - 1e-6);
const all = [...kf, ...kf.map((k) => ({ t: +(k.t + HALF).toFixed(3), pose: `${k.pose}_M` })), { t: meta.timeline.duration, pose: kf[0].pose }];
const ex = T.finishRef(T.modOf(meta, F.contacts, poses, all, [X.kb('r', 'kbR', 'rack'), X.kb('l', 'kbL', 'rack')]));
// the hanging bells lie against the back of the hand (rack grip); in the rack against the forearm, upper arm and shoulder
const rep = X.check(ex, { planted: ['leg_r', 'leg_l'], maxJump: 40, kbs: [{ side: 'r', grip: 'rack', skip: /^(hand|thumb|forearm|upperarm|biceps|deltoid)_r$/ }, { side: 'l', grip: 'rack', skip: /^(hand|thumb|forearm|upperarm|biceps|deltoid)_l$/ }] });
const W = (n) => L.fk(poses[n], F.contacts), Wh = W('hang'), Wc = W('absorb');
const set = (p, f, v) => X.setKin(ex, p, f, v);
set('Hinge', 'setup', 'Standing, bells at the sides'); set('Hinge', 'peak', `Trunk ≈${Math.round(P.trunkLean(Wh))}° forward, knees ≈${Math.round(P.kneeOf(Wh, 'r'))}° at the hang`);
set('Catch', 'setup', `Knees ≈${Math.round(P.kneeOf(Wc, 'r'))}° at the catch`); set('Catch', 'peak', `Bell racked on the forearm, elbow ≈${Math.round(P.B.elbowOf(Wc, 'r'))}°`);
set('Other arm', 'setup', 'Long at the side with its bell'); set('Other arm', 'peak', 'Unchanged while the working bell is cleaned');
set('Tempo', 'setup', 'Per side: 0.7 s hinge'); set('Tempo', 'peak', '0.7 s drive and rack, 0.6 s stand, 1.0 s lower, 0.6 s stand');
X.measureRange(ex, meta, { pad: 6 });
rep.peak = X.peakMeasure(ex); rep.bad = rep.bad.filter((b) => !/^peak /.test(b));
rep.err = err;
X.finish(ex, rep, 'Kettlebell Alternating Hang Clean');
