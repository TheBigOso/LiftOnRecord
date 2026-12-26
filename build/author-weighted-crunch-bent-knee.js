// Weighted Crunch (bent knee):
// the floor crunch with a weight plate hugged flat to the chest. Lying on the
// back on a mat, knees bent about 90 degrees and the feet flat (planted), a plate held on the chest with both hands on
// its rim at 3 and 9 o'clock. Curl the head, shoulders and shoulder blades off the mat while the low back stays down,
// squeeze, and lower with control. Built on the floor crunch (build/families/core-a.js lie, plantFeet, spine, neck); the
// arms are solved once in the chest frame (g3-benches armsAt, as the plate oblique crunch) and carried, so the plate rides
// on the chest and the grip width never changes. Plate: gear-bars plateProp (src/gear/bars.js). Bilateral.
const F8 = require('./families/b8-51');
const { L, V, r1, clone, H33 } = F8;
const C = require('./families/core-a');
const G3 = require('./families/g3-benches');
const GB = require('./families/gear-benches');
const GBR = require('./families/gear-bars');
const ID = 'weighted-crunch-bent-knee';
const m = F8.meta({
  id: ID, name: 'Weighted Crunch (bent knee)', url: '',
  aliases: ['Plate crunch', 'Weighted floor crunch', 'Crunch with a plate on the chest'],
  bodyPart: 'Waist (rectus abdominis)', secondary: ['Waist (obliques)'], equipment: ['Weight plate', 'Exercise mat'], difficulty: 'Beginner',
  mechanics: 'Isolation (trunk flexion)', plane: 'Sagittal', laterality: 'Bilateral, symmetric', side: 'bilateral',
  load: 'Choose a plate that lets you curl smoothly without pulling on the neck; the load is user-chosen.',
  muscles: { target: ['rectus_abdominis'], synergist: ['obliques*'], stabilizer: ['core', 'pecs*', 'biceps*'] },
  notes: { rectus_abdominis: 'Curls the thorax toward the pelvis; the plate adds load to the curl (Escamilla 2006).', obliques: 'Assist the trunk flexion.', core: 'Holds the low back on the mat.', pecs: 'Hug the plate to the chest.' },
  breathing: ['Exhale as you curl up, inhale as you lower.', 'About 1 s up, 0.5 s squeeze, 1.5 s down'],
  rx: ['2-4', '10-20', '1-1-2-0', '2-3 times a week', 'Heavier plate, or hold it higher on the chest. The load is user-chosen.'],
  phases: [['setup', 'Lie, plate on the chest', 0, 0.8, 'natural', 0.1, 'Lie on your back, knees bent, feet flat; hug the plate to the chest, hands on the rim.'],
    ['curl', 'Curl up', 0.8, 1.8, 'exhale', 1, 'Breathe out and curl the head, shoulders and shoulder blades off the mat.'],
    ['squeeze', 'Squeeze', 1.8, 2.3, 'natural', 1, 'Squeeze the abs; the low back stays on the mat.'],
    ['lower', 'Lower', 2.3, 3.9, 'inhale', 0.2, 'Lower the shoulder blades, then the head, under control.'],
    ['rest', 'Reset', 3.9, 4.6, 'natural', 0.1, 'Rest briefly; repeat.']],
  mistakes: [['Pulling the head forward', 'Keep a fist of space between the chin and the chest; curl with the trunk.'], ['Low back lifting', 'Curl only the shoulder blades off the mat.'], ['Plate sliding up to the throat', 'Hold it on the lower chest.'], ['Bouncing', 'Pause at the top and lower slowly.']],
  kin: [['Upper trunk', 'Shoulder blades off the mat; partial curl (Escamilla 2006)', ['escamilla2006']], ['Low back', 'Stays on the mat (McGill 1998)', ['mcgill1998']], ['Plate', 'Hugged flat on the chest', []], ['Legs', 'Knees bent about 90 degrees, feet flat', []], ['Tempo', 'Controlled (clinical opinion)', []]],
  sources: ['escamilla2006', 'mcgill1998', 'axler1997'],
  safety: { cautions: ['Neck strain: support the head lightly with one hand and use a lighter plate.'], modify: ['Low-back pain: smaller curl.'], regressions: ['Bodyweight crunch.'], progressions: ['Heavier plate.', 'Decline-bench weighted crunch.'] },
  camera: 'side', planted: ['leg_r', 'leg_l'], still: ['ankle_r', 'ankle_l', 'pelvis'], measure: 'trunkFlexion',
});
const B = C.lie({ kneeFlex: 90, headRest: 'floor' });
const FT = C.plantFeet(B.pose, 90);
let base = FT.pose;
const NECK0 = r1(base.ch.neck_c7.flex + base.ch.head_c1.flex);
const Wb = L.fk(base, FT.contacts), Tx = (v) => G3.dirIn(Wb, 'spine_t6', v), T6 = (o) => G3.inFrame(Wb, 'spine_t6', o);
const chestF = -Math.min(...['pecs_r', 'pecs_l', 'chest', 'ribcage'].map((s) => GB.shapePlane(Wb, s, { o: Wb.spine_t6.p, n: Tx([-1, 0, 0]) })));
// GYM-242: the plate's back face rests on the sternum. The athlete mesh's chest sits about 3 cm under the rig's chest
// capsules (checked in the exported model from the side), so the plate centre is put on the rig's chest plane: its back
// face is about 2.5 cm inside the capsules and touches the drawn chest. Tilted 6 degrees so its lower rim clears the belly
// at the top of the curl; it rides with the chest frame through the curl.
const Dp = 30, gw = GBR.plateGripWidth(Dp), c = T6([chestF, 0, 0]), ax = Tx(V.norm([-0.1, 1, 0]));
const arms = G3.armsAt(base, { g: V.add(c, V.scale(Tx([0, 0, 1]), gw / 2)), palm: Tx([0, 0, -1]), axis: ax, elbow: T6([chestF + 1, -12, 26]), wElbow: 0.3 },
  { g: V.add(c, V.scale(Tx([0, 0, -1]), gw / 2)), palm: Tx([0, 0, 1]), axis: ax, elbow: T6([chestF + 1, -12, -26]), wElbow: 0.3 });
const armErr = arms.__err; base = arms; delete base.__err; delete base.__cost;
function curl(k) { const p = C.spine(clone(base), base, { l5: k.l5, t12: k.t12, t6: k.t6 }); C.neck(p, k.neck == null ? NECK0 : k.neck); for (const s of ['r', 'l']) G3.copyArm(p, base, s); return p; }
const KEYS = { lie: { l5: 0, t12: 0, t6: 0, neck: null }, peel: { l5: 0.5, t12: 7, t6: 10, neck: 20 }, top: { l5: 2, t12: 20, t6: 16, neck: 26 }, topHold: { l5: 2.5, t12: 21, t6: 16.5, neck: 26 }, down: { l5: 0.5, t12: 5, t6: 7, neck: 18 }, touch: { l5: 0, t12: 1, t6: 2, neck: 8 } };
const { poses, keyframes } = F8.timeline([[0, 'lie', curl(KEYS.lie)], [0.8, 'lie'], [1.15, 'peel', curl(KEYS.peel)], [1.8, 'top', curl(KEYS.top)], [2.3, 'topHold', curl(KEYS.topHold)], [3.3, 'down', curl(KEYS.down)], [3.9, 'touch', curl(KEYS.touch)], [4.3, 'lie'], [4.6, 'lie']]);
// exercise mat (GYM-242): a real 1 cm pad drawn in the model (kind 'mat' is only the viewer's floor tint and is not in
// the GLB), and the whole body lifted by its thickness so the back, buttocks and feet rest on it
const MAT_H = 1;
for (const q of Object.values(poses)) { q.root.pos[1] = r1(q.root.pos[1] + MAT_H); for (const k of Object.keys(q.ik || {})) if (q.ik[k].target) q.ik[k].target = [q.ik[k].target[0], r1(q.ik[k].target[1] + MAT_H), q.ik[k].target[2]]; }
const ex = H33.assemble(m, { contacts: FT.contacts, poses, keyframes, props: [{ id: 'exercise_mat', kind: 'box', color: '#2f4d55', center: [-10, 0, 0], size: [180, MAT_H, 60] }, GBR.plateProp({ two: true, D: Dp, thick: 4 })] });
let wMin = 1e9, wMax = -1e9, chest = 1e9, lowBack = 0, chestId = '', bodyLow = 1e9, chestMin = 1e9, chestMax = -1e9;
const probe = (W) => { const pa = GBR.plateAt(W, { D: Dp }); wMin = Math.min(wMin, pa.width); wMax = Math.max(wMax, pa.width); { const pc = GBR.plateClear(W, { D: Dp }, /^(hand|thumb|forearm)_/); if (pc.d < chest) { chest = pc.d; chestId = pc.id; } } lowBack = Math.max(lowBack, C.minOf(W, ['abdomen', 'pelvis'])); bodyLow = Math.min(bodyLow, L.shapeMinY(W).y); const cc = GBR.plateClear(W, { D: Dp }, /^(?!(pecs_|chest|ribcage))/).d; chestMin = Math.min(chestMin, cc); chestMax = Math.max(chestMax, cc); };
const Wl = L.fk(poses.lie, FT.contacts), Wt = L.fk(poses.top, FT.contacts);
H33.kin(ex, {
  'Upper trunk': [`${H33.deg(C.upperFromFloor(Wl))} from the floor`, `${H33.deg(C.upperFromFloor(Wt))} (C7 up ${r1(Wt.neck_c7.p[1] - Wl.neck_c7.p[1])} cm)`],
  'Low back': ['On the mat', 'On the mat (pelvis still)'],
  Plate: [`${Dp} cm plate, hands ${gw} cm apart on the rim`, 'Rides on the chest through the curl'],
  Legs: [`Hip ${H33.deg(base.ch.hip_r.flex)}, knee ${H33.deg(C.kneeOf(Wl, 'r'))}`, 'Unchanged'],
  Tempo: ['Rest 0.8 s', '1 s up, 0.5 s squeeze, 1.6 s down'],
});
F8.done(ex, m, { probe, fails: () => [wMax - wMin > 1 && 'plate grip drifts', chest < -3.5 && `plate into the chest ${chest.toFixed(1)}`, armErr > 1 && `grip miss ${armErr}`, chestMax > -1.5 && `plate stands off the chest ${chestMax.toFixed(1)}`].filter(Boolean) });
console.log('  plate', wMin.toFixed(1), wMax.toFixed(1), 'chest', chest.toFixed(2), chestId, 'armErr', armErr, 'lowBack', lowBack.toFixed(1), 'bodyLow', bodyLow.toFixed(2), 'sternum gap', chestMin.toFixed(2), chestMax.toFixed(2));
