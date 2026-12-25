// Cable Two Arm Curl on Incline Bench: seated on an
// adjustable bench with the back pad at 55 degrees, buttocks and upper back on the pad, feet flat, between two cable
// towers whose low pulleys sit behind the bench, one on each side. A D-handle in each hand (palms forward); the cables run
// back and down from the hands to the pulleys, past the sides of the bench. The arms hang behind the trunk line (long-head
// stretch) and both arms curl with the upper arms kept back, short squeeze, slow lower and a pause in the stretch. The
// cable analogue of the dumbbell incline curl: copied from author-dumbbell-incline-curl.js (b3-curls seatOnBench, arm
// keys) with the dumbbells swapped for two cable handles. Bilateral.
const L = require('./lib');
const { V, r1 } = L;
const C = require('./families/b3-curls');
const D = require('./families/dumbbell');
const EQ = require('./families/equip');
const M = require('./families/b7-05');
const ID = 'cable-two-arm-curl-on-incline-bench';
const meta = M.meta({
  id: ID, name: 'Cable Two Arm Curl on Incline Bench', url: '',
  aliases: ['Incline bench cable curl', 'Two-arm incline cable curl (low pulleys behind)', 'Cable incline biceps curl'], bodyPart: 'Upper arms (biceps)', secondary: ['Forearm flexors (brachioradialis)', 'Front of the shoulders (isometric)'], equipment: ['Cable crossover (two low pulleys)', 'D-handle x2', 'Adjustable bench (incline)'],
  mechanics: 'Isolation (elbow flexion)', plane: 'Sagittal', side: 'bilateral', cam: 'front',
  muscles: { target: ['biceps_r', 'biceps_l'], synergist: ['forearm_flexors_r', 'forearm_flexors_l'], stabilizer: ['ant_deltoid_r', 'ant_deltoid_l', 'core'], lengthened: ['biceps_r', 'biceps_l', 'ant_deltoid_r', 'ant_deltoid_l'] },
  notes: { biceps_r: 'Prime mover; with the arm behind the trunk the long head works from a lengthened position (Oliveira 2009 for shoulder position in curls).', biceps_l: 'Prime mover from a lengthened position (Oliveira 2009).', forearm_flexors_r: 'Brachioradialis helps flex the elbow (clinical opinion).', forearm_flexors_l: 'Brachioradialis helps flex the elbow (clinical opinion).', ant_deltoid_r: 'Keeps the upper arm from swinging forward (clinical opinion).', ant_deltoid_l: 'Keeps the upper arm from swinging forward (clinical opinion).', core: 'Keeps the back on the pad (clinical opinion).' },
  breathing: { pattern: 'Exhale as the handles curl up, inhale as they lower.', cadence: 'About 1.2 s up, 0.3 s squeeze, 2.5 s down, a pause in the stretch' },
  rx: { reps: '10-12', tempo: '1.2-0.3-2.5-1', progression: 'Add a plate on the stack once 12 strict reps are easy' },
  phases: [
    { id: 'setup', label: 'Arms hanging', end: 0.8, cue: 'Sit back on the incline bench between the low pulleys, a handle in each hand, arms hanging behind the body, palms forward.', w: 0.2 },
    { id: 'lift', label: 'Curl up', end: 2.0, breath: 'exhale', cue: 'Breathe out and curl both handles up, keeping the upper arms back.', w: 1 },
    { id: 'top', label: 'Squeeze', end: 2.3, cue: 'Squeeze the biceps at the top without bringing the elbows forward.', w: 1 },
    { id: 'lower', label: 'Lower slowly', end: 4.8, breath: 'inhale', cue: 'Breathe in and lower slowly to straight arms.', w: 0.45 },
    { id: 'reset', label: 'Stretch', end: 6.0, cue: 'Pause in the stretch with the cables taut, then curl again.', w: 0.2 },
  ],
  mistakes: [['Elbows swinging forward', 'Keep the upper arms hanging back; only the forearms move.'], ['Lifting the back off the pad', 'Keep the back and head on the bench.'], ['Cutting the stretch short', 'Lower to straight arms each rep.'], ['Turning the wrists in', 'Keep the palms facing up through the curl.']],
  kin: [['Elbow flexion (forearm to upper arm)', 'From straight to about 125-135 degrees (clinical opinion)', []], ['Forearm rotation (wrist pron channel, 0 = palm up/forward, 90 = thumb up)', 'Supinated throughout (clinical opinion)', []], ['Upper arm from the trunk line (sagittal)', 'Held behind the trunk line (Oliveira 2009)', ['oliveira2009']], ['Tempo', 'Controlled, slower lowering (clinical opinion)', []], ['Back pad angle', 'About 45-60 degrees (clinical opinion)', []], ['Cable', 'Low pulleys behind the bench, one per side (clinical opinion)', []]],
  safety: { cautions: ['The stretched start loads the front of the shoulder; use a light stack.'], modify: ['Shoulder discomfort: raise the back pad.'], regressions: ['Dumbbell incline curl with light weights.'], progressions: ['Heavier stack.', 'Longer pause in the stretch.'] },
  act: { biceps_r: [0.12, 0.8], biceps_l: [0.12, 0.8], forearm_flexors_r: [0.15, 0.35], forearm_flexors_l: [0.15, 0.35], ant_deltoid_r: [0.08, 0.16], ant_deltoid_l: [0.08, 0.16], core: [0.08, 0.14] },
  guides: [{ id: 'handPath', kind: 'path', joint: 'wrist_r', from: 0.8, to: 2.0, label: 'Handles curl up' }],
  checks: { stillJoints: [], plantedContacts: ['leg_r', 'leg_l'], measure: { name: 'trunkFlexion', min: 25, max: 50 } },
});

const ANGLE = 55, SEAT = 32, WIDTH = 28, HINGE_X = -20;
// Rig shapes rest on the seat and pad (rig v2 matches the skinned mesh, so no mesh offsets); env overrides for experiments
const OFF = { seatOff: +(process.env.SEAT_OFF ?? 0), lowOff: +(process.env.LOW_OFF ?? 0), upOff: +(process.env.UP_OFF ?? 0), headOff: +(process.env.HEAD_OFF ?? 0) };
const b = D.bench({ x: HINGE_X + SEAT / 2, seat: SEAT, height: 45, width: WIDTH, angle: ANGLE, back: 80 }), pad = C.padFrame(b, WIDTH);
const S = C.seatOnBench(b, pad, Object.assign({ stance: 17, footDX: 33, headOn: false }, OFF));
const { contacts } = S;
// head neutral to slightly tucked so the eyes look forward-up rather than at the ceiling (it lifts off the pad a little)
S.pose.ch.neck_c7 = { rot: 0, flex: 2 }; S.pose.ch.head_c1 = { rot: 0, flex: 14 };
const arm = (a) => ({ plane: a.plane, elev: a.elev, axial: (a.twist || 0) - a.plane, flex: a.flex, pron: a.pron });
const BOT = { plane: -60, elev: 40, flex: 5, pron: 8, twist: 0 };
// the humerus turns out a little (twist -20) so the forearm path clears the front of the thigh near the hip
const TOP = { plane: -60, elev: 31, flex: 128, pron: 0, twist: -20 };
const SQZ = Object.assign({}, TOP, { flex: 130, elev: 30 });
const mk = (a) => { const p = L.clone(S.pose); C.setArm(p, 'r', arm(a)); C.setArm(p, 'l', arm(a)); return p; };
const poses = { bottom: mk(BOT), up50: mk(C.mixArm(BOT, TOP, 0.5)), top: mk(TOP), squeeze: mk(SQZ), down66: mk(C.mixArm(BOT, TOP, 0.66)), down33: mk(C.mixArm(BOT, TOP, 0.33)) };
const ph = (id) => C.phase(meta, id);
const keyframes = [{ t: 0, pose: 'bottom' }, { t: ph('lift').start, pose: 'bottom' }, { t: 1.4, pose: 'up50' }, { t: ph('top').start, pose: 'top' }, { t: ph('top').end, pose: 'squeeze' },
  { t: 3.1, pose: 'down66' }, { t: 3.95, pose: 'down33' }, { t: ph('lower').end, pose: 'bottom' }, { t: meta.timeline.duration, pose: 'bottom' }];
const ENV = (k, v) => +(process.env[k] ?? v);
const Wb0 = L.fk(poses.bottom, contacts), hb = EQ.gripPoint(Wb0, 'r').p;
const AR = [r1(hb[0] - ENV('AX', 55)), 15, r1(hb[2] + ENV('AZ', 30))], AL = [AR[0], AR[1], -AR[2]];
const props = [b.prop, EQ.cableTower(AR, { offset: [-10, 12], id: 'towerR' }), EQ.cableTower(AL, { offset: [-10, -12], id: 'towerL' }),
  { id: 'handle_r', kind: 'cable', attachment: 'handle', anchor: AR, attach: { joint: 'wrist_r' } }, { id: 'handle_l', kind: 'cable', attachment: 'handle', anchor: AL, attach: { joint: 'wrist_l' } }];
const ex = C.assemble(meta, { contacts, poses, keyframes, props });
const seatBox = { center: b.prop.center, size: b.prop.size };
const rep = C.loopCheck(ex, { benchBox: seatBox });
const lc = M.lineChecks(ex, [{ anchor: AR, side: 'r' }, { anchor: AL, side: 'l' }], { planted: ['leg_r', 'leg_l'] });
// cable vs the back pad and seat: sample the line and keep it outside the pad's half-width (plus 1 cm) where it passes the bench
const padHalf = WIDTH / 2 + 1; let padLine = 1e9;
{ const tl2 = L.R.buildTimeline(ex); for (let i = 0; i <= 120; i++) { const W = L.R.evalPose(L.rig, tl2.pose((i / 120) * meta.timeline.duration), contacts); for (const [A, sd] of [[AR, 'r'], [AL, 'l']]) { const g = EQ.gripPoint(W, sd).p; for (let k = 0; k <= 20; k++) { const p = V.add(g, V.scale(V.sub(A, g), k / 20)); if (p[1] < 125 && p[0] > HINGE_X - 70 && p[0] < HINGE_X + SEAT) padLine = Math.min(padLine, Math.abs(p[2]) - padHalf); } } } }
if (lc.lineMin < 0.8) { console.error(`FAIL ${ID}: cable into the body ${JSON.stringify(lc.lines)}`); process.exitCode = 1; }
if (padLine < 0) { console.error(`FAIL ${ID}: cable through the bench ${padLine.toFixed(2)}`); process.exitCode = 1; }
// pad clearance for the dumbbells and arms over the loop
const tl = L.R.buildTimeline(ex); let padDb = 1e9, padArm = 1e9;
for (let i = 0; i <= 300; i++) { const W = L.R.evalPose(L.rig, tl.pose((i / 300) * meta.timeline.duration), contacts); for (const s of ['r', 'l']) { padDb = Math.min(padDb, C.benchClearance(W, s, pad, seatBox)); padArm = Math.min(padArm, C.armPadClearance(W, s, pad)); } }
const Wb = L.fk(poses.bottom, contacts), Wt = L.fk(poses.squeeze, contacts);
C.fillCurlKin(ex, Wb, Wt, poses.bottom, poses.squeeze, 'r', ['Arms hanging 0.8 s', '1.2 s up, 0.3 s squeeze, 2.5 s down, 1.2 s pause in the stretch']);
C.setKin(ex, 'Cable', 'setup', `Low pulleys ${AR[1]} cm high, ${-r1(AR[0] - hb[0])} cm behind the hands, ${2 * AR[2]} cm apart`); C.setKin(ex, 'Cable', 'peak', `Clear of the body by at least ${lc.lineMin} cm and outside the bench`);
const trunk = V.angle(V.sub(Wb.neck_c7.p, Wb.pelvis.p), [0, 1, 0]);
C.setKin(ex, 'Back pad angle', 'setup', `${ANGLE}° from the floor (trunk line ≈${Math.round(trunk)}° back from vertical)`);
C.setKin(ex, 'Back pad angle', 'peak', 'Unchanged (the trunk stays on the pad)');
const kneeOf = (W, s) => 180 - V.angle(V.sub(W[`hip_${s}`].p, W[`knee_${s}`].p), V.sub(W[`ankle_${s}`].p, W[`knee_${s}`].p));
const m = S.measure(Wb);
console.log(`${ID}: wrote ${L.write(ex)}\n  ${JSON.stringify(Object.assign(rep, { lines: lc.lines, padLine: +padLine.toFixed(2), padDb, padArm, rig: m, knee: Math.round(kneeOf(Wb, 'r')), trunk: +trunk.toFixed(1), root: poses.bottom.root }))}`);
module.exports = { ex, b, pad, m };
if (rep.slide > 0.05) { console.error('FAIL: planted foot slides'); process.exitCode = 1; }
if (rep.body.d < 0 || rep.dbFloor < 0 || padDb < 0 || padArm < 0) { console.error('FAIL: dumbbell or arm passes into the body, the bench or the floor'); process.exitCode = 1; }
