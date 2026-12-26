// Kettlebell Double Snatch:
// a kettlebell in each hand. From standing with the bells beside the thighs,
// hinge to the hang (flat back, bells outside the knees), drive the hips and legs explosively so the bells float up close
// to the body, pull the elbows high, then punch the hands up through the handles and catch both bells overhead on straight
// arms (bells on the backs of the forearms) with soft knees; stand tall and fix them overhead, then drop them in an arc in
// front of the body back into the hinge and stand. Feet planted. Bilateral (both arms the same: the right arm is solved,
// the left mirrors). Clean body keys and the in-between machinery from build/families/b4-power.js (as the kettlebell clean
// and push press), the punch and lockout from the single-arm dumbbell snatch keys; grip 'rack' the whole loop, so in the
// hang the bells sit beside the hands (the player cannot change grips mid-loop). Rig limit: the bells hang outside the
// knees instead of swinging between the legs.
const L = require('./lib');
const { V, r1, clone } = L;
const P = require('./families/b4-power');
const B = require('./families/b8-11');
const T = B.T;
const PH = [['setup', 'Stand, a bell in each hand', 0, 0.5, 'inhale'], ['hinge', 'Hinge to the hang', 0.5, 1.32, 'hold'], ['explode', 'Drive the hips', 1.32, 1.63, 'hold'], ['punch', 'Punch through overhead', 1.63, 2.02, 'exhale'],
  ['fix', 'Stand tall, fix overhead', 2.02, 2.95, 'natural'], ['drop', 'Drop in an arc to the hinge', 2.95, 3.85, 'inhale'], ['stand', 'Stand', 3.85, 4.3, 'natural'], ['reset', 'Reset', 4.3, 4.9, 'natural']];
const DUR = 4.9;
const meta = B.meta('kettlebell-clean-and-push-press', {
  id: 'kettlebell-double-snatch', name: 'Kettlebell Double Snatch', phases: PH, duration: DUR,
  aliases: ['Double kettlebell snatch', 'Two-kettlebell snatch', 'KB double snatch'],
  exercise: { equipment: ['Kettlebells (2)'], laterality: 'Bilateral', authoredSide: 'bilateral', type: 'Power (snatch)', difficulty: 'Advanced', bodyPart: 'Shoulders and full body (hips, thighs, upper back)', secondaryBodyParts: ['Hips (glutes)', 'Thighs (hamstrings)', 'Upper back (trapezius)', 'Forearms (grip)'] },
  cues: ['Feet a little wider than the hips, a kettlebell in each hand beside the thighs.',
    'Hinge the hips back to the hang, bells outside the knees, back flat.',
    'Drive the hips and legs hard; the bells float up close to the body, elbows high.',
    'Punch the hands up through the handles and catch both bells overhead with soft knees.',
    'Stand tall: arms locked, biceps by the ears, ribs down.',
    'Turn the bells over and let them drop in an arc in front of you back into the hinge.',
    'Stand up out of the hinge.',
    'Reset and repeat.'],
  mistakes: [['Bells flipping over and banging the forearms', 'Punch the hands through the handles early, close to the body.'], ['Pressing the bells out', 'The hip drive raises them; the arms only guide and punch.'], ['Leaning back overhead', 'Glutes tight, ribs down, bells over the mid-foot.'], ['Rounding the back in the hinge', 'Keep a flat back and hinge from the hips.']],
  safety: { cautions: ['Learn the single-arm snatch first; double snatches need a lot of shoulder mobility and grip (clinical opinion).', 'Clear space all around; if a bell gets away, step away from it.', 'Stop if sharp shoulder or back pain occurs.'], modify: ['Shoulder mobility limits: stop at the double clean and press.'], regressions: ['Single-arm kettlebell snatch.', 'Double kettlebell swing.'], progressions: ['Heavier bells.', 'Timed sets.'] },
  prescription: { sets: '3-5', reps: '3-6', tempo: 'Explosive up, controlled drop', rest: '90-180 s', load: 'User-chosen pair of kettlebells; lighter than for double cleans', progression: 'Add reps, then heavier bells' },
  breathing: { pattern: 'Breathe in at the top, brace through the hinge, breathe out sharply at the lockout, breathe in as the bells drop.', cadence: 'About 0.8 s hinge, 0.7 s drive and punch, 0.9 s fixation, 0.9 s drop' },
  kinematics: [['Hinge', 'Flat back, hips well behind the heels (clinical opinion)'], ['Lockout', 'Arms straight overhead, bells stacked over the shoulders (clinical opinion)'], ['Tempo', 'One explosive movement from the hang to the lockout (clinical opinion)']],
  muscles: { target: B.both(['glute_max', 'hamstrings', 'upper_traps', 'ant_deltoid']), synergist: [...B.both(['quads', 'calves', 'lat_deltoid', 'triceps', 'serratus'])], stabilizer: ['core', ...B.both(['spinal_extensors', 'forearm_flexors', 'obliques', 'rhomboids_midtrap'])] },
  activation: B.act(Object.assign({}, ...['r', 'l'].map((s) => ({ [`glute_max_${s}`]: [0.15, 0.85, [[1.25, 1.65]]], [`hamstrings_${s}`]: [0.15, 0.75, [[0.9, 1.6], [3.4, 3.9]]], [`upper_traps_${s}`]: [0.15, 0.7, [[1.5, 1.8], [2.0, 2.95]]], [`ant_deltoid_${s}`]: [0.15, 0.6, [[1.7, 2.95]]],
    [`quads_${s}`]: [0.15, 0.6, [[1.3, 1.6], [1.85, 2.3]]], [`calves_${s}`]: [0.1, 0.5, [[1.4, 1.65]]], [`lat_deltoid_${s}`]: [0.1, 0.5, [[1.7, 2.95]]], [`triceps_${s}`]: [0.1, 0.55, [[1.8, 2.95]]], [`serratus_${s}`]: [0.1, 0.5, [[1.8, 2.95]]],
    [`spinal_extensors_${s}`]: [0.2, 0.6, [[0.8, 1.6], [3.3, 4.1]]], [`forearm_flexors_${s}`]: [0.35, 0.6, [[0.5, 1.8], [3.0, 4.3]]], [`obliques_${s}`]: [0.15, 0.4, [[1.3, 3]]], [`rhomboids_midtrap_${s}`]: [0.15, 0.4, [[1.5, 2.9]]] })), { core: [0.3, 0.55, [[0.8, 4]]] }), DUR),
  guides: [{ id: 'handPath', kind: 'path', joint: 'wrist_r', from: 1.32, to: 2.02, label: 'Close to the body, punch through' }, { id: 'elbowAngle', kind: 'jointAngle', joint: 'elbow_r', normBand: [0, 15], label: 'Arms straight overhead' }],
  checks: { stillJoints: [], plantedContacts: ['leg_r', 'leg_l'] },
});
const F = P.makeFamily({ toe: 10, half: 13 });
const Bd = P.cleanBodies(F), A = Object.assign({}, P.CLEAN_ARMS);
const S_ = (o) => (W) => V.add(W.shoulder_r.p, o);
const TH = [0, 0, -1];
A.stand = P.hangKey(4, 5, 5); A.h50 = P.hangKey(4, 5, 5); A.hang = P.hangKey(2, 4, 5);
A.punch = { w: S_([22, 10, 16]), elbow: S_(V.scale(V.norm([2, 4, 27]), L.UA)), thumb: TH, elbowW: 1.5 };
A.catch = { w: S_([2, L.reach(3), 2]), elbow: S_([1, L.UA - 0.2, 2.5]), thumb: TH, elbowW: 1 };
A.absorb = A.catch; A.top = A.catch;
A.drop1 = { w: S_([L.reach(6) * Math.sin(75 * Math.PI / 180), -L.reach(6) * Math.cos(75 * Math.PI / 180), 6]), elbow: S_([L.UA * Math.sin(75 * Math.PI / 180), -L.UA * Math.cos(75 * Math.PI / 180), 4]), thumb: [1, 0, 0], elbowW: 1 };
A.low2 = P.hangKey(8, 6, 10);
const flat = Bd.stand.feet, sc = (e, p = 2) => ({ protract: p, elevate: e });
Bd.punch = { feet: flat, knee: 22, pitch: -4, sc: sc(16, 0) };
Bd.catch = { feet: flat, knee: 34, pitch: -8, spine: { l5: -2, t12: 0, t6: 0 }, sc: sc(20, 0) };
Bd.absorb = { feet: flat, knee: 38, pitch: -9, spine: { l5: -2, t12: 0, t6: 0 }, sc: sc(20, 0) };
Bd.top = { feet: flat, knee: 5, pitch: 0, sc: sc(20, 0) };
Bd.drop1 = { feet: flat, knee: 8, pitch: -2, sc: sc(6, 4) };
Bd.low2 = { feet: flat, knee: 24, pitch: -30, shX: 6, spine: { l5: -2, t12: 0, t6: 1 }, sc: sc(-3, 6) };
const K = (name, t, n) => ({ name, t, cfg: Bd[name], arm: A[name], n });
const keys = [K('stand', 0), { same: 'stand', t: 0.5 }, K('h50', 0.85), K('hang', 1.2), { same: 'hang', t: 1.32 }, K('ext', 1.5, 2), K('pull', 1.63, 2), K('punch', 1.75, 1), K('catch', 1.88, 1),
  K('absorb', 2.02), K('top', 2.45, 1), { same: 'top', t: 2.95 }, K('drop1', 3.4, 3), K('low2', 3.85, 2), { ref: 'stand', t: 4.3, n: 1 }, { same: 'stand', t: 4.9 }];
const { poses, keyframes, err } = P.chain(F, keys, { both: true, bow: { punch: (f) => [6 * Math.sin(Math.PI * f), 0, 0], drop1: (f) => [14 * Math.sin(Math.PI * f), 6 * Math.sin(Math.PI * f), 4 * Math.sin(Math.PI * f)] } });
for (const n in poses) if (poses[n].ch.elbow_r.flex > 150) poses[n].ch.elbow_r.flex = poses[n].ch.elbow_l.flex = 150;
const ex = T.finishRef(T.modOf(meta, F.contacts, poses, keyframes, [B.kbR('r'), B.kbR('l')]));
const W = (n) => L.fk(poses[n], F.contacts), set = T.setKin(ex);
const Wh = W('hang'), Wt = W('top');
set('Hinge', 'setup', `Knees ≈${Math.round(P.kneeOf(Wh, 'r'))}°, trunk ≈${Math.round(P.trunkLean(Wh))}° forward in the hang`); set('Hinge', 'peak', `Hips ≈${Math.round(poses.hang.ch.hip_r.flex)}° (joint channel)`);
set('Lockout', 'setup', `Catch with the knees ≈${Math.round(P.kneeOf(W('absorb'), 'r'))}°`); set('Lockout', 'peak', `Arms ≈${Math.round(V.angle(V.sub(Wt.elbow_r.p, Wt.shoulder_r.p), [0, -1, 0]))}° from the sides, elbows ≈${Math.round(poses.top.ch.elbow_r.flex)}°`);
set('Tempo', 'setup', 'Hinge 0.8 s'); set('Tempo', 'peak', '0.3 s drive, 0.4 s punch and catch, 0.9 s fixation, 0.9 s drop');
console.log(`  err ${JSON.stringify(err)}`);
const SK = (s) => new RegExp(`^(hand|thumb|forearm|upperarm|deltoid)_${s}$`);
B.done(ex, 'Kettlebell Double Snatch', { planted: ['leg_r', 'leg_l'], maxJump: 40, kbs: [{ side: 'r', grip: 'rack', skip: SK('r') }, { side: 'l', grip: 'rack', skip: SK('l') }] }, { name: 'kneeFlexion', pad: 6 });
