// Wall Press and Twist (Male):
// a wall push-up with a rotation. Stand facing a wall, hands on it at shoulder height, feet back,
// body leaning in one line. Do a wall push-up; at the top take the right hand off the wall and turn the chest to the right,
// opening the right arm out and up to the side (a T at the wall) while the left hand stays planted; turn back, replace
// the hand, push-up again and open to the left. Feet planted. Built from author-push-up-wall.js (b8-24 wallKit); the
// opening arm is released (contact weight 0, FK channels) and the turn is thoracic rotation on a still pelvis.
const K = require('./families/b8-24');
const { L, V, r1, clone, both } = K;
const ID = 'wall-press-and-twist-male';
const meta = K.meta({
  id: ID, name: 'Wall Press and Twist (Male)', url: '', refTitle: 'Wall Press and Twist (Male)',
  aliases: ['Wall push-up with rotation', 'Wall T push-up', 'Wall press and open'], bodyPart: 'Waist (obliques)', secondary: ['Chest (pectorals)', 'Upper arms (triceps)', 'Shoulders'], equipment: ['Body weight', 'Wall'],
  mechanics: 'Compound (incline push-up with trunk rotation)', plane: 'Transverse', side: 'bilateral', laterality: 'Bilateral, alternating', cam: 'threeQuarter', camPresets: { threeQuarter: { yaw: -40, pitch: 12, label: '3/4' } },
  muscles: { target: ['core', ...both('obliques')], synergist: both('pec', 'triceps', 'ant_deltoid'), stabilizer: both('serratus', 'post_deltoid', 'rhomboids_midtrap', 'glute_med') },
  act: { core: [0.1, 0.35], obliques: [0.08, 0.45], pec: [0.08, 0.4], triceps: [0.08, 0.35], ant_deltoid: [0.06, 0.3], serratus: [0.08, 0.3], post_deltoid: [0.05, 0.3], rhomboids_midtrap: [0.05, 0.3], glute_med: [0.06, 0.15] },
  notes: { core: 'Keeps the body in one line through the press and the turn.', obliques: 'Turn the trunk toward the opening arm and control the turn back (clinical opinion).', pec: 'Lowers and presses the body (Calatayud 2015 for push-ups).', triceps: 'Straighten the elbows.', ant_deltoid: 'Helps the press.', serratus: 'Holds the planted shoulder blade on the ribs while one hand bears the load (Ludewig 2004).', post_deltoid: 'Opens the free arm out to the side.', rhomboids_midtrap: 'Draw the opening shoulder blade back.', glute_med: 'Keeps the pelvis square on the planted feet.' },
  breathing: { pattern: 'Breathe in as you lean in, out as you press; breathe out again as you turn open.', cadence: 'About 1.2 s in, 0.9 s out, 0.9 s turn' },
  rx: { reps: '6-10 each side', tempo: '2-0-1-1 plus a slow turn', progression: 'Feet farther from the wall, then push-up to side plank on a bench' },
  phases: [
    { id: 'setup', label: 'Lean on the wall', end: 0.6, cue: 'Hands on the wall at shoulder height, feet back, body in one line.', w: 0.15 },
    { id: 'down1', label: 'Lean in', end: 1.8, breath: 'inhale', cue: 'Lean in as one piece until the face is close to the wall.', w: { c: 0.6, r: 0.4, l: 0.4 } },
    { id: 'up1', label: 'Press', end: 2.7, breath: 'exhale', cue: 'Press back to straight arms.', w: 0.3 },
    { id: 'turnR', label: 'Turn and open right', end: 3.6, breath: 'exhale', cue: 'Take the right hand off and turn the chest right, opening the arm out and up to the side.', w: { c: 0.8, r: 0.6, l: 1 } },
    { id: 'holdR', label: 'Hold', end: 3.9, breath: 'hold', cue: 'Hips square; left arm straight on the wall.', w: { c: 0.85, r: 0.6, l: 1 } },
    { id: 'backR', label: 'Turn back', end: 4.7, breath: 'inhale', cue: 'Turn back and place the right hand on the wall.', w: 0.3 },
    { id: 'down2', label: 'Lean in', end: 5.9, breath: 'inhale', cue: 'Wall push-up again.', w: { c: 0.6, r: 0.4, l: 0.4 } },
    { id: 'up2', label: 'Press', end: 6.8, breath: 'exhale', cue: 'Press back.', w: 0.3 },
    { id: 'turnL', label: 'Turn and open left', end: 7.7, breath: 'exhale', cue: 'Take the left hand off and turn open to the left.', w: { c: 0.8, l: 0.6, r: 1 } },
    { id: 'holdL', label: 'Hold', end: 8.0, breath: 'hold', cue: 'Hold the T briefly.', w: { c: 0.85, l: 0.6, r: 1 } },
    { id: 'backL', label: 'Turn back', end: 8.8, breath: 'inhale', cue: 'Turn back to both hands; repeat.', w: 0.15 },
  ],
  mistakes: [['Hips turning with the chest', 'Keep the hips square to the wall; turn from the upper back.'], ['Sagging at the low back in the push-up', 'Brace; one line from head to heels.'], ['Planted elbow buckling in the turn', 'Keep the supporting arm straight.'], ['Rushing the turn', 'Turn slowly and pause in the T.']],
  kin: [['Elbow flexion', 'About 90 degrees at the bottom of the push-up (clinical opinion)'], ['Trunk rotation', 'Upper trunk turns toward the opening arm, hips stay square (clinical opinion)'], ['Opening arm', 'Out and up to the side, roughly in line with the planted arm (clinical opinion)'], ['Tempo', 'Controlled press, slow turn (clinical opinion)']],
  sources: ['calatayud2015', 'ludewig2004', 'oliva2020'],
  safety: { cautions: ['Use a solid wall and a non-slip floor.', 'Shoulder pain when one hand bears the load: turn less, or move the feet closer.'], modify: ['Feet closer to the wall.', 'Smaller turn.'], regressions: ['Wall push-up.', 'Standing thoracic rotation.'], progressions: ['Feet farther back.', 'Push-up to side plank on a bench.'] },
  checks: { plantedContacts: ['arm_r', 'arm_l', 'leg_r', 'leg_l'] },
});
const NOSE_GAP = 6;
const W8 = K.wallKit({ lean: 16, footZ: 11, topElbow: 12, handDrop: 4, handOut: 5 });
const { contacts, HAND } = W8;
const nTop = W8.noseX(L.fk(W8.top, contacts)), nBot = W8.WALL_X - NOSE_GAP;
const atNose = (u) => { const q = W8.withArms(W8.body(u, (W) => [(W8.noseX(W) - (nTop + (nBot - nTop) * u)) * 2])); q.ik = W8.ikAll(); return q; };
const top = W8.top;
// spine rotation sign that turns the right shoulder back (away from the wall)
const rotSign = (() => { const p = clone(top); p.ch.spine_t12 = Object.assign({}, p.ch.spine_t12, { rot: 10 }); return L.fk(p).shoulder_r.p[0] < L.fk(top).shoulder_r.p[0] ? 1 : -1; })();
function twist(f) {
  let q = clone(top);
  const T = { spine_l5: 4, spine_t12: 20, spine_t6: 20 };
  for (const j in T) q.ch[j] = Object.assign({ rot: 0, flex: 0, latFlex: 0 }, q.ch[j], { rot: r1(rotSign * T[j] * f) });
  q.ch.neck_c7 = Object.assign({}, q.ch.neck_c7, { rot: r1(rotSign * 14 * f) });
  q.ch.sc_r = { protract: r1(8 - 18 * f), elevate: 0 };
  // planted left arm refitted to the turned trunk
  q.ik = W8.ikAll();
  q = K.H.fitArm(q, 'l', contacts.find((c) => c.id === 'arm_l'), HAND.l, W8.GUESS('l')); delete q.__cost;
  if (f <= 0.001) return W8.withArms(q, ['r']);
  // right arm: from the wall hand to out and up to the side, palm forward
  const W = L.fk(q, contacts), S = W.shoulder_r.p, w0 = HAND.r;
  const d0 = V.norm(V.sub(w0, S)), d1 = V.norm([-0.25, 0.55, 0.8]);
  const g = Math.min(1, f), dir = V.norm(V.add(V.scale(d0, 1 - g), V.scale(d1, g)));
  const len = V.len(V.sub(w0, S)) * (1 - g) + L.reach(8) * g;
  const tgt = V.add(V.add(S, V.scale(dir, len)), [-6 * Math.sin(Math.PI * Math.min(1, g * 1.4)), 0, 0]);
  q = K.F38.armTo(q, 'r', tgt, { elbow: 10, palm: g > 0.5 ? [1, 0.2, 0] : null, palmW: 0.5, guess: [{ plane: 40, elev: 60 + 40 * g, axial: 0, elbow: 20 }, { plane: 80, elev: 70, axial: 0, elbow: 25 }] });
  delete q.__cost; q.ik = W8.ikAll(); q.ik.arm_r.weight = 0;
  return q;
}
const poses = { top, d1: atNose(K.ease(1 / 3)), d2: atNose(K.ease(2 / 3)), bottom: atNose(1), u1: atNose(0.5), t15: twist(0.15), t5: twist(0.55), t1: twist(1), th: twist(1.04) };
for (const n of ['d1', 'd2', 'bottom', 'u1']) poses[n].ik = W8.ikAll();
for (const n of ['t15', 't5', 't1', 'th']) poses[n + 'L'] = K.F39.mirrorPose(poses[n]);
// the planted twist keys also need a fitted (weight 1) right arm at f = 0.15 start: peel from the planted top
const ph = K.phaseT(meta), at = (id, f) => +(ph[id][0] + (ph[id][1] - ph[id][0]) * f).toFixed(3);
const list = [['top', 0], ['top', ph.setup[1]]];
for (const [dn, up, tu, ho, bk, sfx] of [['down1', 'up1', 'turnR', 'holdR', 'backR', ''], ['down2', 'up2', 'turnL', 'holdL', 'backL', 'L']]) {
  list.push(['d1', at(dn, 0.33)], ['d2', at(dn, 0.67)], ['bottom', ph[dn][1]], ['u1', at(up, 0.5)], ['top', ph[up][1]]);
  list.push(['t15' + sfx, at(tu, 0.15)], ['t5' + sfx, at(tu, 0.55)], ['t1' + sfx, ph[tu][1]], ['th' + sfx, ph[ho][1]], ['t5' + sfx, at(bk, 0.45)], ['t15' + sfx, at(bk, 0.85)], ['top', ph[bk][1]]);
}
const keyframes = K.F39.seq(list);
const ex = K.H.module_(meta, contacts, poses, keyframes);
ex.props = [W8.wallProp()];
const Wt = L.fk(top, contacts), Wb = L.fk(poses.bottom, contacts), Wo = L.fk(poses.t1, contacts);
const shTurn = (W) => Math.atan2(W.shoulder_r.p[0] - W.shoulder_l.p[0], W.shoulder_r.p[2] - W.shoulder_l.p[2]) * 180 / Math.PI;
const hipTurn = (W) => Math.atan2(W.hip_r.p[0] - W.hip_l.p[0], W.hip_r.p[2] - W.hip_l.p[2]) * 180 / Math.PI;
const set = K.F39.setKin(ex);
set('Elbow flexion', `${K.deg(K.elbowOf(Wt))} (arms straight)`, `${K.deg(K.elbowOf(Wb))} with the nose ${NOSE_GAP} cm from the wall`);
set('Trunk rotation', 'Square to the wall', `Shoulder line turned ${K.deg(Math.abs(shTurn(Wo)))}, hips ${K.deg(Math.abs(hipTurn(Wo)))}`);
set('Opening arm', 'Hand on the wall', `Wrist ${Math.round(Wo.wrist_r.p[1] - Wo.shoulder_r.p[1])} cm above and ${Math.round(Wo.wrist_r.p[2] - Wo.shoulder_r.p[2])} cm out from the shoulder; planted elbow ${K.deg(K.elbowOf(Wo, 'l'))}`);
set('Tempo', 'Lean 0.6 s', '1.2 s in, 0.9 s out, 0.9 s turn, 0.3 s hold, 0.8 s back, each side');
let gap = { d: 1e9 };
K.done(ex, ID, { measure: 'trunkFlexion', fns: { wall: (W) => { const g = W8.wallGap(W); if (g.d < gap.d) gap = g; return g.d; }, handWall: (W) => W8.WALL_X - Math.max(K.H.frontOf(W, 'hand_r'), K.H.frontOf(W, 'hand_l')), dorsi: (W) => K.H.dorsiOf(W, 'r') }, bad: (rep) => [gap.d < 0 && `body into the wall ${JSON.stringify(gap)}`, rep.handWall[0] < -0.6 && 'hand through the wall', rep.dorsi[1] > 35 && 'ankle past 35'] });
console.log('  rotSign', rotSign, 'shoulder turn', shTurn(Wo).toFixed(1), 'arm', JSON.stringify(poses.t1.ch.shoulder_r), poses.t1.ch.elbow_r.flex);
