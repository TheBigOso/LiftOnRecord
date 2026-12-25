// Kettlebell Double Strict Press:
// standing tall, feet about hip width, a kettlebell in each hand racked
// at the shoulders (bell on the back of the forearm, fists in front of the collarbones, elbows down and in). Brace and press
// both bells straight up to lockout overhead with the legs locked (no dip or leg drive: a strict press), biceps by the ears,
// pause, lower under control back to the rack. Feet planted. Bilateral. Rack, mid-press and overhead keys from
// build/families/b4-power.js (as the kettlebell clean and push press, with the 'rack' grip), solved for the right arm and
// mirrored; knees stay straight in every key.
const L = require('./lib');
const { V, r1, clone } = L;
const P = require('./families/b4-power');
const B = require('./families/b8-39');
const { D, T } = B;

const meta = D.mkMeta('kettlebell-double-push-press', {
  id: 'kettlebell-double-strict-press', name: 'Kettlebell Double Strict Press', url: '',
  aliases: ['Double kettlebell strict press', 'Double kettlebell military press', 'Two-kettlebell overhead press'],
  exercise: { type: 'Strength (vertical press)', mechanics: 'Compound (shoulder flexion and abduction with elbow extension; legs locked, no dip)' },
  guides: [{ id: 'handPath', kind: 'path', joint: 'wrist_r', from: 0.8, to: 2.2, label: 'Straight up past the face' }],
});
B.timeline(meta, 5.4, [['setup', 'Bells racked, brace', 0, 0.8], ['press', 'Press', 0.8, 2.2, 'exhale'], ['lockout', 'Lockout overhead', 2.2, 2.7, 'hold'], ['lower', 'Lower to the rack', 2.7, 4.6, 'inhale'], ['reset', 'Rack, reset', 4.6, 5.4]], [
  'Feet about hip width, both kettlebells racked: bells on the backs of the forearms, fists in front of the collarbones, elbows down against the ribs. Squeeze the glutes and brace.',
  'Breathe out and press both bells straight up, knees locked, the head moving back slightly to let the bells pass the face.',
  'Lock out with the biceps by the ears and the bells over the shoulders; ribs down, no lean back.',
  'Breathe in and pull the bells back down to the rack under control, elbows coming down in front of the ribs.',
  'Bells settled on the forearms; reset the brace and repeat.',
]);
B.actPhases(meta, { setup: 0.25, press: 1, lockout: 0.8, lower: 0.65, reset: 0.25 });
meta.exercise.mistakes = [
  ['Dipping the knees to start the press', 'Keep the legs locked; a dip makes it a push press.'],
  ['Leaning back to finish', 'Squeeze the glutes and keep the ribs down.'],
  ['Bells drifting forward', 'Press straight up so the bells finish over the shoulders.'],
  ['Wrists bending back', 'Keep the wrists straight under the handles.'],
  ['Dropping the bells to the rack', 'Lower under control, about 2 s.'],
].map(([mistake, fix], i) => ({ id: `m${i + 1}`, mistake, fix }));
meta.exercise.safety = Object.assign({}, meta.exercise.safety, { regressions: ['Single kettlebell press, one arm at a time.', 'Lighter bells.'], progressions: ['Heavier bells.', 'Pause 2 s at lockout.', 'Double kettlebell push press for heavier loads.'] });
meta.checks = Object.assign({}, meta.checks, { measure: { name: 'kneeFlexion', min: 0, max: 12 } });
B.saveMeta(meta);

const F = P.makeFamily({ toe: 8, half: 11 });
const Bd = P.cleanBodies(F), flat = Bd.stand.feet;
const KR = { w: (W) => V.add(W.shoulder_r.p, [15, -6, 0]), elbow: (W) => V.add(W.shoulder_r.p, [8, -26, 4]), thumb: [-1, 0, 0], elbowW: 1 };
const cfg = { rack: { feet: flat, knee: 4, pitch: 0, sc: { protract: 4, elevate: 6 } }, p50: { feet: flat, knee: 4, pitch: 0, sc: { protract: 2, elevate: 10 } }, top: { feet: flat, knee: 4, pitch: 1, sc: { protract: 0, elevate: 20 } } };
const A = { rack: KR, p50: P.PRESS_MID, top: P.OVERHEAD };
const K = (name, t, n) => ({ name, t, cfg: cfg[name], arm: A[name], n });
const keys = [K('rack', 0), { same: 'rack', t: 0.8 }, K('p50', 1.5, 1), K('top', 2.2, 1), { same: 'top', t: 2.7 }, { ref: 'p50', t: 3.65, n: 1 }, { ref: 'rack', t: 4.6, n: 1 }, { same: 'rack', t: 5.4 }];
const { poses, keyframes, err } = P.chain(F, keys, { both: true });
const ex = T.finishRef(T.modOf(meta, F.contacts, poses, keyframes, [T.kbRack('r'), T.kbRack('l')]));
const W = (n) => L.fk(poses[n], F.contacts), Wr = W('rack'), Wt = W('top');
const set = T.setKin(ex);
ex.exercise.kinematics = ex.exercise.kinematics.filter((k) => !/^Dip/.test(k.measure));
set('Stance', 'setup', 'About hip width, toes out 8°'); set('Stance', 'peak', 'Unchanged, knees locked');
set('Rack', 'setup', `Bells on the forearms, elbows ≈${Math.round(P.B.elbowOf(Wr, 'r'))}° bent`); set('Rack', 'peak', 'Bells return here after each rep');
set('Shoulder elevation', 'setup', `≈${Math.round(V.angle(V.sub(Wr.elbow_r.p, Wr.shoulder_r.p), [0, -1, 0]))}° in the rack`); set('Shoulder elevation', 'peak', `≈${Math.round(V.angle(V.sub(Wt.elbow_r.p, Wt.shoulder_r.p), [0, -1, 0]))}° at lockout, elbows ≈${Math.round(P.B.elbowOf(Wt, 'r'))}° from straight`);
set('Tempo', 'setup', 'Rack and brace 0.8 s'); set('Tempo', 'peak', '1.4 s press, 0.5 s lockout, 1.9 s lower, 0.8 s reset');
console.log('arm err', JSON.stringify(err));
B.gateAll(ex, { planted: ['leg_r', 'leg_l'], maxJump: 20, holds: [{ type: 'rack', side: 'r', skip: /^(hand|thumb|forearm|upperarm|deltoid)_r$/ }, { type: 'rack', side: 'l', skip: /^(hand|thumb|forearm|upperarm|deltoid)_l$/ }] });
