// Bodyweight Heel Elevated Bulgarian Split Squat:
// the top of the left foot (laces) rests on a 45 cm flat bench behind, the right foot is planted
// about a leg length ahead with its heel up on a low block (foot pitched 15 degrees heel-up, the ball of the foot on the
// floor), hands on the hips. The pelvis drops until the front thigh is about parallel, the front knee travelling well
// forward over the toes, then rises. Both feet planted. Copied from author-dumbbell-bulgarian-split-squat.js with the
// front foot raised as in build/families/b6-01.js heelSquat (hips.js heelRaise) and the hands on the hips (lunge.js).
// Authored right leg in front (the player mirrors).
const L = require('./lib');
const { R, V, Q, r1, clone } = L;
const HP = require('./families/hips');
const S1 = require('./families/b6-01');
const { makeFamily } = require('./families/lunge');
const H = require('./families/b7-33');

const m = H.meta({
  id: 'bodyweight-heel-elevated-bulgarian-split-squat', name: 'Bodyweight Heel Elevated Bulgarian Split Squat', url: '',
  aliases: ['Heel-elevated rear-foot-elevated split squat', 'Heels-up Bulgarian split squat', 'Quad-focused Bulgarian split squat'],
  bodyPart: 'Thighs (quadriceps)', secondary: ['Hips (glutes)', 'Core'], equipment: ['Body weight', 'Flat bench', 'Heel block or plate'], difficulty: 'Intermediate',
  mechanics: 'Compound (hip, knee and ankle)', plane: 'Sagittal', laterality: 'Unilateral', side: 'right',
  muscles: { target: ['quads_r', 'glute_max_r'], synergist: ['adductors_r', 'hamstrings_r', 'calves_r'], stabilizer: ['glute_med_r', 'core', 'spinal_extensors*', 'hip_flexors_l', 'quads_l'] },
  notes: { quads_r: 'Main knee extensor of the front leg; the raised heel lets the knee travel further forward, shifting work to the quadriceps (Straub 2024).', glute_max_r: 'Front-leg hip extensor out of the bottom; the rear-foot-elevated split squat is a mostly front-leg exercise (Helme 2022).',
    glute_med_r: 'Holds the pelvis level and the knee over the toes on the narrow base.', hip_flexors_l: 'The rear hip flexors and quadriceps lengthen as the pelvis drops.' },
  breathing: ['Inhale on the way down, exhale on the way up.', 'About 1.8 s down, 0.3 s pause, 1.1 s up'],
  rx: ['2-3', '8-12 per leg', 'Controlled: 2 s down, 1 s up', '2 times a week', 'Hold dumbbells, then pause at the bottom'],
  phases: [['setup', 'Rear foot on the bench, front heel up', 0, 0.8, 'natural', 0.15, 'Rear laces on the bench, front heel on the block, hands on the hips, trunk tall.'],
    ['lower', 'Lower', 0.8, 2.6, 'inhale', 0.65, 'Drop the pelvis straight down until the front thigh is about parallel, front knee forward over the toes.'],
    ['bottom', 'Pause', 2.6, 2.9, 'natural', 0.7, 'Pause just above the bottom.'],
    ['rise', 'Rise', 2.9, 4.0, 'exhale', 0.75, 'Drive through the whole front foot back up.'],
    ['reset', 'Reset', 4.0, 5.0, 'natural', 0.15, 'Stand tall, front knee soft.']],
  mistakes: [['Front heel slipping off the block', 'Set the heel fully on it, ball of the foot on the floor.'], ['Front knee caving inward', 'Keep the knee over the 2nd-3rd toe.'],
    ['Pushing off the rear foot', 'The rear foot only balances; the front leg does the work.'], ['Trunk folding forward', 'Stay tall with the hands on the hips.']],
  kin: [['Bench height', 'Knee height or a little lower (common coaching)', []], ['Stance length', 'Front shin near vertical to slightly forward at the bottom (Helme 2022)', ['helme2022']],
    ['Front knee flexion', 'Thigh about parallel, near 90-100 degrees (common coaching)', []], ['Heel block', 'A low wedge or plate under the front heel (common coaching)', []],
    ['Trunk inclination', 'Upright; the raised heel favours the knee (Straub 2024)', ['straub2024']], ['Tempo', '2 s down, 1 s up (clinical opinion)', []]],
  sources: ['helme2022', 'straub2024', 'song2023'],
  safety: { modify: ['Knee pain: drop the heel block and shorten the range.', 'Balance concerns: hold a rack upright or a wall.'], regressions: ['Bodyweight Bulgarian split squat (flat front foot).', 'Split squat.'], progressions: ['Hold dumbbells.', 'Pause at the bottom.'] },
  camera: 'side', cameraOver: { side: { yaw: 0, pitch: 6, label: 'Side' } },
  guides: [{ id: 'kneeAngle', kind: 'jointAngle', joint: 'knee_r', normBand: [90, 110], label: 'Front thigh about parallel' }],
  planted: ['leg_r', 'bench_l'], still: ['ankle_r', 'ankle_l', 'toe_r', 'toe_l'], measure: 'kneeFlexion',
});
const BENCH_H = 45, TOE = 6, HEEL = 15;
const REAR_PITCH = 162, FRONT_BALL = 52, REAR_X = -42, Z = 9;
const st = L.POSES.standing({ stance: Z, toeOut: TOE }).pose;
const HR = HP.heelRaise(st, 'r', HEEL, 0.5, Z, -TOE); HR.target[0] = r1(HR.target[0] + FRONT_BALL - 0.5); // solved near the origin, shifted forward
const footQ = (pitch, yaw) => Q.mul(L.footRot(yaw), Q.axis([0, 0, 1], -pitch));
const contacts = [Object.assign(HP.legC('r', { rot: footQ(HEEL, -TOE) }), { handRot: HR.handRot }), HP.legC('l', { rot: footQ(REAR_PITCH, 0), id: 'bench_l', label: 'Left foot (on the bench)', pole: [1, -0.4, -0.1] })];
const MESH_DORSUM = 0.6;
const REAR = (() => { const p = clone(st); p.ik = { bench_l: { target: [REAR_X, 50, -Z], weight: 1 } }; const lp = HP.lowPoint(L.fk(p, contacts), 'foot_l'); return [REAR_X, r1(50 - (lp[1] - BENCH_H) - MESH_DORSUM), -Z]; })();
const FRONT = HR.target.slice();
const EDGE_X = REAR_X - 3;
const benchProp = { id: 'bench', kind: 'bench', center: [EDGE_X - 20, 0, 0], size: [40, BENCH_H, 30], backAngle: 0, backLength: 80, backSide: -1 };
const LF = makeFamily({ toe: TOE, half: Z });
function pose(root, pitch) {
  let p = clone(st);
  p.root.pos = root.slice(); p.root.rot = { pitch };
  p.ch.spine_l5 = { rot: 0, flex: -2, latFlex: 0 }; p.ch.spine_t12 = { rot: 0, flex: 0, latFlex: 0 }; p.ch.spine_t6 = { rot: 0, flex: 1, latFlex: 0 };
  const lean = -pitch - 1; p.ch.neck_c7 = { rot: 0, flex: r1(-lean * 0.4) }; p.ch.head_c1 = { rot: 0, flex: r1(-lean * 0.45) };
  p.ik = { leg_r: { target: FRONT.slice(), weight: 1 }, bench_l: { target: REAR.slice(), weight: 1 } };
  p = LF.handsOnHips(p);
  p = HP.fitLeg(p, 'r', contacts[0], FRONT, { rot: 0, handRot: HR.handRot });
  p = HP.fitLeg(p, 'l', contacts[1], REAR, { rot: 0 });
  for (const j in p.ch) for (const c in p.ch[j]) if (typeof p.ch[j][c] === 'number') p.ch[j][c] = r1(L.wrap(p.ch[j][c]));
  return p;
}
const W = (p) => L.fk(p, contacts);
const kneeR = (p) => HP.kneeOf(W(p), 'r');
function rootFor(x, knee, pitch) { let a = 30, b = 105; for (let i = 0; i < 40; i++) { const y = (a + b) / 2; if (kneeR(pose([x, y, 0], pitch)) > knee) a = y; else b = y; } return r1((a + b) / 2); }
const PITCH_TOP = -6, PITCH_BOT = -14, KNEE_BOT = +(process.env.KB ?? 105), SHIN = +(process.env.SHIN ?? 22);
const shinFwd = (p) => { const w = W(p); return Math.atan2(w.knee_r.p[0] - w.ankle_r.p[0], w.knee_r.p[1] - w.ankle_r.p[1]) / R.DEG; };
let xa = -20, xb = 45, XB = 0;
for (let i = 0; i < 30; i++) { XB = (xa + xb) / 2; if (shinFwd(pose([XB, rootFor(XB, KNEE_BOT, PITCH_BOT), 0], PITCH_BOT)) > SHIN) xb = XB; else xa = XB; }
XB = r1(XB);
const YB = rootFor(XB, KNEE_BOT, PITCH_BOT);
const XT = r1(XB - 3), KNEE_TOP = 16, YT = rootFor(XT, KNEE_TOP, PITCH_TOP);
const at = (f) => pose([r1(XT + (XB - XT) * f), r1(YT + (YB - YT) * f), 0], r1(PITCH_TOP + (PITCH_BOT - PITCH_TOP) * f));
const poses = { top: at(0), d25: at(0.25), d50: at(0.5), d75: at(0.75), bottom: at(1), settle: at(0.985), r50: at(0.5) };
const keyframes = [{ t: 0, pose: 'top' }, { t: 0.8, pose: 'top' }, { t: 1.25, pose: 'd25' }, { t: 1.7, pose: 'd50' }, { t: 2.15, pose: 'd75' }, { t: 2.6, pose: 'bottom' },
  { t: 2.75, pose: 'settle' }, { t: 2.9, pose: 'bottom' }, { t: 3.45, pose: 'r50' }, { t: 4.0, pose: 'top' }, { t: 5.0, pose: 'top' }];
H.clampLimits(poses);
// heel block under the front heel: top just under the heel pad, front edge where the sloping sole comes down to it
const W0 = W(poses.top), sole = S1.surface(W0, 'foot_r', 40), ankX = W0.ankle_r.p[0];
const lowAt = (x) => Math.min(...sole.filter((p) => Math.abs(p[0] - x) < 0.6).map((p) => p[1]), 1e9);
const top = lowAt(ankX - 3) - 0.2;
let xf = ankX; for (let x = ankX - 3; x < ankX + 20; x += 0.25) { if (lowAt(x) < top) { xf = x - 0.5; break; } }
const xbk = Math.min(...sole.map((p) => p[0])) - 6;
const block = { id: 'heelBlock', kind: 'box', center: [r1((xbk + xf) / 2), 0, Z], size: [r1(xf - xbk), r1(top), 16], color: '#5c6370' };
let blockPen = 1e9; for (const p of sole) if (p[0] > xbk && p[0] < xf && Math.abs(p[2] - Z) < 8) blockPen = Math.min(blockPen, p[1] - top);
const ex = H.assemble(m, { contacts, poses, keyframes, props: [benchProp, block] });
const ANKLE_REST = V.angle(V.scale(L.rig.byId.ankle_r.offset, -1), L.rig.byId.toe_r.offset);
const Wt = W(poses.top), Wb = W(poses.bottom);
H.kin(ex, {
  'Bench height': [`${BENCH_H} cm flat bench, rear ankle ${r1(REAR[0] - EDGE_X)} cm past its near edge`, 'Rear foot (laces) stays on the pad'],
  'Stance length': [`${r1(FRONT[0] - REAR_X)} cm between ankle centres`, `Front shin ${H.deg(shinFwd(poses.bottom))} forward of vertical at the bottom`],
  'Front knee flexion': [H.deg(HP.kneeOf(Wt, 'r')), `${H.deg(HP.kneeOf(Wb, 'r'))} at the bottom`],
  'Heel block': [`${block.size[1]} cm block under the front heel, foot ${HEEL}° heel-up`, `Unchanged; front ankle dorsiflexion ${H.deg(HP.dorsiOf(Wb, 'r'))} at the bottom`],
  'Trunk inclination': [H.deg(H.measureOf('trunkFlexion', Wt)), `${H.deg(H.measureOf('trunkFlexion', Wb))} forward`],
  Tempo: ['Hold 0.8 s', '1.8 s down, 0.3 s pause, 1.1 s up, 1.0 s reset'],
});
H.finish(ex, m, { pad: 5, extra: { XB, YB, blockPen: r1(blockPen), rearKneeY: r1(Wb.knee_l.p[1]), dorsi: r1(HP.dorsiOf(Wb, 'r')) }, fails: blockPen < -0.3 ? ['sole through the block'] : [] });
