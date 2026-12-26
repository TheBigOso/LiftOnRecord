// Side Plank Rotation, Padded Stool Supported:
// an incline forearm side plank with the right forearm on a padded stool (elbow under the shoulder,
// forearm pointing forward) and the feet stacked on the floor, right side down (the player mirrors). From the side plank
// with the top hand on the hip, the chest turns toward the floor while the top arm threads under the body, then turns
// back open as the arm sweeps up to point at the ceiling; twice; the hand returns to the hip. The raised support makes it
// easier than the floor version. Contacts: right forearm on the stool (elbow kept on its point by the root solve) and both
// feet. Built as author-side-plank-twist-arm-delt-raise.js on families/b8-52 sidePlankX (support raised to the stool).
const F = require('./families/b7-38');
const { L, V, Q, r1, clone } = F;
const MB = require('./families/b7-38-meta');
const K = require('./families/b8-52');
const C = require('./families/b7-22-chair');

const ID = 'side-plank-rotation-a-padded-stool-supported';
const STOOL_H = 45;
const meta = MB.build({
  id: ID, name: 'Side Plank Rotation, Padded Stool Supported', url: K.GV(13055, 'side-plank-rotation-a-padded-stool-supported'),
  aliases: ['Incline side plank rotation', 'Stool-supported side plank reach-through', 'Elevated side plank thread the needle'],
  bodyPart: 'Waist (obliques)', secondary: ['Shoulders (supporting side, top arm)', 'Upper back', 'Hips (gluteus medius)'], difficulty: 'Beginner', equipment: ['Padded stool'],
  mechanics: 'Incline side plank hold with trunk rotation', plane: 'Transverse', laterality: 'Unilateral (one side at a time)', side: 'right',
  muscles: { target: ['obliques_r', 'obliques_l'], synergist: ['core', 'glute_med_r', 'post_deltoid_l', 'lat_deltoid_l', 'rhomboids_midtrap_l'], stabilizer: ['serratus_r', 'ant_deltoid_r', 'post_deltoid_r', 'lats_r', 'quads_r', 'quads_l'] },
  notes: { obliques_r: 'Bottom-side obliques carry the trunk in the side plank; the raised support lowers the load (side bridge: Escamilla 2016).', obliques_l: 'Top-side obliques turn the chest toward the floor and back open (clinical opinion).', lat_deltoid_l: 'Sweeps the top arm up to the ceiling (clinical opinion).' },
  breathing: { pattern: 'Exhale as the arm threads under the body, inhale as the chest opens and the arm reaches up.', cadence: 'One breath per reach' },
  rx: { sets: '2-3 per side', reps: '6-10 reaches per side', tempo: '1 s under, 1 s up', frequency: '2-3 times a week', progression: 'Floor side plank rotation' },
  phases: [
    ['setup', 'Side plank on the stool', 0.8, 'natural', 'Right forearm on the stool, elbow under the shoulder, feet stacked on the floor, body in one line, top hand on the hip.'],
    ['thread', 'Reach under', 1.1, 'exhale', 'Turn the chest toward the floor and thread the top arm under the body; hips stay up.'],
    ['raise', 'Arm to the ceiling', 1.2, 'inhale', 'Turn the chest open and raise the top arm straight up, eyes following the hand.'],
    ['thread2', 'Reach under', 1.1, 'exhale', 'Turn the chest toward the floor and thread the top arm under the body; hips stay up.'],
    ['raise2', 'Arm to the ceiling', 1.2, 'inhale', 'Turn the chest open and raise the top arm straight up, eyes following the hand.'],
    ['back', 'Hand to the hip', 0.8, 'exhale', 'Bring the hand back to the hip; rest, then switch sides.'],
    ['rest', 'Hold', 0.5, 'natural', 'Bring the hand back to the hip; rest, then switch sides.'],
  ],
  tracks: { w: [0.5, 0.5, 0.9, 0.7, 0.9, 0.7, 0.5, 0.5], arm: [0.1, 0.1, 0.4, 1, 0.4, 1, 0.1, 0.1] },
  act: { obliques_r: [0.08, 0.5], obliques_l: [0.06, 0.45], core: [0.08, 0.35], glute_med_r: [0.06, 0.35], post_deltoid_l: [0.04, 0.35, 'arm'], lat_deltoid_l: [0.04, 0.4, 'arm'], rhomboids_midtrap_l: [0.04, 0.3, 'arm'], serratus_r: [0.06, 0.3], ant_deltoid_r: [0.05, 0.22], post_deltoid_r: [0.05, 0.2], lats_r: [0.04, 0.18], quads_r: [0.04, 0.12], quads_l: [0.04, 0.12] },
  mistakes: [['Hips sagging toward the floor on the reach', 'Keep the hips lifted in line; make the turn smaller.'], ['Elbow drifting out from under the shoulder', 'Keep the elbow under the shoulder on the stool.'], ['Turning only the arm', 'Turn the ribcage; the arm follows.']],
  kin: [['Body line', 'Straight line from head through hips to feet (clinical opinion)'], ['Support', 'Elbow directly under the shoulder on the stool (clinical opinion)'], ['Trunk rotation', 'Chest turns toward the floor on the reach under and opens past square at the top (clinical opinion)'], ['Top arm', 'Threads under the chest, then points at the ceiling (clinical opinion)'], ['Tempo', 'About 1 s under and 1 s up (clinical opinion)']],
  sources: ['escamilla2016', 'mcgill1998'],
  safety: { cautions: ['Use a stable stool that cannot slide or tip.', 'Shoulder pain on the supporting side: shorten the hold or skip.'], modify: ['Stagger the feet (top foot in front) for balance.', 'Smaller reach.'], regressions: ['Stool-supported side plank hold.'], progressions: ['Floor forearm side plank rotation.', 'A light dumbbell in the top hand.'] },
  guides: [{ id: 'handPath', kind: 'path', joint: 'wrist_l', from: 0.8, to: 3.1, label: 'Top arm threads under and reaches up' }],
  checks: { plantedContacts: ['arm_r', 'leg_r', 'leg_l'] },
  props: [],
});
const S = K.sidePlankX({ supportH: STOOL_H });
const ph = F.phaseEnds(meta);
const TW = +(process.env.TW || 40), OPEN = -6;
function twist(rot, arm) {
  const start = clone(S.hold); F.spineSet(start, { rot });
  start.ch.neck_c7 = { rot: 0, flex: r1(-rot * 0.3) }; start.ch.head_c1 = { rot: 0, flex: r1(-rot * 0.2) };
  let p = S.key(S.holdK, start);
  if (!arm) return p;
  const W = L.fk(p, S.contacts);
  const out = F.armTo(p, 'l', arm.target(W), Object.assign({ elbow: 8, elbowW: 0.03 }, arm.opt || {}));
  delete out.__cost; return out;
}
// thread target: the floor version's reach-under point (16 cm above the mat, 14 cm toward the feet of the support
// shoulder), carried into this body's own frame (the ribcage frame) so it lands under the inclined chest
const SF = F.sidePlank({ feet: 'stack' });
const tFrame = (p, contacts) => { const st = clone(p); F.spineSet(st, { rot: TW }); return L.fk(SF.key(SF.holdK, st), contacts); };
const Wf = tFrame(SF.hold, SF.contacts), OFF = Q.rot(Q.conj(Wf.pelvis.q), V.sub([Wf.shoulder_r.p[0] + 14, 16, Wf.shoulder_r.p[2] + 4], Wf.shoulder_r.p));
const thread = twist(TW, { target: (W) => V.add(V.add(W.shoulder_r.p, Q.rot(W.pelvis.q, OFF)), [+(process.env.DX || 4), +(process.env.DY || 5), 0]), opt: { guess: [{ plane: 100, elev: 100, axial: 0, elbow: 10 }, { plane: 130, elev: 80, axial: 30, elbow: 20 }] } });
const mid = twist(TW * 0.3, { target: (W) => V.add(W.shoulder_l.p, [4, -6, L.reach(8) * 0.98]), opt: { guess: [{ plane: 90, elev: 90, axial: 0, elbow: 8 }] } });
const raise = twist(OPEN, { target: (W) => V.add(W.shoulder_l.p, [0, L.reach(6), 0]), opt: { palm: [0, 0, 1], guess: [{ plane: 0, elev: 90, axial: 0, elbow: 6 }, { plane: 90, elev: 90, axial: 0, elbow: 6 }] } });
const Wth = L.fk(thread, S.contacts), Wmid = L.fk(mid, S.contacts);
const tm = twist(TW * 0.65, { target: () => V.add(V.scale(V.add(Wth.wrist_l.p, Wmid.wrist_l.p), 0.5), [0, 8, 6]), opt: { ref: F.armOf(thread, 'l'), refW: 0.005, guess: [F.armOf(thread, 'l'), F.armOf(mid, 'l')] } });
const list = [[0, 'hold', S.hold], [ph.setup, 'hold']];
const go = (a, b) => [[a + (b - a) * 0.3, 'tm', tm], [a + (b - a) * 0.55, 'mid', mid], [b, 'raise', raise]];
const back = (a, b) => [[a + (b - a) * 0.4, 'mid', mid], [a + (b - a) * 0.7, 'tm', tm], [b, 'thread', thread]];
list.push(...back(ph.setup, ph.thread), ...go(ph.thread, ph.raise), ...back(ph.raise, ph.thread2), ...go(ph.thread2, ph.raise2));
list.push([ph.back, 'hold'], [ph.rest, 'hold']);
const { poses, keyframes } = F.timeline(list);
const ex = F.H.module_(meta, S.contacts, poses, keyframes);
// padded stool under the forearm (elbow to wrist), top at STOOL_H
const STOOL = { id: 'stool', kind: 'box', center: [r1(S.E[0]), 0, r1((S.E[2] + S.WT[2]) / 2)], size: [36, STOOL_H, 36], color: '#4a4f57' };
ex.props = [STOOL];
const sw = F.P.sweep(ex, [{ joint: 'elbow_r', p: S.E }]);
const G = require('./families/b6-20');
const ARM = ['forearm_l', 'hand_l'], BODY = ['chest', 'ribcage', 'abdomen', 'pelvis', 'upperarm_r', 'forearm_r', 'thigh_r', 'thigh_l'];
const gaps = Object.fromEntries(['thread', 'mid', 'raise'].map((n) => [n, G.shapeGap(L.fk(poses[n], S.contacts), ARM, BODY)]));
// body vs stool over the loop (the support forearm and hand rest on it)
let box = { d: 1e9 };
{ const tl = L.R.buildTimeline(ex); for (let t = 0; t <= ex.timeline.duration; t += 0.05) { const c = C.boxClear(L.R.evalPose(L.rig, tl.pose(t), S.contacts), STOOL, { skip: /^(forearm_r|hand_r|thumb_r)$/ }); if (c.d < box.d) box = Object.assign(c, { t: +t.toFixed(2) }); } }
const W = (n) => L.fk(poses[n], S.contacts), Wt = W('thread'), Wr = W('raise'), Wh = W('hold');
const line = (Wx) => { const mid2 = (a, b) => V.scale(V.add(Wx[a].p, Wx[b].p), 0.5); return V.angle(V.sub(mid2('shoulder_r', 'shoulder_l'), Wx.pelvis.p), V.sub(Wx.pelvis.p, mid2('ankle_r', 'ankle_l'))); };
const chest = (Wx) => { const a = Q.rot(Wx.spine_t6.q, [1, 0, 0]); return Math.asin(-a[1]) / L.R.DEG; };
const incl = (Wx) => Math.atan2(Wx.shoulder_r.p[1] - Wx.ankle_r.p[1], Math.hypot(Wx.shoulder_r.p[0] - Wx.ankle_r.p[0], Wx.shoulder_r.p[2] - Wx.ankle_r.p[2])) / L.R.DEG;
const set = F.H.setKin(ex);
set('Body line', 'setup', `${F.deg(line(Wh))} off straight; body inclined ${F.deg(incl(Wh))} (shoulders up on the ${STOOL_H} cm stool)`); set('Body line', 'peak', `${F.deg(line(Wt))} off straight with the reach under`);
set('Support', 'setup', 'Elbow on the stool under the shoulder, forearm pointing forward'); set('Support', 'peak', `Unchanged (elbow drift ${sw.drift} cm)`);
set('Trunk rotation', 'setup', `Chest facing forward (${F.deg(chest(Wh))} toward the floor)`); set('Trunk rotation', 'peak', `Chest turns ${F.deg(chest(Wt))} toward the floor on the reach under, ${F.deg(-chest(Wr))} open at the top`);
set('Top arm', 'setup', 'Hand on the hip'); set('Top arm', 'peak', `Hand ${r1(Wt.wrist_l.p[1])} cm above the floor under the body; then ${F.deg(V.angle(V.sub(Wr.wrist_l.p, Wr.shoulder_l.p), [0, 1, 0]))} from vertical at the top`);
set('Tempo', 'setup', `${ph.setup} s hold`); set('Tempo', 'peak', 'Two reaches of 1.1 s under and 1.2 s up; 0.8 s hand to hip');
F.finish(ex, ID, { measure: 'rootTravel', bad: [sw.drift > 0.4 && `elbow drifts ${sw.drift}`, box.d < -0.8 && `body into the stool ${JSON.stringify(box)}`, ...Object.entries(gaps).filter(([, g]) => g.d < -0.8).map(([n, g]) => `${n}: arm into body ${JSON.stringify(g)}`)] });
console.log('  gaps', JSON.stringify(gaps), 'box', JSON.stringify(box), 'drift', sw.drift, 'incl', r1(incl(Wh)), 'thread wrist', Wt.wrist_l.p.map(r1));
