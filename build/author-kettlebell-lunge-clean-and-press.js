// Kettlebell Lunge Clean and Press:
// stand tall with one kettlebell hanging in the right hand at the side
// (arm long), left hand on the hip. Step the left foot back into a rear lunge (back knee just above the floor), drive up
// and step back in; then clean the bell to the rack (a small knee dip and hip drive, elbow pulled up then tucked as the bell
// rolls onto the back of the forearm), press it overhead to a nearly straight arm, lower it to the rack and let it swing
// back down to the hang. The right foot stays planted. Built like author-dumbbell-rear-lunge-to-single-arm-shoulders-press.js
// (lunge family rear lunge, b4-shoulders2 press keys) with a hanging arm through the lunge and clean keys solved in the
// trunk frame (build/families/b5-bandcore.js armSide). The bell uses the 'rack' grip the whole loop, so in the hang it is
// drawn against the back of the hand (as in author-kettlebell-clean-and-push-press.js; the player cannot change grips
// mid-loop). Authored right arm / right leg working (the player mirrors).
const L = require('./lib');
const { V, Q, r1, clone } = L;
const { makeFamily } = require('./families/lunge');
const S2 = require('./families/b4-shoulders2');
const H = require('./families/b7-15');
const X = require('./families/b8-38');

const m = require('./families/g3-meta').build({
  id: 'kettlebell-lunge-clean-and-press', name: 'Kettlebell Lunge Clean and Press', ref: ['', '', 'Kettlebell Lunge Clean and Press', false],
  aliases: ['Kettlebell reverse lunge, clean and press', 'KB lunge to clean and press', 'Lunge clean press complex'],
  bodyPart: 'Hips and thighs', secondary: ['Shoulders (deltoids)', 'Upper arms (triceps)', 'Core'], equipment: ['Kettlebell (one)'], difficulty: 'Intermediate',
  mechanics: 'Compound complex (rear lunge, clean, overhead press)', plane: 'Sagittal', laterality: 'Unilateral (switch sides)', side: 'right',
  muscles: { target: ['quads_r', 'glute_max_r', 'ant_deltoid_r', 'lat_deltoid_r'], synergist: ['hamstrings_r', 'adductors_r', 'calves_r', 'triceps_r', 'upper_traps_r', 'serratus_r', 'biceps_r', 'forearm_flexors_r'], stabilizer: ['glute_med_r', 'core', 'obliques*', 'spinal_extensors*', 'quads_l'], lengthened: ['hip_flexors_l'] },
  notes: { quads_r: 'Front-leg knee extensor in the lunge (lunge2015).', glute_max_r: 'Front-leg hip extensor and the hip drive of the clean (clinical opinion).', ant_deltoid_r: 'Main shoulder flexor in the standing press (Saeterbakken 2013).',
    lat_deltoid_r: 'Assists the press (Saeterbakken 2013).', triceps_r: 'Extends the elbow at the end of the press (clinical opinion).', upper_traps_r: 'Shrug and elbow pull in the clean, upward rotation in the press (clinical opinion).',
    biceps_r: 'Guides the bell into the rack (clinical opinion).', forearm_flexors_r: 'Grip the handle (clinical opinion).', obliques: 'Resist the side lean of a one-arm load (clinical opinion).' },
  breathing: ['Breathe in as you step back and lower, out as you drive up; sharp breath out on the clean and on the press, in as the bell comes down.', 'Lunge about 3.5 s, clean about 0.8 s, press about 1 s up and 1.2 s down'],
  rx: ['3', '6-8 each side', 'Steady complex', '2 times a week', 'Heavier bell. The press limits the load; pick one you can press with no back arch.'],
  phases: [['setup', 'Stand, bell hanging', 0, 0.6, 'natural', 0.2, 'Stand tall, kettlebell hanging in the right hand at your side, left hand on the hip.'],
    ['step', 'Step back', 0.6, 1.4, 'inhale', 0.35, 'Step the left foot straight back and land on its ball.'],
    ['lower', 'Lower', 1.4, 2.4, 'inhale', 0.7, 'Lower until the back knee is just above the floor; the bell hangs by your side.'],
    ['rise', 'Drive up and step in', 2.4, 4.1, 'exhale', 0.85, 'Drive through the front heel, stand and step the left foot back in.'],
    ['clean', 'Clean to the rack', 4.1, 4.9, 'exhale', 0.85, 'Dip the knees, drive the hips and pull the elbow up; tuck the elbow as the bell rolls onto the back of the forearm.'],
    ['press', 'Press', 4.9, 5.9, 'exhale', 0.85, 'Brace and press the bell overhead to a nearly straight arm.'],
    ['lowerPress', 'Back to the rack', 5.9, 7.1, 'inhale', 0.45, 'Lower the bell back to the rack under control.'],
    ['drop', 'Lower to the hang', 7.1, 7.9, 'inhale', 0.3, 'Let the bell roll off the forearm and lower it to your side.'],
    ['reset', 'Reset', 7.9, 8.4, 'natural', 0.2, 'Stand tall and reset.']],
  mistakes: [['Leaning to the side on the press', 'Brace the trunk and keep the ribs down; lighter bell.'], ['Front heel lifting in the lunge', 'Step back far enough and keep the weight through the front heel.'],
    ['Bell banging onto the forearm in the clean', 'Keep the elbow close and rotate the hand round the handle as the bell arrives.'], ['Curling the bell up with the arm', 'Let the knee dip and hip drive lift it; the arm guides.'], ['Arching the back to press', 'Squeeze the glutes and keep the ribs down.']],
  kin: [['Step length', 'Long enough that the front shin stays near vertical (common coaching)', []], ['Front knee', 'About 90 degrees at the bottom (lunge2015)', ['lunge2015']], ['Back knee', 'Just above the floor (common coaching)', []],
    ['Clean', 'Small knee dip and hip drive; bell travels close to the body into the rack (common coaching)', []], ['Shoulder elevation', 'Pressed to a nearly straight arm overhead (Saeterbakken 2013 standing press)', ['saeterbakken2013']], ['Tempo', 'Controlled lunge; crisp clean; press about 1 s up, 1-1.5 s down (clinical opinion)', []]],
  sources: ['lunge2015', 'saeterbakken2013', 'farrokhi2008'],
  safety: { cautions: ['Learn the kettlebell clean with a light bell before adding the lunge.', 'Stop if sharp pain, numbness or giving-way occurs.', 'Choose a bell you can press for every rep without leaning; the load is user-chosen.'], modify: ['Shoulder pain: skip the press and finish the clean in the rack.'], regressions: ['Rear lunge holding the bell, then a separate clean and press.', 'Dumbbell rear lunge to single-arm press.'], progressions: ['Heavier bell.', 'Hold the bell in the rack through the lunge.'] },
  camera: 'threeQuarter', cameraOver: { threeQuarter: { yaw: 40, pitch: 14, label: '3/4' }, side: { yaw: 0, pitch: 6, label: 'Side' } },
  guides: [{ id: 'kneeAngle', kind: 'jointAngle', joint: 'knee_r', normBand: [85, 100], label: 'Front knee about 90' }, { id: 'bellPath', kind: 'path', joint: 'wrist_r', from: 4.1, to: 4.9, label: 'Bell travels close to the body into the rack' }],
  planted: ['leg_r'], still: ['ankle_r', 'toe_r'], measure: 'kneeFlexion',
});

const F = makeFamily({ toe: 6, half: 9 });
const BACK = -80;
const S = F.split('r', 0, BACK);
const stand = F.stand({ r: { c: 'flat', x: 0 }, l: { c: 'flat', x: 0 } }, { knee: 4 });
// press keys on the standing pose; the rack (press bottom) arm rides with the trunk through the lunge
const standP = S2.leftOnHip(F.pose(clone(stand)));
const keys = S2.pressKeys(standP, { bottom: 0, p25: 0.25, p50: 0.5, p75: 0.75, top: 1 }, { plane: 30, elev0: 82 });
const leftHip = (p) => H.copyArm(p, standP, 'l');
const press = {}; for (const [k, p] of Object.entries(keys.poses)) press[k] = leftHip(clone(p));
// hanging arm (trunk frame): hand at the side on a long arm, palm in; clean keys: elbow pulled up and back, then the rack
const sideSpec = (W) => { const fr = W.spine_t6.q, S = W.shoulder_r.p, at = (v) => V.add(S, Q.rot(fr, v));
  return { grip: at([2, -54, 6]), axis: Q.rot(fr, [1, 0, 0]), palm: Q.rot(fr, [0, 0, -1]), wPalm: 1.5, guess: { plane: 10, elev: 8, axial: 0, pron: 80, flex: 8 } }; };
const pullSpec = (W) => { const fr = W.spine_t6.q, S = W.shoulder_r.p, at = (v) => V.add(S, Q.rot(fr, v));
  return { grip: at([15, -30, 8]), elbow: at([-4, -17, 17]), wElbow: 1.2, axis: Q.rot(fr, [1, 0, 0]), palm: Q.rot(fr, [0, 0, -1]), wPalm: 1, guess: { plane: 20, elev: 45, axial: -40, pron: 70, flex: 95 } }; };
const hangOf = (p) => { const q = X.B5.armSide(p, F.contacts, 'r', sideSpec); delete q.__err; return q; };
const hang0 = hangOf(standP);
const arms = (p) => leftHip(H.copyArm(clone(p), hang0, 'r'));
const P = (s) => F.pose(Object.assign(clone(s), { arms }));
const swing = (lf, x, knee, z = 1.5, pitch = -4) => F.rootY({ root: [x, 85, z], pitch, spine: { l5: -1, t12: 0, t6: 0 }, feet: { r: { c: 'flat', x: 0 }, l: lf } }, knee, 'r');
const poses = {
  stand: P(stand),
  lift: P(swing({ c: 'flat', x: -8, lift: 5, w: 0 }, -1, 8)),
  reach: P(swing({ c: 'ball', x: -55, lift: 6, w: 0 }, r1(S.top.root[0] * 0.6), 14, 1, -10)),
  touch: P(Object.assign(clone(S.top), { feet: { r: { c: 'flat', x: 0 }, l: { c: 'ball', x: BACK, w: 0 } } })),
  top: P(S.top), d33: P(S.at(0.33)), d66: P(S.at(0.66)), bottom: P(S.bottom), settle: P(S.at(0.99)), r50: P(S.at(0.5)),
  unload: P(Object.assign(clone(S.top), { root: [r1(S.top.root[0] + 4), S.top.root[1], 0], feet: { r: { c: 'flat', x: 0 }, l: { c: 'ball', x: BACK + 2, lift: 2, w: 0 } } })),
  swingIn: P(swing({ c: 'flat', x: -35, lift: 8, w: 0 }, -6, 12, 1.5, -8)),
  preLand: P(swing({ c: 'flat', x: 0, lift: 0.8, w: 0 }, -1, 6)),
};
// press poses: the standing legs with the press arm keys
for (const k of ['p25', 'p50', 'p75', 'top']) poses[`pr_${k}`] = H.withArms(poses.stand, { r: press[k] });
// clean: knee dip (legs from a shallow stand), hip drive with the elbow pulled up, catch in the rack with soft knees
const dipLegs = P(F.stand({ r: { c: 'flat', x: 0 }, l: { c: 'flat', x: 0 } }, { knee: 16 }));
const softLegs = P(F.stand({ r: { c: 'flat', x: 0 }, l: { c: 'flat', x: 0 } }, { knee: 10 }));
poses.cl_dip = dipLegs;
{ const q = X.B5.armSide(clone(poses.stand), F.contacts, 'r', pullSpec); delete q.__err; poses.cl_pull = q; poses.cl_pull.ch.sc_r = { protract: 2, elevate: 10 }; }
poses.cl_catch = H.withArms(softLegs, { r: press.bottom });
poses.rack = H.withArms(poses.stand, { r: press.bottom });
// lowering from the rack: the forearm swings forward and down first so the bell stays clear of the face
const dropSpec = (W) => { const fr = W.spine_t6.q, S = W.shoulder_r.p, at = (v) => V.add(S, Q.rot(fr, v));
  return { grip: at([30, -34, 4]), elbow: at([6, -23, 9]), wElbow: 1, axis: Q.rot(fr, [0, 0, 1]), guess: { plane: 60, elev: 30, axial: 0, pron: 60, flex: 70 } }; };
{ const q = X.B5.armSide(clone(poses.stand), F.contacts, 'r', dropSpec); delete q.__err; poses.cl_drop = q; }
const outSpec = (W) => { const fr = W.spine_t6.q, S = W.shoulder_r.p, at = (v) => V.add(S, Q.rot(fr, v));
  return { grip: at([24, -14, 12]), elbow: at([10, -21, 12]), wElbow: 1, axis: Q.rot(fr, [0, 0, 1]), guess: { plane: 60, elev: 45, axial: 0, pron: 60, flex: 90 } }; };
{ const q = X.B5.armSide(clone(poses.stand), F.contacts, 'r', outSpec); delete q.__err; poses.cl_out = q; }
poses.pr_hold = clone(poses.pr_top); poses.pr_hold.ch.elbow_r.flex = r1(poses.pr_top.ch.elbow_r.flex + 2);
const keyframes = [{ t: 0, pose: 'stand' }, { t: 0.6, pose: 'stand' }, { t: 0.8, pose: 'lift' }, { t: 1.05, pose: 'reach' }, { t: 1.25, pose: 'touch' }, { t: 1.4, pose: 'top' },
  { t: 1.75, pose: 'd33' }, { t: 2.1, pose: 'd66' }, { t: 2.4, pose: 'bottom' }, { t: 2.55, pose: 'settle' }, { t: 2.7, pose: 'bottom' }, { t: 3.05, pose: 'r50' }, { t: 3.35, pose: 'top' },
  { t: 3.5, pose: 'unload' }, { t: 3.72, pose: 'swingIn' }, { t: 3.95, pose: 'preLand' }, { t: 4.1, pose: 'stand' },
  { t: 4.35, pose: 'cl_dip' }, { t: 4.55, pose: 'cl_pull' }, { t: 4.75, pose: 'cl_catch' }, { t: 4.9, pose: 'rack' },
  { t: 5.15, pose: 'pr_p25' }, { t: 5.4, pose: 'pr_p50' }, { t: 5.65, pose: 'pr_p75' }, { t: 5.9, pose: 'pr_top' }, { t: 6.1, pose: 'pr_hold' },
  { t: 6.4, pose: 'pr_p75' }, { t: 6.65, pose: 'pr_p50' }, { t: 6.9, pose: 'pr_p25' }, { t: 7.1, pose: 'rack' }, { t: 7.28, pose: 'cl_out' }, { t: 7.5, pose: 'cl_drop' }, { t: 7.9, pose: 'stand' }, { t: 8.4, pose: 'stand' }];
const ex = H.assemble(m, { contacts: F.contacts, poses, keyframes, props: [X.kb('r', 'kbR', 'rack')] });
const Wb = F.fk(poses.bottom), Ws = F.fk(poses.stand), Wp = F.fk(poses.pr_top), Wd = F.fk(poses.cl_dip);
H.kin(ex, {
  'Step length': ['Feet together (hip width)', `${-BACK} cm back between ankle centres`],
  'Front knee': [`≈${Math.round(F.kneeOf(Ws, 'r'))}° standing`, `≈${Math.round(F.kneeOf(Wb, 'r'))}°`],
  'Back knee': ['–', `≈${Math.round(F.kneeOf(Wb, 'l'))}°, ${r1(Wb.knee_l.p[1])} cm above the floor (knee joint centre)`],
  Clean: [`Bell hanging at the side, hand ${Math.round(L.fk(poses.stand, F.contacts).wrist_r.p[1])} cm high`, `Knee dip to ≈${Math.round(F.kneeOf(Wd, 'r'))}°, elbow pulled up, caught in the rack with soft knees`],
  'Shoulder elevation': [`≈${Math.round(S2.humElev(F.fk(poses.rack)))}° in the rack`, `≈${Math.round(S2.humElev(Wp))}° at the top of the press`],
  Tempo: ['Stand 0.6 s', 'Lunge 3.5 s (step, lower, drive up, step in), clean 0.8 s, press 1.0 s up, 0.2 s hold, 1.0 s down, 0.8 s to the hang'],
});
// the bell (rack grip) lies against the back of the hand and forearm, and in the rack against the upper arm and shoulder
X.measureRange(ex, m, { pad: 6 });
const rep = X.check(ex, { planted: ['leg_r'], kbs: [{ side: 'r', grip: 'rack', skip: /^(hand|thumb|forearm|upperarm|biceps|deltoid)_r$/ }] });
H.finish(ex, m, { pad: 6, extra: { bell: rep.bell, jump: rep.jump, pressErr: keys.err.top }, fails: rep.bad });
