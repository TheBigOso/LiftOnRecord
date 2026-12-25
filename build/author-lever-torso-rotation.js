// Machine Torso Rotation:
// seated on a rotary torso machine (prop kind 'lever_machine', type hip_abduction re-fitted as
// in author-lever-kneeling-twist.js: one arm on a vertical axle hung from an overhead frame, lined up with the spine, a
// riser down to a pair of vertical handles in front of the chest; a seat pad). Feet flat, hips square and still on the
// seat, arms held in front of the chest on the handles; the upper trunk turns about 40 degrees to the right (lumbar,
// lower and upper thoracic rotation) and back under control. The hands stay fixed to the trunk, so they turn about the
// spine line with the handles. Authored on the right side (the player mirrors it). Family gear-lever.js, gear-g3m.js.
const L = require('./lib');
const { V, r1, clone } = L;
const H = require('./families/hips');
const C = require('./families/eq-cable');
const CH = require('./families/b3-chest');
const EQ = require('./families/equip');
const GL = require('./families/gear-lever');
const G3 = require('./families/gear-g3m');
const B7 = require('./families/b7-03');
const ID = 'lever-torso-rotation';
const meta = B7.meta({
  id: ID, name: 'Machine Torso Rotation', url: B7.gv(ID, 22060), aliases: ['Rotary torso machine', 'Seated torso twist machine', 'Machine trunk rotation'],
  bodyPart: 'Waist (obliques)', secondary: ['Abdominals'], equipment: ['Lever (rotary torso machine)'], difficulty: 'Beginner',
  mechanics: 'Isolation (trunk rotation)', plane: 'Transverse', laterality: 'Unilateral (twist to the right authored; mirrored for the left)', side: 'right',
  muscles: { target: ['obliques*'], synergist: ['core'], stabilizer: ['spinal_extensors*', 'glute_max*', 'forearm_flexors*'], lengthened: ['obliques*'] },
  notes: { obliques: 'The external oblique on one side and the internal oblique on the other turn the trunk against the lever.', core: 'Braces the trunk.', spinal_extensors: 'Keep the trunk tall.', glute_max: 'Keep the hips square on the seat.', forearm_flexors: 'Hold the handles.' },
  breathing: ['Breathe out as you turn, in as you come back.', 'About 1.3 s across, 2 s back'],
  rx: ['2-3', '10-15 each side', '1.3 s across, brief hold, 2 s back', '2 times a week', 'Small load steps; keep the range pain-free'],
  phases: [['setup', 'Facing forward', 0, 0.5, 'natural', 0.3, 'Sit tall on the seat, feet flat, hands on the handles in front of the chest.'],
    ['work', 'Twist right', 0.5, 1.8, 'exhale', 1, 'Turn the upper body to the right against the lever; the hips stay square.'],
    ['hold', 'Hold', 1.8, 2.3, 'hold', 1, 'Hold the turn briefly.'],
    ['return', 'Return', 2.3, 4.3, 'inhale', 0.6, 'Turn back to face forward under control.'],
    ['reset', 'Pause', 4.3, 4.8, 'natural', 0.3, 'Pause facing forward.']],
  mistakes: [['Turning the hips with the trunk', 'Keep the hips square on the seat.'], ['Jerking into the end range', 'Turn smoothly and stop short of the end range.'], ['Pushing with the arms', 'Keep the arms still; turn from the trunk.'], ['Slumping', 'Sit tall.']],
  kin: [['Trunk rotation', 'From facing forward to about 35-45 degrees of upper-trunk rotation (clinical opinion)'], ['Pelvis', 'Hips square and still on the seat (clinical opinion)'], ['Arms', 'Held in front of the chest; they turn with the trunk (clinical opinion)'],
    ['Lever', 'The handles turn about a vertical axle lined up with the spine (clinical opinion)'], ['Torso machine EMG', 'Torso-twist exercise on a training machine activated the obliques well (Scientifica 2015 torso-twist study)', ['torso2015']],
    ['Spine care', 'Controlled rotation under modest load; avoid jerky end-range twisting (McGill 1998)', ['mcgill1998']], ['Tempo', 'About 1.3 s across and 2 s back (clinical opinion)']],
  sources: ['torso2015', 'mcgill1998'],
  safety: { cautions: ['Low back pain or a disc history: use a small range and light load, or skip.'], modify: ['Smaller range.', 'Lighter load.'], regressions: ['Cable half kneeling Pallof press.'], progressions: ['Cable wood chop.'] },
  camera: 'front', still: ['pelvis'], measure: 'hipFlexion',
});
const N = 6, ROT = [4, 18, 18], HZ = 13;
const body = (y) => {
  const p = clone(L.POSES.standing({ stance: 11, toeOut: 0 }).pose); delete p.ik;
  p.root.pos = [0, y, 0]; p.root.rot = { pitch: 0 };
  for (const j of ['spine_l5', 'spine_t12', 'spine_t6']) p.ch[j] = { rot: 0, flex: 0, latFlex: 0 };
  p.ch.neck_c7 = { rot: 0, flex: 0 }; p.ch.head_c1 = { rot: 0, flex: 2 };
  for (const s of ['r', 'l']) { p.ch[`hip_${s}`] = { flex: 88, abd: 6, rot: 0 }; p.ch[`knee_${s}`] = { flex: 88 }; p.ch[`ankle_${s}`] = { dorsi: 0 }; }
  return p;
};
// root height: feet resting on the floor
let lo = 20, hi = 120;
for (let i = 0; i < 40; i++) { const y = (lo + hi) / 2, W = L.fk(body(y)); if (L.shapeMinY(W).y > 0.2) hi = y; else lo = y; }
let base = body(r1(hi));
const W0 = L.fk(base);
const SEATY = r1(Math.min(...['thigh_r', 'thigh_l', 'pelvis', 'glute_r', 'glute_l'].filter((id) => { try { H.bottomOf(W0, id); return true; } catch (e) { return false; } }).map((id) => H.bottomOf(W0, id))) - 0.3);
const S = W0.shoulder_r.p, G = [r1(S[0] + 30), r1(S[1] - 16), HZ];
const q = C.armR(base, [], { grip: G, axis: [0, 1, 0], palm: [0, 0, -1], wPalm: 1, guess: { plane: 80, elev: 70, axial: 0, pron: 90, flex: 60 } });
base = C.mirrorArm(CH.strip(q)); delete base.__err;
const at = (f) => { const p = clone(base); ['spine_l5', 'spine_t12', 'spine_t6'].forEach((j, i) => { p.ch[j].rot = r1(ROT[i] * f); }); p.ch.neck_c7.rot = r1(6 * f); return p; };
const Wa = L.fk(base), gp = V.scale(V.add(EQ.gripPoint(Wa, 'r').p, EQ.gripPoint(Wa, 'l').p), 0.5), spine = Wa.spine_t12.p;
const seatX = r1(Wa.pelvis.p[0] + 6);
const mk = (range) => GL.machine('hip_abduction', { arms: 'single', pivot: [r1(spine[0]), 235, 0], armY: 200, end: [r1(gp[0]), r1(gp[1]), 0], handleZ: HZ, endKind: 'handles', endSize: [14, 1.6], endRot: [90, 0, 0], follow: { grip: 'handle' }, range,
  seat: null, back: null, stack: null, pads: [{ c: [seatX, SEATY / 2, 0], size: [40, SEATY, 44], kind: 'box' }], columns: [[r1(spine[0] - 45), 0]] });
const Wt = L.fk(at(1)), A1 = r1(GL.angleOf(mk([-179, 179]), Wt, 'arm'));
const M = mk(G3.rangeOf(0, A1, 4));
const path = []; for (let i = 0; i <= N; i++) { const f = i / N; path.push({ f, pose: at(1 - f) }); }
const { poses, keyframes } = CH.repKeys(path, CH.phaseT(meta), null);
const ex = H.module_(meta, [], poses, keyframes);
ex.props = [M.prop, ...GL.handProps()];
const rep = GL.track(ex, M, { partSkip: { pad0: /^(glute|pelvis|thigh|hamstring)/ } });
GL.gate(ID, rep, { maxOffArc: 0.8 });
C.limits(ex.poses);
ex.checks.measure = { name: 'hipFlexion', min: 80, max: 96 };
const set = H.setKin(ex), d = G3.deg, tr = ROT.reduce((a, b) => a + b, 0);
set('Trunk rotation', 'setup', 'Facing forward'); set('Trunk rotation', 'peak', `${d(tr)} to the right (lumbar ${ROT[0]}°, thoracic ${ROT[1] + ROT[2]}°)`);
set('Pelvis', 'setup', `Seated on a ${SEATY} cm seat, hips and knees about 90°, feet flat`); set('Pelvis', 'peak', 'Unchanged');
set('Arms', 'setup', `Hands on vertical handles ${2 * HZ} cm apart in front of the chest`); set('Arms', 'peak', 'Unchanged relative to the trunk');
set('Lever', 'setup', 'Axle above the head, lined up with the spine'); set('Lever', 'peak', `Arm turns ${Math.abs(A1)}°; handles within ${rep.arms.arm.offArc} cm of the hands`);
set('Tempo', 'setup', 'Pause 0.5 s facing forward'); set('Tempo', 'peak', '1.3 s across, 0.5 s hold, 2 s back');
G3.fillDash(ex);
console.log(`Machine Torso Rotation: wrote ${L.write(ex)}\n  seat ${SEATY} pivot ${M.P.pivot} end ${M.P.end} A1 ${A1} grip ${q.__err ? q.__err.grip : ''}\n  ${JSON.stringify({ floor: rep.floor, arms: rep.arms, clear: rep.clear })}`);
