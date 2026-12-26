// Cable Leaning Lateral Raise: standing side-on to a cable
// tower with the low pulley on the left, feet close together near its base (planted leg contacts). The left hand grips
// the tower upright at about chest height and the body leans away to the right (the pelvis shifts right with a small
// whole-body tilt plus side bend; the arm holds the lean). The right hand holds a D-handle in front of the hips, so the
// cable crosses in front of the body; the arm rises out to the side to about shoulder height relative to the leaning
// trunk with a soft elbow, then lowers back across. The lean lengthens the range at the bottom of the raise. Authored
// right (the player mirrors it). The left arm is solved on the mirrored pose (b4-squats2 mirrorPose, eq-cable armR).
// Family build/families/b8-08.js on b7-06.js.
const L = require('./lib');
const { V, r1, clone } = L;
const H = require('./families/hips');
const F = require('./families/b3-shoulders');
const S = require('./families/b4-shoulders2');
const C = require('./families/eq-cable');
const MP = require('./families/b4-squats2').mirrorPose;
const EQ = require('./families/equip');
const K = require('./families/b7-06');
const P = require('./families/b8-08');

const ID = 'cable-leaning-lateral-raise';
const meta = P.meta({
  id: ID, aliases: ['Lean-away cable lateral raise', 'One-arm leaning cable side raise', 'Cable lean-away raise'],
  bodyPart: 'Shoulders', secondary: ['Upper trapezius', 'Supraspinatus', 'Core (obliques)'], equipment: ['Cable machine (low pulley)', 'D-handle'],
  mechanics: 'Isolation (shoulder)', plane: 'Frontal', uni: true, difficulty: 'Intermediate',
  muscles: { target: ['lat_deltoid_r'], synergist: ['ant_deltoid_r', 'upper_traps_r', 'serratus_r', 'infraspinatus_r'], stabilizer: ['obliques*', 'core', 'forearm_flexors*', 'glute_med*'] },
  notes: { lat_deltoid: 'Main mover: abducts the arm; leaning away keeps the cable loading the lateral deltoid from the very bottom of the raise (clinical opinion; Coratella 2020 compared lateral raise variations).', ant_deltoid: 'Assists, more so if the arm drifts forward.', upper_traps: 'Rotate the shoulder blade upward near the top.', serratus: 'Rotates the shoulder blade upward.', infraspinatus: 'Rotator cuff: holds the head of the upper arm centred.', obliques: 'Hold the lean against the cable and the hanging body weight.', core: 'Keeps the trunk straight in the lean.', forearm_flexors: 'Grip the handle (right) and the tower (left).', glute_med: 'Keeps the hips level.' },
  breathing: ['Breathe out as you raise, breathe in as you lower.', 'About 1.8 s up, short pause, about 2 s down'],
  rx: ['2-3 per arm', '10-15', '1.8-0.4-2-0.6 (up-pause-down-pause, seconds)', '1-2 times a week', 'Add reps, then load; light loads'],
  phases: [
    ['setup', 'Lean away, handle at the hips', 0.6, 'Stand side-on to a low pulley on your left, feet close to the tower. Hold the upright with the left hand at chest height and lean away; the right hand holds the handle in front of the hips.'],
    ['raise', 'Raise out to the side', 1.8, 'Breathe out and raise the right arm out to the side to about shoulder height, elbow soft, leading with the elbow.'],
    ['top', 'Shoulder height', 0.4, 'Brief pause with the shoulder down, away from the ear.'],
    ['lower', 'Lower across', 2.0, 'Lower slowly back across the body to in front of the hips.'],
    ['reset', 'Pause', 0.6, 'Short pause with the cable taut, then raise again; switch arms after the set.'],
  ],
  mistakes: [['Pulling the body upright as the arm rises', 'Hold the lean still with the left arm and the trunk.'], ['Shrugging the handle up', 'Lead with the elbow; keep the shoulder down.'], ['Bending the elbow more as the arm rises', 'Keep the same soft elbow.']],
  kin: [['Shoulder abduction', 'From across the body to about 80-90 degrees relative to the trunk (clinical opinion); raise variations change deltoid loading (Coratella 2020)', ['coratella2020']], ['Lean', 'Body leans about 10-15 degrees away from the tower, held (clinical opinion)'], ['Elbow flexion', 'Soft, about 10-20 degrees, fixed (clinical opinion)'], ['Cable', 'Low pulley on the opposite side; the cable crosses in front of the hips (clinical opinion)'], ['Tempo', 'About 1.8 s up and 2 s down (clinical opinion)']],
  sources: ['coratella2020', 'campos2020'],
  safety: { cautions: ['Grip the tower firmly; letting go mid-set drops you sideways.', 'Shoulder pinching: stop below shoulder height.'], modify: ['Smaller lean if the grip or the shoulder of the holding arm tires.'], regressions: ['Lighter stack.', 'Upright cable lateral raise.'], progressions: ['Slower 3 s lowering.', 'Pause 1-2 s at the top.'] },
  measure: ['kneeFlexion', 15, 40], camera: 'front', cameraOver: { front: { yaw: 75, pitch: 10, label: 'Front' } },
});

const st = F.standing({ stance: 8, knee: 4 });
let base = clone(st.pose);
base.root.rot = { pitch: 0, roll: 8 }; base.root.pos = [0, r1(base.root.pos[1] - 2.2), 9];
for (const j of ['spine_l5', 'spine_t12', 'spine_t6']) base.ch[j] = { rot: 0, flex: 0, latFlex: 5 };
base.ch.neck_c7 = { rot: 0, flex: 0, latFlex: -4 };
for (const s of ['r', 'l']) base = H.fitLeg(base, s, st.contacts.find((c) => c.id === `leg_${s}`), base.ik[`leg_${s}`].target);
for (const j of ['hip_r', 'hip_l', 'knee_r', 'knee_l', 'ankle_r', 'ankle_l']) for (const c in base.ch[j]) base.ch[j][c] = r1(L.wrap(base.ch[j][c]));
const ANCHOR = [10, 15, -48], TOWER = { x: 10, z: -58 };
// left hand on the right-facing side of the upright at chest height: solve it as a right arm on the mirrored pose
const HOLD = [TOWER.x, 112, TOWER.z + 9];
{
  const m = MP(base);
  const q = C.armR(m, st.contacts, { grip: [HOLD[0], HOLD[1], -HOLD[2]], palm: [0, 0, 1], wPalm: 2, axis: [0, 1, 0], guess: { plane: 10, elev: 60, axial: 0, pron: 90, flex: 10 }, wDev: 0.05 });
  const back = MP(q);
  for (const j of ['shoulder_l', 'elbow_l', 'wrist_l', 'sc_l']) base.ch[j] = clone(back.ch[j]);
  const W = L.fk(base, st.contacts);
  var holdErr = V.len(V.sub(EQ.gripPoint(W, 'l').p, HOLD));
}
const P0 = 115, E0 = 22, P1 = 30, E1 = 86, AXIAL = -20;
const key = (name, f) => { const elev = E0 + (E1 - E0) * f, plane = P0 + (P1 - P0) * Math.sqrt(f); return { name, plane, elev, axial: AXIAL, flex: 14 + 4 * f, pron: 90, palm: S.palmDown(elev, plane), sc: { protract: r1(2 + 2 * f), elevate: r1(6 * f * f) } }; };
const FS = [0, 0.1, 0.25, 0.4, 0.55, 0.7, 0.85, 1];
const { poses: raw, err } = F.armKeys(base, FS.map((f, i) => key(`k${i}`, f)), st.contacts);
const keys = FS.map((f, i) => { const q = clone(raw[`k${i}`]); for (const j of ['shoulder_l', 'elbow_l', 'wrist_l', 'sc_l']) q.ch[j] = clone(base.ch[j]); return K.strip(q); });
const tower = EQ.cableTower(ANCHOR, { x: TOWER.x, z: TOWER.z });
const ex = K.assemble(meta, st.contacts, keys, [tower, K.handle(ANCHOR, 'r', 'handle')]);
const rep = K.check(ID, ex, { minLine: 1, items: [K.handleClear('r')] });
const Wb = L.fk(keys[0], st.contacts), Wt = L.fk(keys[keys.length - 1], st.contacts);
const leanDeg = (W) => { const t = V.sub(W.neck_c7.p, V.scale(V.add(W.ankle_r.p, W.ankle_l.p), 0.5)); return Math.atan2(t[2], t[1]) / L.R.DEG; };
K.fill(ex, {
  'Shoulder abduction': [`${P.deg(S.humElev(Wb))} (handle in front of the hips)`, `${P.deg(S.humElev(Wt))} relative to the trunk`], Lean: [`${P.deg(leanDeg(Wb))} away from the tower (feet to neck)`, 'Unchanged (left hand on the upright)'],
  'Elbow flexion': [P.deg(S.elbowAng(Wb)), P.deg(S.elbowAng(Wt))], Cable: [`Low pulley ${-ANCHOR[2]} cm to the left, ${ANCHOR[1]} cm high`, `Clear of the body by at least ${rep.lines.handle.d} cm`], Tempo: K.tempoText(meta),
});
console.log(K.summary('Cable Leaning Lateral Raise', ex, rep), '\n  holdErr', holdErr.toFixed(2), 'lean', leanDeg(Wb).toFixed(1), JSON.stringify(err).slice(0, 300));
