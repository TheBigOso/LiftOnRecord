// Dumbbell One Arm Floor Fly: lying
// on the mat, knees bent and feet flat (planted leg contacts), one dumbbell in the right hand with a neutral grip, the left
// hand resting on the stomach (constant channels). The arm opens in a wide arc with the elbow held at a soft fixed bend
// (about 22 degrees, Solstad 2020) until the back of the upper arm rests on the floor, pause, then sweeps back over the
// chest. Authored right (the player mirrors). The bottom of the arc is solved so the arm shapes just touch the floor.
// Families b4-floorpush.js (floor lying, sweep), b3-chest.js (fly arc) and b4-benchpress.js (restHand).
const L = require('./lib');
const { V, r1, clone } = L;
const B = require('./families/b4-floorpush');
const C = require('./families/b3-chest');
const H = require('./families/hips');
const P = require('./families/b4-benchpress');
const { derive, rightOnly, GV } = require('./families/b8-18');
const meta = derive('dumbbell-floor-fly', {
  id: 'dumbbell-one-arm-floor-fly', name: 'Dumbbell One Arm Floor Fly', url: GV(13821, 'dumbbell-one-arm-floor-fly'),
  aliases: ['Single-arm dumbbell floor fly', 'One-arm floor flye', 'Unilateral lying floor fly'],
  cues: {
    setup: 'Lie on the mat, knees bent and feet flat; hold one dumbbell over the chest, palm facing in, elbow softly bent; rest the other hand on your stomach.',
    lower: 'Breathe in and open the arm in a wide arc out to the side, keeping the same soft elbow bend and the hips square.',
    bottom: 'The back of the upper arm touches the floor lightly; palm faces the ceiling.',
    press: 'Breathe out and squeeze the chest to sweep the dumbbell back up along the same arc.',
    reset: 'Dumbbell back over the chest, trunk still square; repeat, then switch sides.',
  },
  mistakes: [['Trunk rolling toward the dumbbell', 'Brace and keep both shoulder blades and both hips on the floor.'], ['Turning it into a press', 'Fix a soft elbow bend at the top and keep it all the way down and up.'], ['Dropping the arm onto the floor', 'Lower slowly and let the upper arm only touch the floor.'], ['Locked straight elbow', 'Keep a soft bend (elbow at about 150-160 degrees).']],
  kin: { Grip: ['Grip', 'Neutral: palm faces in at the top and the ceiling at the bottom (clinical opinion)', []], 'Free arm': ['Free arm', 'Rests on the stomach (clinical opinion)', []] },
  mod: (m) => { rightOnly(m); m.props = m.props.filter((p) => p.id !== 'dbL'); },
});
const ELBOW = 22, TO_FEET = 14, TOP_OUT = 0.06, DB_CLR = 0.5;
const T = C.phaseT(meta), lf = B.lieFloor(), { contacts, foot } = lf;
const rest = P.restHand(lf.base, { lift: +(process.env.LIFT ?? 2.5) }), base = rest.pose;
const W0 = L.fk(base, contacts), F = C.trunkFrame(W0);
const dTop = V.norm(V.add([0, 1, 0], V.scale(F.w, TOP_OUT)));
const botAt = (dip) => C.flyPath(base, { dTop, dBot: C.upperArmDir(F, 90 - TO_FEET, dip), elbow: ELBOW, n: 1 })[1].pose;
const dbLow = (W) => { const d = C.dbAt(W, 'r'); return Math.min(...d.ends.map((e) => e[1])) - d.r; };
const DIP = r1(B.bisect((dip) => { const W = L.fk(botAt(dip), contacts); return Math.min(B.armMinY(W) - 0.05, dbLow(W) - DB_CLR); }, -10, 30) - 0.1);
const dBot = C.upperArmDir(F, 90 - TO_FEET, DIP);
const path = C.flyPath(base, { dTop, dBot, elbow: ELBOW, n: 6 }).map((k) => ({ f: 1 - k.f, pose: C.strip(k.pose) })).reverse();
const settle = C.strip(C.flyPath(base, { dTop, dBot: C.upperArmDir(F, 90 - TO_FEET, DIP - 1.2), elbow: ELBOW, n: 1 })[1].pose);
const { poses, keyframes } = C.repKeys(path, T, settle);
const ex = H.module_(meta, contacts, poses, keyframes);
let elbowR = [999, -999];
const sw = B.floorSweep(ex, { grips: [{ side: 'r', grip: 'handle' }], probe: (W) => { const e = C.elbowFlexOf(W); elbowR = [Math.min(elbowR[0], e), Math.max(elbowR[1], e)]; } });
const Wt = L.fk(poses.top, contacts), Wb = L.fk(poses.bottom, contacts), set = H.setKin(ex), d = (v) => `≈${Math.round(v)}°`;
const dbB = C.dbAt(Wb, 'r'), fromVert = (W) => V.angle(V.sub(W.elbow_r.p, W.shoulder_r.p), [0, 1, 0]);
set('Elbow flexion', 'setup', `${d(C.elbowFlexOf(Wt))} flexion (elbow angle ${d(180 - C.elbowFlexOf(Wt))})`); set('Elbow flexion', 'peak', `${d(C.elbowFlexOf(Wb))} at the bottom; ${r1(elbowR[0])}-${r1(elbowR[1])}° through the loop`);
set('Arm opening', 'setup', `Upper arm ${d(fromVert(Wt))} from vertical`); set('Arm opening', 'peak', `${d(fromVert(Wb))} from vertical at the bottom, ${TO_FEET}° toward the hips`);
set('Upper arm on the floor', 'setup', '–'); set('Upper arm on the floor', 'peak', `Arm shapes ${r1(B.armMinY(Wb))} cm above the floor, dumbbell ${r1(dbLow(Wb))} cm`);
set('Grip', 'setup', 'Neutral, palm facing in over the chest'); set('Grip', 'peak', `Palm up at the bottom; dumbbell centre ${r1(dbB.c[2])} cm out from the midline, ${r1(dbB.c[1])} cm above the floor`);
set('Free arm', 'setup', 'Left hand resting on the stomach'); set('Free arm', 'peak', 'Unchanged');
set('Knee flexion', 'setup', `${d(H.kneeOf(W0, 'r'))}, feet ${2 * foot[2]} cm apart`); set('Knee flexion', 'peak', 'Unchanged (feet planted)');
set('Tempo', 'setup', `Top ${T.h} s`); set('Tempo', 'peak', `${r1(T.b - T.h)} s down, ${r1(T.p - T.b)} s on the floor, ${r1(T.r - T.p)} s up, ${r1(T.D - T.r)} s squeeze`);
const tf = V.angle(V.sub(W0.neck_c7.p, W0.pelvis.p), [0, 1, 0]);
ex.checks.measure = { name: 'trunkFlexion', min: Math.floor(tf - 3), max: Math.ceil(tf + 3) };
console.log(`Dumbbell One Arm Floor Fly: wrote ${L.write(ex)}\n  dip ${DIP} elbow ${elbowR.map(r1)} rest cost ${rest.cost.toFixed(3)}\n  sweep ${JSON.stringify(sw)}`);
if (sw.slide > 0.05) { console.error('FAIL: planted foot slides'); process.exitCode = 1; }
if (sw.floor < -0.5 || sw.dbFloor < 0 || sw.dbBody > 0.5) { console.error('FAIL: floor or dumbbell collision'); process.exitCode = 1; }
