// Cable Decline Y Raise:
// chest-down on an adjustable bench with the back pad at 45 degrees (straddling the seat,
// chin just over the top, balls of the feet planted behind), so the trunk declines toward the head end. Each hand holds a
// D-handle on a cable from a low pulley on the floor beside the front of the bench, just outside and below the hand.
// From the arms hanging straight down, thumbs forward, the straight arms (soft elbows) rise forward and up into a Y about
// 30 degrees out from the line of the trunk, thumbs turning up, to about level with the back; short hold; slow lowering.
// The chest stays on the pad. Bilateral. Family build/families/b8-31.js; chest-down set-up and arm chain from
// b7-14.js (prone45 / chain, as author-dumbbell-prone-full-can-exercise.js).
const L = require('./lib');
const { V, r1, clone } = L;
const H = require('./families/hips');
const B = require('./families/b7-14');
const EQ = require('./families/equip');
const K = require('./families/b8-31');
const M = K.M;
const ID = 'cable-decline-y-raise';
const meta = M.meta({
  id: ID, name: 'Cable Decline Y Raise', aliases: ['Chest-supported cable Y raise', 'Prone incline-bench cable Y raise', 'Cable Y raise lying face down on an incline bench'],
  ref: K.ref('', 'Cable Decline Y Raise'),
  bodyPart: 'Shoulders (deltoids, lower trapezius)', secondary: ['Upper back (trapezius)', 'Serratus anterior'], difficulty: 'Intermediate',
  mechanics: 'Isolation (shoulder)', plane: 'Frontal', laterality: 'Bilateral', side: 'bilateral',
  equipment: ['Cable machine (two low pulleys)', 'Two D-handles', 'Adjustable bench (45 degrees)'],
  muscles: { target: ['lat_deltoid*', 'ant_deltoid*', 'rhomboids_midtrap*'], synergist: ['upper_traps*', 'serratus*', 'post_deltoid*'], stabilizer: ['infraspinatus*', 'spinal_extensors*', 'forearm_flexors*'] },
  notes: { lat_deltoid: 'Raises the arm in the scapular plane.', ant_deltoid: 'Raises the arm forward and up into the Y.', rhomboids_midtrap: 'The lower and middle trapezius set the shoulder blade for the overhead Y (Ekstrom 2003 found the prone arm-overhead raise strong for the lower trapezius).', upper_traps: 'Upward rotation of the shoulder blades.', serratus: 'Upward rotation, keeps the shoulder blades on the rib cage.', post_deltoid: 'Helps lift the arm toward the back line.', infraspinatus: 'Rotator cuff: keeps the ball of the shoulder centred as the thumbs turn up.', spinal_extensors: 'Hold the chest on the pad without arching.', forearm_flexors: 'Grip the handles.' },
  breathing: ['Breathe out as you raise into the Y, breathe in as you lower.', 'About 1.6 s up, short hold, about 2 s down'],
  rx: ['2-4', '10-15', '1.6-0.5-2-0.6 (up-hold-down-pause, seconds)', '2-3 times a week', 'Add reps, then a plate; longer hold at the top'],
  sources: ['ekstrom2003', 'impinge2014'],
  phases: [
    ['setup', 'Arms hanging', 0, 0.6, 'natural', 0.25, 'Lie chest-down on the 45-degree bench, chin over the top, balls of the feet behind; a handle in each hand from the low pulleys, arms hanging, thumbs forward.'],
    ['raise', 'Raise into a Y', 0.6, 2.2, 'exhale', 0.9, 'Breathe out and raise the straight arms forward and up into a Y, thumbs turning up.'],
    ['top', 'Hold the Y', 2.2, 2.7, 'hold', 1, 'Hold with the arms about level with the back and the shoulder blades down.'],
    ['lower', 'Lower', 2.7, 4.7, 'inhale', 0.6, 'Breathe in and lower slowly along the same path.'],
    ['reset', 'Pause', 4.7, 5.3, 'natural', 0.25, 'Pause with the arms hanging and the cables taut, then repeat.'],
  ],
  mistakes: [['Lifting the chest off the pad', 'Keep the chest down; the arms move, not the back.'], ['Shrugging toward the ears', 'Reach long with the shoulder blades sliding down.'], ['Bending the elbows', 'Keep the same soft elbow from bottom to top.'], ['Letting the cables snap the arms down', 'Lower in about 2 s.']],
  kin: [['Shoulder elevation', 'From hanging to about level with the back (clinical opinion); Ekstrom 2003 tested the prone arm-overhead raise for the lower trapezius', ['ekstrom2003']], ['Arm angle from the trunk line', 'About 30 degrees out: a Y (clinical opinion)'], ['Bench angle', 'Chest on a 30-45 degree pad (clinical opinion)'], ['Cable', 'Low pulleys below the hands, so the cable resists the whole raise (clinical opinion)'], ['Tempo', 'About 1.5-2 s each way (clinical opinion)']],
  safety: { cautions: ['Stop if sharp pain, numbness or tingling occurs.', 'Pinching at the top of the shoulder overhead: stop the Y lower (shoulder pain is common in recreational weight trainers, J Strength Cond Res 2014).', 'Set the handles down by lowering the arms before getting off the bench.'], modify: ['Lower end point (a front raise in the scapular plane).'], regressions: ['Lighter stack.', 'Prone Y raise without load.'], progressions: ['Slower lowering (3 s).', 'Longer hold at the top.'] },
  camera: 'threeQuarter', cameraOver: { threeQuarter: { yaw: -40, pitch: 22, label: '3/4' } }, planted: ['leg_r', 'leg_l'], still: ['pelvis'], measure: 'trunkFlexion',
});
const P = B.prone45();
const { t, nb, side } = P;
const OUT = 30 * B.D2R, LIFT = 0.06;
const DOWN = V.norm([0, -1, 0.1]), TOP = V.norm(V.add(V.add(V.scale(t, Math.cos(OUT)), V.scale(side, Math.sin(OUT))), V.scale(nb, LIFT)));
const N = 6;
const keys = B.fsOf(N).map((f, i) => ({ name: `k${i}`, dir: B.slerp(DOWN, TOP, f), flex: 8, thumb: B.slerp([1, 0, 0], nb, f), wElbow: 0, sc: { protract: r1(6 - 14 * f), elevate: r1(8 * f * f) } }));
const { poses, err } = B.chain(P.body, P.contacts, keys, { guess: { plane: 90, elev: 50, axial: 0, flex: 6, pron: 90 } });
poses.hold = clone(poses[`k${N}`]);
const ex = H.module_(meta, P.contacts, poses, B.raiseFrames(meta, N, { hold: 'hold' }));
const W0 = L.fk(poses.k0, P.contacts), W1 = L.fk(poses[`k${N}`], P.contacts);
const g0 = EQ.gripPoint(W0, 'r').p;
const AR = [r1(g0[0] - 4), 8, r1(g0[2] + 14)], AL = [AR[0], AR[1], -AR[2]];
ex.props = [P.bench.prop, EQ.cableTower(AR, { offset: [28, 8], id: 'tower_r' }), M.handle(AR, 'r', 'handle_r'), EQ.cableTower(AL, { offset: [28, -8], id: 'tower_l' }), M.handle(AL, 'l', 'handle_l')];
let ln = { d: 1e9 }, hc = { d: 1e9 };
const X6 = require('./families/b7-06');
H.loopReport(ex, { probe: (W, pz, tt) => {
  for (const [a, s] of [[AR, 'r'], [AL, 'l']]) { const c = EQ.lineClear(W, a, EQ.gripPoint(W, s).p, 0.5, { skip: new RegExp(`^(hand|thumb|forearm)_${s}$`) }); if (c.d < ln.d) ln = { d: +c.d.toFixed(2), id: c.id, s, t: +tt.toFixed(2) }; }
  for (const s of ['r', 'l']) { const c = X6.handleClear(s)(W); if (c.d < hc.d) hc = { d: +c.d.toFixed(2), id: c.id, t: +tt.toFixed(2) }; }
} });
const outOfLine = (W) => V.angle(V.sub(W.wrist_r.p, W.shoulder_r.p), V.sub(W.neck_c7.p, W.pelvis.p));
B.kin(ex, {
  'Shoulder elevation': [`Arms hanging (${B.deg(B.humElev(W0))} from the trunk)`, `${B.deg(B.humElev(W1))} from the trunk, about level with the back`],
  'Arm angle from the trunk line': ['Hanging beside the pad', `${B.deg(outOfLine(W1))} out from the line of the trunk (a Y)`],
  'Bench angle': ['45° back pad, chest on the pad', 'Unchanged'],
  Cable: [`Low pulleys ${AR[1]} cm high, ${Math.round(AR[2] - g0[2])} cm outside the hanging hands`, `Clear of the body by at least ${ln.d} cm`],
  Tempo: ['Arms hanging 0.6 s', '1.6 s up, 0.5 s hold, 2 s down'],
});
B.fitMeasure(ex);
const extra = []; if (ln.d < 1) extra.push(`cable into the body ${JSON.stringify(ln)}`); if (hc.d < 0) extra.push(`handle into the body ${JSON.stringify(hc)}`);
B.proneFinish(ID, ex, P, { held: [], extra, log: { err, line: ln, handle: hc } });
