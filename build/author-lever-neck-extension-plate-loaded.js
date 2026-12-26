// Machine Neck Extension (Plate Loaded): seated on a
// plate-loaded neck machine (prop kind 'lever_machine', type calf_raise re-fitted: a seat, a static chest pad in front, side
// handles, and one lever with a head pad against the back of the head, plates on the horn). The lever pivot is put on the
// lower neck joint (C7) axis, so the head pad swings with the head and never slides. Trunk still against the chest pad,
// hands on the side handles: from the chin tucked toward the chest the head and neck extend back against the pad to looking
// up, pause, and return under control. The head stays in line with the neck (the movement is at the neck). Bilateral.
// Family build/families/gear-lever.js, gear-g3m.js, b8-05.js.
const L = require('./lib');
const { V, r1, clone } = L;
const H = require('./families/hips');
const C = require('./families/eq-cable');
const EQ = require('./families/equip');
const GL = require('./families/gear-lever');
const G3 = require('./families/gear-g3m');
const B = require('./families/b8-05');
const B7 = require('./families/b7-01');
const CH = require('./families/b3-chest');
const m = B.meta({
  id: 'lever-neck-extension-plate-loaded', name: 'Machine Neck Extension (Plate Loaded)', base: 'lying-neck-flexion',
  url: '',
  aliases: ['Plate-loaded neck extension machine', 'Seated machine neck extension', '4-way neck machine, extension'],
  bodyPart: 'Neck', difficulty: 'Intermediate',
  camera: Object.assign({}, B.LEVER_CAM, { default: 'side', presets: Object.assign({}, B.LEVER_CAM.presets, { side: { yaw: 180, pitch: 6, label: 'Side' } }) }), // seen from the left: the plates hang on the far (right) side
  equipment: ['Plate-loaded neck machine (seat, chest pad, head pad on a lever, side handles)', 'Weight plates'],
  measure: { name: 'trunkFlexion', min: 0, max: 15 },
  muscles: { target: ['upper_traps_r', 'upper_traps_l', 'spinal_extensors_r', 'spinal_extensors_l'], synergist: [], stabilizer: ['core', 'forearm_flexors_r', 'forearm_flexors_l'] },
  set: { 'checks.stillJoints': ['pelvis', 'spine_t6'], 'exercise.plane': 'Sagittal', 'exercise.laterality': 'Bilateral', 'activation.spinal_extensors_r': [[0, 0.1], [0.5, 0.15], [1.6, 0.5], [2.1, 0.55], [4.0, 0.3], [4.6, 0.1]], 'activation.spinal_extensors_l': [[0, 0.1], [0.5, 0.15], [1.6, 0.5], [2.1, 0.55], [4.0, 0.3], [4.6, 0.1]], 'activation.forearm_flexors_r': [[0, 0.15], [4.6, 0.15]], 'activation.forearm_flexors_l': [[0, 0.15], [4.6, 0.15]] },
  cautions: ['Use very light plates: the neck muscles are small; build up slowly over weeks.', 'Move slowly through a pain-free range; never jerk the head.', 'Skip this exercise with a recent neck injury or arm symptoms unless cleared by a clinician.'],
  modify: ['Neck discomfort: shorten the range to neutral and back.'], regressions: ['Lever with no plates.', 'Prone head lift on a bench, body weight only.'], progressions: ['Add a small plate.', 'Pause 2 s at the back.'],
  cues: ['Sit tall with the chest on the pad and hold the side handles; set the head pad on the back of the head and let the chin tuck toward the chest.', 'Breathe out and press the head back against the pad, the head moving in one piece with the neck.', 'Pause looking up, without pushing to the end of the range.', 'Breathe in and let the pad bring the head forward slowly.', 'Chin toward the chest, trunk still; press back again.'],
  mistakes: [['Jerking the head back', 'Move slowly, about 1.5 s back and 2 s forward.'], ['Leaning the trunk back', 'Keep the chest on the pad; only the neck moves.'], ['Too much load', 'Start with the lever alone.'], ['Cranking into full extension', 'Stop at a comfortable look-up position.']],
  kin: [['Neck extension', 'From flexed (chin toward the chest) to moderate extension (clinical opinion)'], ['Head', 'Stays in line with the neck (clinical opinion)'], ['Lever', 'Pivot on the lower neck axis, so the pad rides with the head (machine design)'], ['Trunk', 'Still against the chest pad (clinical opinion)'], ['Tempo', 'Slow, about 1.5 s back and 2 s forward (clinical opinion)']],
  guides: [{ id: 'headPath', kind: 'path', joint: 'head_c1', from: 0.5, to: 1.6, label: 'Head arcs back' }],
});
const F0 = 28, F1 = -24, PAD_T = 4;
// seated on the machine seat, feet on the floor, trunk upright, hands on side handles beside the hips
const M0 = GL.machine('calf_raise', { seat: { x: -8, y: 46, d: 40, w: 38, t: 8 }, back: null, pads: [] });
const s = GL.seated(M0, { feet: 'floor', knee: 90, stance: 16, footAhead: 6, lean: 0 });
const base = clone(s.pose), contacts = s.contacts;
base.ch.head_c1 = { rot: 0, flex: 0 };
const hs = G3.handsOnSide(base, contacts, { top: GL.seatTop(M0) });
const armed = hs.pose, grip = hs.grip;
const at = (f) => { const p = clone(armed); p.ch.neck_c7 = { rot: 0, flex: r1(f) }; return p; };
const Wn = L.fk(at(0), contacts), c7 = Wn.neck_c7.p, c1 = Wn.head_c1.p;
// head pad point: on the back of the head, 9 cm above C1 along the C7->C1 line, pad centre half its thickness off the skull
const T = 1 + 9 / V.len(V.sub(c1, c7)), q = V.add(c7, V.scale(V.sub(c1, c7), T));
const out = (pt) => ['head', 'hair', 'ear'].every((id) => !L.rig.shapes.find((sh) => sh.id === id) || EQ.pointShape(Wn, pt, id) > 0);
let back = 0; for (let x = -12; x < 25; x += 0.1) { if (!out([q[0] - x, q[1], 0])) back = x + 0.1; } // last point inside head or hair
const off = r1(back + PAD_T / 2 + 0.9);
const follow = { joints: ['neck_c7', 'head_c1'], t: +T.toFixed(4), off };
const S = Wn.shoulder_r.p, padX = r1(Math.max(...[-22, -14].map((dy) => B7.chestFrontX(Wn, S[1] + dy))) + 4.3);
const common = { seat: { x: -8, y: 46, d: 40, w: 38, t: 8 }, back: null, pivot: [r1(c7[0]), r1(c7[1]), 0], end: [0, 0, 0], armZ: 26, endKind: 'pad', endSize: [PAD_T, 14, 20], follow, load: 'plates', plateAt: 0.5, stack: null,
  pads: [{ c: [padX, r1(S[1] - 18), 0], size: [8, 30, 34], kind: 'box', post: true }, ...G3.sideBars(grip)], columns: [[r1(c7[0] - 30), 34]] };
common.end = GL.targetOf(GL.machine('calf_raise', Object.assign({}, common, { range: [-179, 179] })), Wn, 'arm').map(r1);
const M1 = GL.machine('calf_raise', Object.assign({}, common, { range: [-179, 179] }));
const A0 = r1(GL.angleOf(M1, L.fk(at(F0), contacts), 'arm')), A1 = r1(GL.angleOf(M1, L.fk(at(F1), contacts), 'arm'));
const M = GL.machine('calf_raise', Object.assign({}, common, { range: G3.rangeOf(A0, A1, 4) }));
const N = 6, path = []; for (let i = 0; i <= N; i++) { const f = i / N; path.push({ f, pose: at(F1 + (F0 - F1) * (0.5 - 0.5 * Math.cos(Math.PI * f))) }); }
// path f = 0 is the turnaround (extended), f = 1 the start (flexed)
const { poses, keyframes } = CH.repKeys(path, CH.phaseT(m), null);
const ex = H.module_(m, contacts, poses, keyframes);
ex.props = [M.prop, ...GL.handProps()];
const rep = GL.track(ex, M, { planted: ['leg_r', 'leg_l'], partSkip: { seat: /^(hand|thumb|forearm)_/, pad0: /^(hand|thumb|forearm|upperarm|biceps|triceps|elbow)_/ } });
GL.gate(m.exercise.id, rep, { maxOffArc: 0.6 });
C.limits(ex.poses);
const set = H.setKin(ex), d = G3.deg;
set('Neck extension', 'setup', `Neck flexed ${d(F0)} (chin toward the chest)`); set('Neck extension', 'peak', `Neck extended ${d(-F1)}`);
set('Head', 'setup', 'In line with the neck'); set('Head', 'peak', 'Unchanged');
set('Lever', 'setup', `Pivot on C7 (${M.P.pivot[0]}, ${M.P.pivot[1]} cm); pad on the back of the head`); set('Lever', 'peak', `Lever turns ${r1(Math.abs(A1 - A0))}°; pad within ${rep.arms.arm.offArc} cm of the head`);
set('Trunk', 'setup', 'Upright against the chest pad'); set('Trunk', 'peak', 'Unchanged');
set('Tempo', 'setup', 'Pause 0.5 s with the chin tucked'); set('Tempo', 'peak', '1.3 s back, 0.4 s pause, 2 s forward');
G3.fillDash(ex);
console.log(`${m.exercise.name}: wrote ${L.write(ex)}\n  pivot ${M.P.pivot} end ${M.P.end} off ${off} A ${A0}..${A1}\n  ${JSON.stringify({ floor: rep.floor, slide: rep.slide, arms: rep.arms, clear: rep.clear })}`);
