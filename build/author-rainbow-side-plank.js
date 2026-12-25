// Rainbow Side Plank: forearm side
// plank on the right side (the player mirrors), right elbow under the shoulder, legs straight and stacked, top (left) hand
// on the hip. The top arm sweeps in a big arc (the rainbow) up past the ceiling and on over the head until it reaches
// long beyond the head, the hips held high as the side of the body lengthens; short reach, then the arm arcs
// back to the hip. Contacts: right forearm (wrist IK target, elbow kept on its mat point by the root solve) and both feet.
// Built on the b7-38 side plank engine; the top arm is solved onto points of the arc with armTo (as author-star-plank.js).
const F = require('./families/b7-38');
const { L, V, r1, clone } = F;
const meta = require('./families/b8-28-meta').derive('star-plank', {
  id: 'rainbow-side-plank', name: 'Rainbow Side Plank', url: '',
  aliases: ['Side plank arm arc', 'Side plank overhead reach', 'Forearm side plank rainbow reach'],
  ex: { difficulty: 'Intermediate', mechanics: 'Isometric side plank (anti-lateral flexion) with an overhead arc of the top arm', secondaryBodyParts: ['Hips (gluteus medius)', 'Shoulders (both sides)', 'Back (latissimus dorsi, top side)'],
    breathing: { pattern: 'Exhale as the arm arcs over the head, inhale as it returns to the hip.', cadence: 'One breath per arc' },
    prescription: { sets: '2-3 per side', reps: '6-10 arcs per side', tempo: '1.4 s over, 1 s reach, 1.4 s back', frequency: '2-3 times a week', progression: 'Straight-arm side plank rainbow; longer reach hold' } },
  phases: [['Side plank', 1.0, 'natural', 'Side plank on the right forearm: elbow under the shoulder, feet stacked, body in one line, top hand on the hip.'],
    ['Arm arcs over', 1.4, 'exhale', 'Sweep the top arm up past the ceiling and on over the head in a big arc, keeping the hips high.'],
    ['Reach long', 1.0, 'natural', 'Reach long beyond the head; feel the whole top side of the body stretch while the bottom side holds you up.'],
    ['Arm arcs back', 1.4, 'inhale', 'Sweep the arm back along the same arc to the hip.'],
    ['Side plank', 0.6, 'natural', 'Side plank on the right forearm: elbow under the shoulder, feet stacked, body in one line, top hand on the hip.']],
  mistakes: [['Hips dropping as the arm goes over the head', 'Press the forearm down and lift the bottom hip as you reach.'], ['Chest rolling toward the floor', 'Keep the chest facing forward; the arm travels in line with the body.'], ['Shrugging the supporting shoulder', 'Push the forearm into the mat and keep the shoulder away from the ear.']],
  kin: [['Body line', 'Straight line from head through hips to feet; held through the reach (clinical opinion)'], ['Support', 'Elbow directly under the shoulder (clinical opinion)'], ['Top arm', 'Arcs from the hip through vertical to overhead, about 160-170 degrees (clinical opinion)'], ['Tempo', 'About 1.4 s over, short reach, about 1.4 s back (clinical opinion)']],
  sources: ['escamilla2016', 'mcgill1998'],
  mod: (m) => { const mu = m.exercise.muscles; mu.target = ['obliques_r', 'glute_med_r']; mu.synergist = ['obliques_l', 'core', 'lat_deltoid_l', 'ant_deltoid_l', 'spinal_extensors_r']; mu.stabilizer = ['serratus_r', 'ant_deltoid_r', 'post_deltoid_r', 'lats_r', 'glute_med_l', 'adductors_r', 'quads_r', 'quads_l'];
    m.activation.ant_deltoid_l = m.activation.lat_deltoid_l.map(([t, v]) => [t, v]); m.activation.glute_med_l = m.activation.glute_med_l.map(([t, v]) => [t, +(v * 0.5).toFixed(2)]); delete m.activation.triceps_r; delete m.activation.lat_deltoid_r;
    m.exercise.muscleNotes = { obliques_r: 'The bottom-side obliques carry the trunk in the side plank (Escamilla 2016).', lat_deltoid_l: 'Lifts the top arm through the arc.', glute_med_r: 'The bottom hip abductors hold the pelvis up off the mat (clinical opinion).' };
    m.guides = [{ id: 'handPath', kind: 'path', joint: 'wrist_l', from: m.timeline.phases[0].end, to: m.timeline.phases[1].end, label: 'Top arm arcs over the head' }];
    m.checks.plantedContacts = ['arm_r', 'leg_r', 'leg_l']; },
});

const S = F.sidePlank({ feet: 'stack' });
const ph = F.phaseEnds(meta);
const END = +(process.env.END || 165), LIFT = +(process.env.LIFT || 0);
const base = S.hold, W0 = L.fk(base, S.contacts);
const AR = L.reach(8) * 0.98;
// arc point: angle th from the line of the body toward the feet (+X, 0) through vertical (90) to over the head (-X, 180)
const arcPt = (W, th) => { const a = th * Math.PI / 180, S0 = W.shoulder_l.p; return V.add(S0, [AR * Math.cos(a), AR * Math.sin(a), 6 * Math.sin(a)]); };
function key(th, f) {
  let p = f > 0 ? S.key(Object.assign({}, S.holdK, { hip: S.holdK.hip + LIFT * f }), base) : clone(base);
  if (th == null) return p;
  const W = L.fk(p, S.contacts);
  // from the hand on the hip, blend into the arc over the first part of the sweep
  const tgt = th < 30 ? V.add(V.scale(W0.wrist_l.p, 1 - th / 30), V.scale(arcPt(W, 30), th / 30)) : arcPt(W, th);
  const g = [{ plane: 0, elev: Math.min(175, th), axial: 0, elbow: 10 }, { plane: 90, elev: Math.min(175, th), axial: 0, elbow: 10 }, F.armOf(base, 'l')];
  p = F.armTo(p, 'l', tgt, { elbow: 8, palm: th > 60 ? [0, 0, 1] : null, palmW: 0.5, guess: g });
  delete p.__cost; return p;
}
const TH = [10, 30, 60, 90, 120, 145, END], FR = [0.05, 0.15, 0.35, 0.55, 0.75, 0.9, 1];
const ks = TH.map((th, i) => key(th, FR[i]));
const reach = key(END + 3, 1);
const list = [[0, 'plank', base], [ph.plank, 'plank']];
TH.forEach((th, i) => list.push([ph.plank + (ph.star - ph.plank) * F.ease((i + 1) / TH.length), `a${i}`, ks[i]]));
list.push([(ph.star + ph.hold) / 2, 'reach', reach], [ph.hold, `a${TH.length - 1}`]);
for (let i = TH.length - 2; i >= 0; i--) list.push([ph.hold + (ph.return - ph.hold) * F.ease((TH.length - 1 - i) / TH.length), `a${i}`]);
list.push([ph.return, 'plank'], [ph.reset, 'plank']);
const { poses, keyframes } = F.timeline(list);
const ex = F.H.module_(meta, S.contacts, poses, keyframes);
const sw = F.P.sweep(ex, [{ joint: 'elbow_r', p: S.E }]);
const G = require('./families/b6-20');
const ARM = ['forearm_l', 'hand_l', 'upperarm_l'], BODY = ['head', 'hair', 'nose', 'jaw', 'chest', 'ribcage', 'abdomen', 'pelvis', 'thigh_l'];
let gap = { d: 1e9 }; for (const n of Object.keys(poses)) { if (!/^a|reach/.test(n)) continue; const g = G.shapeGap(L.fk(poses[n], S.contacts), ['forearm_l', 'hand_l'], BODY); if (g.d < gap.d) gap = Object.assign({ n }, g); }
const W = (n) => L.fk(poses[n], S.contacts), Wp = W('plank'), We = W(`a${TH.length - 1}`);
const line = (Wx) => { const mid = (a, b) => V.scale(V.add(Wx[a].p, Wx[b].p), 0.5); return V.angle(V.sub(mid('shoulder_r', 'shoulder_l'), Wx.pelvis.p), V.sub(Wx.pelvis.p, mid('ankle_r', 'ankle_l'))); };
const armAng = (Wx) => { const d = V.sub(Wx.elbow_l.p, Wx.shoulder_l.p); return Math.atan2(d[1], d[0]) * 180 / Math.PI; };
const set = F.H.setKin(ex);
set('Body line', 'setup', `${F.deg(line(Wp))} off straight`); set('Body line', 'peak', `${F.deg(line(We))} off straight in the reach (hips held)`);
set('Support', 'setup', 'Elbow on the mat under the shoulder'); set('Support', 'peak', `Unchanged (elbow drift ${sw.drift} cm)`);
set('Top arm', 'setup', 'Hand on the hip'); set('Top arm', 'peak', `Upper arm ${F.deg(armAng(We))} from the line of the body toward the feet (over the head)`);
set('Tempo', 'setup', `${ph.plank} s side plank`); set('Tempo', 'peak', '1.4 s over, 1 s reach, 1.4 s back, 0.6 s reset');
F.finish(ex, 'rainbow-side-plank', { measure: 'trunkFlexion', bad: [sw.drift > 0.4 && `elbow drifts ${sw.drift}`, gap.d < -0.5 && `arm into body ${JSON.stringify(gap)}`].filter(Boolean) });
console.log('  drift', sw.drift, 'gap', JSON.stringify(gap), 'end arm', F.armOf(poses[`a${TH.length - 1}`], 'l'), r1(armAng(We)));
