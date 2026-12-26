// Dumbbell Decline Lying Leg Curl: the prone
// dumbbell leg curl on a declined board. Lying face down along a bench declined about 20 degrees (head end low, the knees
// just past the high end), hands holding the sides of the board, a dumbbell held upright between the feet. Both knees
// curl the dumbbell up until the shins are about vertical to the floor, pause, and lower slowly; hips stay on the board.
// The decline puts the thighs on a slope so the hamstrings work from a more stretched hip position. Bilateral.
// Body, dumbbell and curl keys: the library's prone dumbbell leg curl (src/exercises/dumbbell-lying-femoral.json, built
// by author-dumbbell-lying-femoral.js), turned rigidly head-down by the decline angle about the bench's high edge (the
// root is pitch-only there, so the turn adds to the root pitch). The flat bench is replaced by the gear pack's
// decline_bench (rotY 180 so the board falls toward the head at +X; its ankle rollers are set under the board out of
// the way, since the feet hang free past the high end).
const B = require('./families/b8-20');
const { L, H, D } = B;
const { V, Q, R, rig, r1, clone } = L;
const GB = require('./families/gear-benches');
const G = require('./families/gear-g3attach');
const b = B.base('dumbbell-lying-femoral');

const m = B.meta({
  id: 'dumbbell-decline-lying-leg-curl', name: 'Dumbbell Decline Lying Leg Curl', url: '',
  aliases: ['Decline prone dumbbell leg curl', 'Dumbbell leg curl on a decline bench', 'Head-down lying femoral curl'],
  bodyPart: 'Thighs (hamstrings)', secondary: ['Calves'], equipment: ['Dumbbell (between the feet)', 'Decline bench'], difficulty: 'Intermediate',
  mechanics: 'Isolation (knee flexion)', plane: 'Sagittal', laterality: 'Bilateral, symmetric', side: 'bilateral',
  muscles: { target: ['hamstrings*'], synergist: ['calves*'], stabilizer: ['glute_max*', 'core', 'forearm_flexors*'], lengthened: ['quads*'] },
  notes: { hamstrings: 'Flex the knee against the dumbbell; with the hips flexed by the decline they work from a longer length (Maeo 2021 is not cited here; clinical opinion).', calves: 'Gastrocnemius assists knee flexion (clinical opinion).',
    glute_max: 'Keeps the hips on the board (clinical opinion).', core: 'Stops the low back arching (clinical opinion).', forearm_flexors: 'Grip the board (clinical opinion).', quads: 'Lengthen at the top (clinical opinion).' },
  breathing: ['Exhale as the heels curl up, inhale as they lower.', 'About 1.2 s up, 0.5 s hold, 2 s down'],
  rx: ['3', '8-12', '1-0.5-2-0', '2 times a week', 'Heavier dumbbell; have a partner place it between the feet.'],
  phases: [['setup', 'On the decline board, dumbbell between the feet', 0, 0.8, 'natural', 0.12, 'Lie face down on the decline board, head end low, knees just past the high end, a dumbbell squeezed upright between the feet; hold the board.'],
    ['curl', 'Curl up', 0.8, 2.0, 'exhale', 1, 'Breathe out and curl the heels up, feet flexed around the handle.'],
    ['hold', 'Squeeze', 2.0, 2.5, 'natural', 0.75, 'Shins about vertical; hips stay down.'],
    ['lower', 'Lower with control', 2.5, 4.3, 'inhale', 0.25, 'Breathe in and lower slowly to almost straight.'],
    ['reset', 'Reset', 4.3, 5.0, 'natural', 0.12, 'Knees soft at the bottom; repeat.']],
  mistakes: [['Lifting the hips off the board', 'Press the hips down; go lighter if they rise.'], ['Losing the squeeze on the dumbbell', 'Keep the feet flexed and pressed together.'], ['Dropping into full extension', 'Stop with the knees soft.'], ['Sliding down the board', 'Hold the board firmly.']],
  kin: [['Knee flexion', 'From about 10 degrees to 90-110 degrees (clinical opinion)', []], ['Hips', 'Pelvis and thighs on the declined board, knees just past its high end (standard setup)', []], ['Dumbbell', 'Upright between the feet, handle between the arches (standard setup)', []], ['Tempo', 'Controlled, slower down (clinical opinion)', []]],
  sources: [],
  safety: { cautions: ['Head-down position: come off the board slowly if you feel light-headed.', 'Have a partner place and remove the dumbbell.'], modify: ['Hamstring cramp: lighter weight, smaller range.'], regressions: ['Dumbbell lying femoral (flat bench).'], progressions: ['Heavier dumbbell.', 'Slower lowering.'] },
  camera: 'side', cameraOver: { side: { yaw: 0, pitch: 6, label: 'Side' }, threeQuarter: { yaw: 40, pitch: 14, label: '3/4' } },
  guides: [{ id: 'kneeAngle', kind: 'jointAngle', joint: 'knee_r', normBand: [90, 110], label: 'Knee flexion about 90-110 degrees' }],
  still: ['pelvis'], measure: 'kneeFlexion',
});
m.exercise.muscleNotes.hamstrings_r = m.exercise.muscleNotes.hamstrings_l = 'Flex the knee against the dumbbell; the decline flexes the hips a little, so they work from a longer length (clinical opinion).';

const ANG = +(process.env.ANG ?? 20), TOPH = +(process.env.TOPH ?? 72);
const bench0 = b.props.find((x) => x.kind === 'bench'), back = bench0.center[0] - bench0.size[0] / 2, len = bench0.size[0], SEAT = bench0.size[1];
const P = [back, SEAT, 0], lift = TOPH - SEAT, qz = Q.axis([0, 0, 1], -ANG);
const turn = (p) => { const q = clone(p); const d = V.sub(q.root.pos, P); q.root.pos = V.add(V.add(P, Q.rot(qz, d)), [0, lift, 0]).map(r1); q.root.rot = Object.assign({}, q.root.rot, { pitch: r1((q.root.rot.pitch || 0) - ANG) }); return q; };
const poses = {}; for (const [k, p] of Object.entries(b.poses)) poses[k] = turn(p);
// keep the heels' curl ending with the shins about vertical in the world: the decline already tilts the thighs, so the
// top keys bend ANG degrees less
for (const k of ['top', 'hold', 'u75', 'd70']) for (const s of ['r', 'l']) poses[k].ch[`knee_${s}`].flex = r1(poses[k].ch[`knee_${s}`].flex - ANG * ({ top: 1, hold: 1, u75: 0.6, d70: 0.6 })[k]);
const db = b.props.find((x) => x.kind === 'dumbbell');
const dbench = GB.declineBench({ x: back, rotY: 180, id: 'bench', params: { angle: ANG, topH: TOPH, padLen: r1(len), padW: 30, rollerAt: 20, rollerUp: -14, rollerR: 1, rollerGap: 6 } });
const ex = H.assemble(m, { contacts: [], poses, keyframes: clone(b.keyframes), props: [dbench.prop, clone(db)] });
// checks: the trunk and thighs on the board (no sinking), the dumbbell clear of the board, the body above the floor
const tl = R.buildTimeline(ex); let sink = { d: 1e9 }, dbB = 1e9, hand = 1e9, gap = -1e9;
for (let i = 0; i <= 300; i++) {
  const W = R.evalPose(rig, tl.pose((i / 300) * ex.timeline.duration), ex.contacts);
  const c = GB.bodyClear(W, dbench, { skip: /^(hand|thumb|forearm|upperarm|biceps|triceps|deltoid)_/ }); if (c.d < sink.d) sink = c;
  const r = G.dbParts(W, db); dbB = Math.min(dbB, ...r.ends.map((e) => GB.segClear(e, e, 5, dbench)));
  hand = Math.min(hand, W.wrist_r.p[1]);
  gap = Math.max(gap, Math.min(...['chest', 'pelvis'].map((id) => GB.bodyClear(W, dbench, { skip: new RegExp(`^(?!${id}$)`) }).d)));
}
const W0 = L.fk(poses.rest), Wt = L.fk(poses.hold);
const shinV = (W) => V.angle(V.sub(W.knee_r.p, W.ankle_r.p), [0, 1, 0]);
H.kin(ex, {
  'Knee flexion': [`≈${Math.round(H.kneeOf ? 0 : 0) || Math.round(180 - V.angle(V.sub(W0.hip_r.p, W0.knee_r.p), V.sub(W0.ankle_r.p, W0.knee_r.p)))}°`, `≈${Math.round(180 - V.angle(V.sub(Wt.hip_r.p, Wt.knee_r.p), V.sub(Wt.ankle_r.p, Wt.knee_r.p)))}° (shins ${Math.round(shinV(Wt))}° from vertical)`],
  Hips: [`Trunk and thighs on the ${ANG}° decline board (high edge ${TOPH} cm), knees just past it`, 'Unchanged'],
  Dumbbell: ['Upright between the feet', 'Rides with the feet'],
  Tempo: ['Set 0.8 s', '1.2 s up, 0.5 s hold, 1.8 s down'],
});
H.finish(ex, m, { pad: 5, extra: { sink, gap: r1(gap), dbBoard: r1(dbB), handY: r1(hand) }, fails: [sink.d < -1 ? `body into the board ${JSON.stringify(sink)}` : null, gap > 2.5 ? `body floating off the board ${gap}` : null, dbB < 0 ? 'dumbbell into the board' : null, hand < 3 ? 'hands at the floor' : null].filter(Boolean) });
