// Dumbbell Kneeling Arnold Press:
// tall kneeling on both knees on a pad (thighs about vertical, hips over the knees, toes tucked; planted leg contacts,
// b5-misc.js tallKneel), glutes squeezed, trunk tall. Start with the dumbbells in front of the shoulders at chin height,
// palms facing you, elbows in front and close together. Press up while the elbows open out to the sides and the palms turn
// through facing each other to facing forward, finish with nearly straight arms, then reverse it on the way down.
// Bilateral, a dumbbell in each hand. Arnold arm path as in author-dumbbell-arnold-press.js on the tall-kneeling base.
const L = require('./lib');
const { V, r1, clone } = L;
const H = require('./families/hips');
const F = require('./families/b3-shoulders');
const M = require('./families/b5-misc');
const { derive, GV } = require('./families/b8-18');
const meta = derive('dumbbell-arnold-press', {
  id: 'dumbbell-kneeling-arnold-press', name: 'Dumbbell Kneeling Arnold Press', url: GV(14494, 'dumbbell-kneeling-arnold-press'),
  aliases: ['Tall-kneeling Arnold press', 'Kneeling dumbbell Arnold press', 'Kneeling rotational shoulder press'],
  ex: { equipment: ['Dumbbell', 'Mat or kneeling pad'] },
  cues: {
    setup: 'Kneel tall on a pad, knees hip width, hips over the knees, glutes squeezed and ribs down. Dumbbells in front of the shoulders at chin height, palms facing you, elbows in front and close together.',
    lower: 'Reverse it: lower and bring the elbows back in front, turning the palms toward you; hips stay over the knees.',
  },
  mistakes: [['Rotating first, then pressing (two separate moves)', 'Blend the turn and the press into one smooth arc.'], ['Arching the low back to finish', 'Squeeze the glutes and keep the ribs down; lighten the load.'], ['Sitting back toward the heels', 'Keep the hips stacked over the knees the whole set.'], ['Dumbbells hitting the face or each other at the start', 'Keep the forearms vertical and the dumbbells a hand width apart in front of the chin.']],
  kin: { Kneel: ['Kneeling base', 'Tall kneel: thighs vertical, hips over the knees, glutes on; kneeling removes the leg drive and asks more of the trunk (clinical opinion)', []] },
  mod: (m) => { const e = m.exercise; e.muscles.stabilizer.push('glute_max_r', 'glute_max_l', 'spinal_extensors_r', 'spinal_extensors_l'); for (const k of ['glute_max_r', 'glute_max_l', 'spinal_extensors_r', 'spinal_extensors_l']) { m.activation[k] = m.activation.core.map(([t, v]) => [t, v]); e.muscleNotes[k] = k.startsWith('glute') ? 'Hold the hips extended over the knees (clinical opinion).' : 'Keep the trunk tall without leaning back (clinical opinion).'; } },
});
const PAD = 3.5;
const base = M.tallKneel({ kneeY: 5.0, toePitch: 88, width: 10, thigh: 4 });
const D2R = Math.PI / 180, ss = (x) => { const k = Math.max(0, Math.min(1, x)); return k * k * (3 - 2 * k); };
function targets(f, Sh) {
  const plane = (85 - 55 * ss(f / 0.8)) * D2R, elev = (55 + (158 - 55) * f) * D2R;
  const dir = [Math.sin(elev) * Math.sin(plane), -Math.cos(elev), Math.sin(elev) * Math.cos(plane)];
  const e = V.add(Sh, V.scale(dir, L.UA)), wLow = V.add(e, [0, L.FA, 0]);
  const reach = L.reach(12), wTop = V.add(Sh, [3, Math.sqrt(reach * reach - 9 - 4), 2]);
  const k = ss((f - 0.45) / 0.55), wrist = V.add(V.scale(wLow, 1 - k), V.scale(wTop, k));
  const th = Math.PI * ss(f / 0.8);
  return { wrist, hint: dir, palm: [-Math.cos(th), 0, -Math.sin(th)] };
}
function poseAt(f, guess) {
  const p = clone(base.pose);
  p.ch.sc_r = { protract: r1(6 - 3 * f), elevate: r1(12 * f * f) };
  const Sh = L.fk(p, base.contacts).shoulder_r.p, tg = targets(f, Sh), elbow = F.elbowFor(Sh, tg.wrist, tg.hint);
  return F.solveArm(p, { wrist: tg.wrist, elbow, palm: tg.palm, wPalm: 4, wristFlex: -5, guess });
}
const keysF = { start: 0, a20: 0.2, a40: 0.4, a60: 0.6, a80: 0.8, top: 1 };
const poses = {}, err = {};
let g = { plane: 85, elev: 55, axial: 0, flex: 125, pron: 5 };
for (const [name, f] of Object.entries(keysF)) { const q = poseAt(f, g); err[name] = q.__err; g = F.armGuess(q); delete q.__err; poses[name] = F.mirrorArm(q); }
poses.topHold = clone(poses.top); poses.topHold.ch.elbow_r.flex = poses.topHold.ch.elbow_l.flex = r1(poses.top.ch.elbow_r.flex + 2);
const keyframes = [{ t: 0, pose: 'start' }, { t: 0.8, pose: 'start' }, { t: 1.15, pose: 'a20' }, { t: 1.5, pose: 'a40' }, { t: 1.85, pose: 'a60' }, { t: 2.2, pose: 'a80' }, { t: 2.6, pose: 'top' },
  { t: 3.0, pose: 'topHold' }, { t: 3.5, pose: 'a80' }, { t: 4.0, pose: 'a60' }, { t: 4.5, pose: 'a40' }, { t: 5.0, pose: 'a20' }, { t: 5.5, pose: 'start' }, { t: 6.5, pose: 'start' }];
const ex = H.module_(meta, base.contacts, poses, keyframes);
const Wk = L.fk(base.pose, base.contacts);
ex.props = [{ id: 'mat', kind: 'mat', center: [r1(Wk.knee_r.p[0] - 4), 0, 0], size: [34, PAD, 48] }, ...clone(F.DUMBBELLS)];
const rep = F.scan(ex);
F.gate('dumbbell-kneeling-arnold-press', rep);
const Ws = L.fk(poses.start, base.contacts), Wt = L.fk(poses.top, base.contacts);
const elbowAng = (W) => 180 - V.angle(V.sub(W.shoulder_r.p, W.elbow_r.p), V.sub(W.wrist_r.p, W.elbow_r.p));
const humElev = (W) => V.angle(V.sub(W.elbow_r.p, W.shoulder_r.p), V.sub(W.pelvis.p, W.neck_c7.p));
const planeDeg = (W) => { const u = V.sub(W.elbow_r.p, W.shoulder_r.p); return Math.atan2(u[0], u[2]) * 180 / Math.PI; };
const tf = V.angle(V.sub(Ws.neck_c7.p, Ws.pelvis.p), [0, 1, 0]);
ex.checks.measure = { name: 'trunkFlexion', min: Math.max(0, Math.floor(tf - 4)), max: Math.ceil(tf + 4) };
const set = H.setKin(ex);
set('Forearm rotation', 'setup', `palms toward the face (wrist pron ${poses.start.ch.wrist_r.pron}°, shoulder axial ${poses.start.ch.shoulder_r.axial}°)`);
set('Forearm rotation', 'peak', `palms forward (pron ${poses.top.ch.wrist_r.pron}°, axial ${poses.top.ch.shoulder_r.axial}°)`);
set('Shoulder elevation', 'setup', `≈${Math.round(humElev(Ws))}° (upper arm vs trunk)`); set('Shoulder elevation', 'peak', `≈${Math.round(humElev(Wt))}°`);
set('Plane of elevation', 'setup', `elbows ≈${Math.round(planeDeg(Ws))}° in front of the frontal plane`); set('Plane of elevation', 'peak', `≈${Math.round(planeDeg(Wt))}°`);
set('Elbow flexion', 'setup', `≈${Math.round(elbowAng(Ws))}°`); set('Elbow flexion', 'peak', `≈${Math.round(elbowAng(Wt))}°`);
set('Kneeling base', 'setup', `Both knees on a ${PAD} cm pad, thighs ≈${Math.round(V.angle(V.sub(Ws.hip_r.p, Ws.knee_r.p), [0, 1, 0]))}° from vertical, trunk ≈${Math.round(tf)}° from vertical`); set('Kneeling base', 'peak', 'Unchanged (hips over the knees)');
set('Tempo', 'setup', 'Pause 0.8 s at the chin, 1.0 s at the bottom of each rep'); set('Tempo', 'peak', '1.8 s up with the turn, 0.4 s at the top, 2.5 s down');
console.log(`Dumbbell Kneeling Arnold Press: wrote ${L.write(ex)}\n  ${JSON.stringify({ err, tf: +tf.toFixed(1), ...rep })}`);
