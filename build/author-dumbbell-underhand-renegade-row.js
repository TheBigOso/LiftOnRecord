// Dumbbell Underhand Renegade Row: high plank with each hand gripping a hex
// dumbbell resting on the floor under the shoulder, feet wider than the hips. Row the right dumbbell to the lower ribs while
// turning the forearm palm-forward (underhand) on the way up, so the handle finishes turned across with the palm toward
// the head; lower and turn back to neutral, re-brace, then the left. The plank is held still; each hand is planted while
// its dumbbell is on the floor. Alternating (bilateral loop). Built on author-dumbbell-renegade-row.js (same plank, contacts
// and row path, b3-back rowArm); the forearm turn is added on the rowing keys.
const L = require('./lib');
const { V, r1, clone } = L;
const { makePush } = require('./families/push');
const B = require('./families/b3-back');
const HG = require('./families/b4-hinges');
const DBH = require('./families/dumbbell');
const H = require('./families/b7-15');
const ENV = {};

const m = H.meta({
  id: 'dumbbell-underhand-renegade-row', name: 'Dumbbell Underhand Renegade Row', url: '',
  aliases: ['Supinated renegade row', 'Reverse-grip plank row', 'Underhand plank dumbbell row'],
  bodyPart: 'Waist (core, anti-rotation)', secondary: ['Back (lats, mid back)', 'Upper arms (biceps)', 'Shoulders'], equipment: ['Dumbbell (two, hex)'], difficulty: 'Advanced',
  mechanics: 'Compound (row in a plank)', plane: 'Sagittal', laterality: 'Alternating', side: 'bilateral',
  muscles: { target: ['core', 'obliques*', 'lats*', 'rhomboids_midtrap*'], synergist: ['biceps*', 'post_deltoid*', 'forearm_extensors*'], stabilizer: ['pec*', 'ant_deltoid*', 'triceps*', 'serratus*', 'quads*', 'glute_max*'] },
  notes: { core: 'Resists the trunk turning while one hand leaves the floor (Fenwick 2009 on rowing exercises; clinical opinion).', obliques: 'Anti-rotation work against the one-arm row (clinical opinion).',
    lats: 'Pull the elbow back to the ribs (Lehman 2004).', biceps: 'The underhand finish adds biceps work to the row (clinical opinion).', triceps: 'Hold the support arm straight on its dumbbell (clinical opinion).' },
  breathing: ['Breathe out as you row, in as you lower; keep the brace between reps.', 'About 1 s up, 1 s down per side'],
  rx: ['3', '6-10 each side', '1-1-1-0', '2 times a week', 'Heavier dumbbells or a narrower stance. Hex dumbbells only, so they cannot roll.'],
  phases: [['setup', 'Plank on the dumbbells', 0, 0.8, 'natural', 0.3, 'High plank, hands on the dumbbell handles under the shoulders, feet wide, body in one line.'],
    ['rowR', 'Row right, turning palm-forward', 0.8, 1.8, 'exhale', 0.85, 'Press the left hand down, row the right dumbbell to the ribs and turn the palm toward your head.'],
    ['topR', 'Squeeze', 1.8, 2.1, 'hold', 0.95, 'Elbow back, hips square to the floor.'],
    ['lowerR', 'Lower right', 2.1, 3.1, 'inhale', 0.6, 'Turn back to neutral and set the dumbbell down under the shoulder.'],
    ['switch', 'Re-brace', 3.1, 3.6, 'natural', 0.35, 'Both hands down, re-brace.'],
    ['rowL', 'Row left, turning palm-forward', 3.6, 4.6, 'exhale', 0.85, 'Press the right hand down, row the left dumbbell and turn the palm forward.'],
    ['topL', 'Squeeze', 4.6, 4.9, 'hold', 0.95, 'Elbow back, hips square.'],
    ['lowerL', 'Lower left', 4.9, 5.9, 'inhale', 0.6, 'Turn back and set the dumbbell down.'],
    ['reset', 'Reset', 5.9, 7.0, 'natural', 0.3, 'Plank, re-brace.']],
  mistakes: [['Hips twisting toward the rowing side', 'Widen the feet and brace; the hips stay square to the floor.'], ['Hips sagging or piking', 'Keep shoulders, hips and ankles in one line.'],
    ['Flaring the elbow wide', 'Row with the elbow close to the ribs.'], ['Turning the dumbbell before it leaves the floor', 'Lift first, then turn the palm as you row.']],
  kin: [['Body line', 'Shoulders, hips and ankles in one line (common coaching)', []], ['Elbow flexion (rowing arm)', 'Elbow to the lower ribs, about 90-110 degrees (clinical opinion; Fenwick 2009)', ['fenwick2009']],
    ['Forearm turn', 'Neutral on the floor to palm-forward at the top (common coaching)', []], ['Foot width', 'Wider than the hips to resist rotation (common coaching)', []], ['Tempo', 'About 1 s up and 1 s down per side (clinical opinion)', []]],
  sources: ['fenwick2009', 'lehman2004'],
  safety: { cautions: ['Use hex dumbbells that cannot roll; wrist pain: skip.'], regressions: ['Plank row from the knees.', 'Dumbbell renegade row (neutral grip).'], progressions: ['Heavier dumbbells.', 'Narrower foot stance.'] },
  camera: 'threeQuarter', cameraOver: { threeQuarter: { yaw: 40, pitch: 22, label: '3/4' }, side: { yaw: 0, pitch: 8, label: 'Side' } },
  guides: [{ id: 'elbowPath', kind: 'path', joint: 'elbow_r', from: 0.8, to: 1.8, label: 'Elbow back to the ribs' }],
  planted: ['leg_r', 'leg_l', 'hold_r', 'hold_l'], still: ['ankle_r', 'ankle_l', 'pelvis'], measure: 'trunkFlexion',
});

const DIAM = +(ENV.DIAM ?? 20),   // hex head across (cm)
      SIZE = [30, DIAM, DIAM], DSZ = { length: SIZE[0], diameter: SIZE[1] };
const HANDLE_Y = DIAM / 2;                             // handle centre with the dumbbell resting on the floor
// The rig hand shape is an open hand (fingertips 18 cm from the wrist): roll the hand 25 deg about the handle (wrist in
// extension, knuckles toward the floor) so the straight fingers stay above the floor beside the handle.
const ROLL = +(ENV.ROLL ?? -25) * L.R.DEG;
const palm = [0, Math.sin(ROLL), -Math.cos(ROLL)], thumb = [1, 0, 0];   // right hand: palm toward the midline, thumb toward the head
const WOFF = V.sub(B.wristFromHandle([0, HANDLE_Y, 0], palm, thumb), [0, 0, 0]);   // wrist relative to the handle centre
const HZ = +(ENV.HZ ?? 17);                    // handle centre out from the midline
const P = makePush({ handY: r1(WOFF[1] - 2.6), handZ: r1(HZ + WOFF[2]), ankleZ: +(ENV.AZ ?? 19), flarePole: [-1, 0.2, 0.5] });
// plank with straight arms, shoulders over the hands (hand x iterated until the shoulders sit above the wrists)
let handX = r1(L.fk(P.base).wrist_r.p[0]), plank;
for (let i = 0; i < 6; i++) { plank = P.key(handX, { armD: L.reach(6), u: 0 }).pose; const e = L.fk(plank, P.contacts).shoulder_r.p[0] - handX - +(ENV.SHX ?? 2); if (Math.abs(e) < 0.2) break; handX = r1(handX + e); }
const legs = P.contacts.filter((c) => c.id.startsWith('leg_'));
const qR = HG.handQ(palm, thumb);
const holds = ['r', 'l'].map((s) => Object.assign(L.handContact(s), { id: `hold_${s}`, label: `${s === 'r' ? 'Right' : 'Left'} hand on its dumbbell`, pole: [-1, 0.2, s === 'r' ? 0.5 : -0.5], handRot: HG.qArr(s === 'r' ? qR : HG.mirrorQ(qR)) }));
const contacts = legs.concat(holds);
let base = clone(plank);
base.ik = { leg_r: plank.ik.leg_r, leg_l: plank.ik.leg_l, hold_r: { target: plank.ik.arm_r.target, weight: 1 }, hold_l: { target: plank.ik.arm_l.target, weight: 1 } };
base = HG.fitArm(base, 'r', contacts, 'hold_r'); const fitR = base.__fit; base = HG.fitArm(base, 'l', contacts, 'hold_l'); delete base.__fit;
const ROW = { top: { du: +(ENV.DU ?? -26), dz: +(ENV.DZ ?? 6), wx: 4, wz: 1, tilt: 8 }, sc: [{ protract: 6, elevate: 0 }, { protract: -16, elevate: -1 }], hang: [0, 0], bend: 4 };
const state = { guess: [base.ch.shoulder_r.plane, base.ch.shoulder_r.elev, base.ch.shoulder_r.axial, base.ch.elbow_r.flex, base.ch.wrist_r.pron] };
const TURN = 70, ez = (f) => f * f * (3 - 2 * f); // forearm turned TURN degrees palm-forward at the top (neutral on the floor)
const row = (f) => { const q = B.wrapPose(B.rowArm(base, f, ROW, state)); q.ch.wrist_r.pron = r1(q.ch.wrist_r.pron - TURN * ez(Math.max(0, (f - 0.15) / 0.85))); return q; };
const FS = [0, 0.15, 0.3, 0.45, 0.6, 0.75, 0.88, 1], N = FS.length - 1;
const poses = HG.alternate(base, contacts, row, FS);
const T = HG.phaseT(m), D = m.timeline.duration;
const keyframes = [{ t: 0, pose: 'R0' }, { t: T.setup[1], pose: 'R0' },
  ...HG.easedKeys('R', FS, T.rowR[0], T.rowR[1]), { t: T.topR[1], pose: `R${N}` }, ...HG.easedKeys('R', FS, T.lowerR[0], T.lowerR[1], true),
  { t: T.switch[1], pose: 'L0' }, ...HG.easedKeys('L', FS, T.rowL[0], T.rowL[1]), { t: T.topL[1], pose: `L${N}` }, ...HG.easedKeys('L', FS, T.lowerL[0], T.lowerL[1], true), { t: D, pose: 'R0' }];
const props = [B.heldProp('r', 'handle', SIZE), B.heldProp('l', 'handle', SIZE)];
const ex = HG.makeEx(m, { poses, keyframes, props, contacts });
const held = ['r', 'l'].map((side) => ({ side, grip: 'handle', size: DSZ }));
const rep = B.sweep(ex, { held, fixed: ['ankle_r', 'ankle_l', 'pelvis'] });
const W0 = L.fk(poses.R0, contacts), W1 = L.fk(poses[`R${N}`], contacts), st = P.stats(plank);
const line = r1(180 - V.angle(V.sub(W0.neck_c7.p, W0.pelvis.p), V.sub(W0.ankle_l.p, W0.pelvis.p)));
H.kin(ex, {
  'Body line': [`Trunk ${r1(st.bodyAng)}° above the floor, ${line}° off a straight shoulder-hip-ankle line`, 'Unchanged (plank held still)'],
  'Elbow flexion': [`≈${Math.round(B.elbowOf(W0, 'r'))}°, dumbbell on the floor`, `≈${Math.round(B.elbowOf(W1, 'r'))}° at the lower ribs`],
  'Forearm turn': [`Neutral (wrist pron ${poses.R0.ch.wrist_r.pron}°)`, `Turned ${TURN}° palm-forward at the top (pron ${poses[`R${N}`].ch.wrist_r.pron}°)`],
  'Foot width': [`Ankles ${2 * P.AR[2]} cm apart; dumbbell handles ${2 * HZ} cm apart`, 'Unchanged'],
  Tempo: ['Plank 0.8 s', 'Per side 1 s up, 0.3 s squeeze, 1 s down, 0.5 s re-brace'],
});
const ex2 = H.assemble(m, { contacts, poses, keyframes, props });
for (const k of ['exercise']) ex2[k] = ex[k];
H.finish(ex2, m, { pad: 3, extra: rep, fails: rep.dbFloor < -0.5 || rep.dbBody < -0.5 ? ['dumbbell through the floor or the body'] : [] });
