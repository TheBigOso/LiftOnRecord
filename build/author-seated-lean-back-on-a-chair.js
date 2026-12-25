// Seated Lean Back on a Chair:
// sitting tall near the front of a chair, feet flat (planted), arms reaching forward at shoulder height. Keeping the back
// long and the trunk braced, lean back from the hips toward the backrest (about 25-30 degrees, without touching it), hold,
// then return to tall sitting using the abdominals. The buttocks stay on the seat (b5-cablepull.js leanTo); the arms keep
// reaching forward about level. Bilateral; an eccentric/isometric trunk-control exercise for chair programmes.
const L = require('./lib');
const { V, R, r1, clone } = L;
const H = require('./families/hips');
const B = require('./families/b5-cablepull');
const Y = require('./families/b7-19');

const ID = 'seated-lean-back-on-a-chair';
const meta = Y.meta({
  id: ID, name: 'Seated Lean Back on a Chair', aliases: ['Chair lean back', 'Seated core lean-back', 'Seated hollow lean'],
  ref: ['', '', 'Seated Lean Back on a Chair', false],
  bodyPart: 'Back', secondary: ['Abdominals', 'Hip flexors'], equipment: ['Chair'], difficulty: 'Beginner', mechanics: 'Compound (trunk and hip control)', plane: 'Sagittal',
  muscles: { target: ['core'], synergist: ['hip_flexors*', 'obliques*'], stabilizer: ['spinal_extensors*', 'ant_deltoid*', 'quads*'], lengthened: [] },
  notes: { core: 'Rectus abdominis holds the trunk as it leans back and pulls it upright again.', hip_flexors: 'Hold the pelvis and trunk against gravity as you lean back.', obliques: 'Brace the trunk.', spinal_extensors: 'Keep the back long (no slumping).', ant_deltoid: 'Hold the arms forward.', quads: 'Steady the thighs with the feet pressing into the floor.' },
  breathing: ['Breathe in as you lean back, breathe out as you hold and return.', 'About 2 s back, 2 s hold, 1.5 s up'],
  rx: ['2-3', '8-12 (hold 2-5 s)', '2-2-2-0', '3 times a week', 'Lean further, cross the arms on the chest, then hold longer'],
  phases: [
    ['setup', 'Sit tall', 0, 0.6, 'natural', 0.2, 'Sit tall near the front of the chair, feet flat, arms reaching forward at shoulder height.'],
    ['lean', 'Lean back', 0.6, 2.4, 'inhale', 0.75, 'Brace and lean back from the hips with a long back, toward but not onto the backrest.'],
    ['hold', 'Hold', 2.4, 4.2, 'exhale', 1, 'Hold the lean; breathe out, keep the chin tucked and the feet down.'],
    ['up', 'Return', 4.2, 5.7, 'exhale', 0.6, 'Use the abdominals to bring the trunk back to tall sitting.'],
    ['reset', 'Sit tall', 5.7, 6.2, 'natural', 0.2, 'Reset; repeat.'],
  ],
  mistakes: [['Rounding the back to fake the lean', 'Keep the spine long and lean from the hips.'], ['Dropping onto the backrest', 'Stop short of the backrest and hold.'], ['Feet lifting', 'Press the feet into the floor.'], ['Holding the breath', 'Breathe out during the hold.']],
  kin: [['Trunk lean', 'From upright to about 25-30 degrees behind vertical (clinical opinion)', ['escamilla2006']], ['Hip angle', 'Opens from about 90 to about 115-120 degrees between trunk and thighs (clinical opinion)'], ['Arms', 'Reaching forward about level (clinical opinion)'], ['Tempo', 'About 2 s back, 2 s hold, 1.5 s up (clinical opinion)']],
  sources: ['escamilla2006'],
  safety: { cautions: ['Use a stable chair without wheels, with a backrest behind you.', 'Low-back pain: lean back less (clinical opinion).', 'Stop if sharp pain, numbness or tingling occurs.'], modify: ['Smaller lean', 'Hands on the thighs'], regressions: ['Smaller lean with the hands on the thighs'], progressions: ['Arms crossed on the chest', 'Longer hold', 'Hands behind the head'] },
  camera: 'side', planted: ['leg_r', 'leg_l'], measure: 'trunkFlexion',
});
const LEAN = -(+(process.env.LEAN || 28));
const base = Y.chairBase();
const leanPose = (lean) => {
  const p = B.leanTo(base, lean, { spine: { spine_l5: { flex: 0 }, spine_t12: { flex: r1(lean < 0 ? 2 * lean / LEAN : 0) }, spine_t6: { flex: r1(2 + 3 * (lean / LEAN)) } } });
  p.ch.neck_c7 = { rot: 0, flex: r1(6 * lean / LEAN) }; p.ch.head_c1 = { rot: 0, flex: r1(8 * lean / LEAN) };
  return Y.armSet(p, { sh: { plane: 88, elev: r1(86 + lean), axial: 0 }, el: 8, wr: { pron: 90 }, sc: { protract: 8, elevate: 2 } });
};
const FS = [0, 0.25, 0.5, 0.75, 1], poses = {};
FS.forEach((f, i) => { poses[`k${i}`] = leanPose(r1(2 + (LEAN - 2) * f)); });
poses.hold = leanPose(LEAN - 1);
const inv = (y) => { let a = 0, b = 1; for (let i = 0; i < 40; i++) { const m = (a + b) / 2; if (m * m * (3 - 2 * m) < y) a = m; else b = m; } return (a + b) / 2; };
const kf = [[0, 'k0'], [0.6, 'k0']];
FS.slice(1).forEach((f, i) => kf.push([0.6 + 1.8 * inv(f), `k${i + 1}`]));
kf.push([4.2, 'hold']);
FS.slice(0, -1).reverse().forEach((f, i) => kf.push([4.2 + 1.5 * inv(1 - f), `k${FS.length - 2 - i}`]));
kf.push([6.2, 'k0']);
const ex = H.module_(meta, base.contacts, poses, Y.keysFrom(kf));
// chair: backrest face 4 cm behind the rearmost point of the trunk / head at full lean
const rear = (W) => Math.min(...['pelvis', 'buttock_r', 'abdomen', 'ribcage', 'chest', 'traps_r', 'neck', 'head', 'hair'].map((id) => B.extreme(W, id, [-1, 0, 0])[0]));
const Wl = L.fk(poses.hold, base.contacts), Wt = L.fk(poses.k0, base.contacts), REAR = rear(Wl);
const s0 = base.seat, front = s0.center[0] + s0.size[0] / 2, needDepth = front - (REAR - 4 - 3);
ex.props = Y.chairProps(base, { extra: r1(Math.max(8, needDepth - s0.size[0])), backH: 44 });
const trunk = (W) => V.angle(V.sub(W.neck_c7.p, W.pelvis.p), [0, 1, 0]);
ex.checks.measure = { name: 'trunkFlexion', min: Math.floor(trunk(Wl) - 4), max: Math.ceil(trunk(Wl) + 4) };
const rep = Y.armScan(ex, { gap: false });
let seatGap = 0; for (const p of Object.values(poses)) seatGap = Math.max(seatGap, Math.abs(H.lowPoint(L.fk(p, base.contacts), 'buttock_r')[1] - base.seatPt[1]));
const set = H.setKin(ex);
const hipAng = (W) => V.angle(V.sub(W.neck_c7.p, W.pelvis.p), V.sub(W.knee_r.p, W.hip_r.p));
set('Trunk lean', 'setup', `${Y.deg(trunk(Wt))} from vertical (tall)`); set('Trunk lean', 'peak', `${Y.deg(trunk(Wl))} behind vertical, backrest ${r1(rear(Wl) - (ex.props[1].center[0] + 1.5))} cm behind the head and back`);
set('Hip angle', 'setup', `${Y.deg(hipAng(Wt))} trunk to thigh`); set('Hip angle', 'peak', `${Y.deg(hipAng(Wl))} trunk to thigh`);
set('Arms', 'setup', 'Reaching forward at shoulder height'); set('Arms', 'peak', 'Still reaching forward about level');
set('Tempo', 'setup', '0.6 s tall'); set('Tempo', 'peak', '1.8 s back, 1.8 s hold, 1.5 s up');
console.log(`Seated Lean Back on a Chair: wrote ${L.write(ex)}\n  ${JSON.stringify({ floor: rep.floor, slide: rep.slide, clear: rep.clear, jump: rep.jump, trunk: [r1(trunk(Wt)), r1(trunk(Wl))], seatGap: r1(seatGap), back: ex.props[1].center })}`);
Y.fail(ID, [rep.floor < -0.5 && 'below the floor', rep.slide > 0.05 && 'feet slide', rep.clear.d < -0.5 && `arm into the body ${JSON.stringify(rep.clear)}`, seatGap > 0.3 && 'buttocks leave the seat', ...Y.limits(poses)]);
void R; void clone;
