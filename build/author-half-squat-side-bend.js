// Half Squat Side Bend.
// Stand with the feet a little wider than the hips (planted leg contacts), sit back into a half
// squat with the chest up, then bend the trunk straight to the right so the right hand slides down the outside of the right
// leg, back up through the middle and to the left; stand up. Standing base from b6-18 standing; the squat lowers and tips
// the pelvis back (root solved for the knee angle, legs follow their planted ankles); the side bend is spread over the
// lumbar and thoracic segments; each hand is aimed at a point on the outside of its leg.
const L = require('./lib');
const { V, r1, clone } = L;
const H = require('./families/hips');
const B = require('./families/b6-18');
const C = require('./families/core-a');
const F = require('./families/b7-40');
const meta = require('./meta/half-squat-side-bend.json');

const S = B.standing({ stance: 15, toeOut: 10 });
// knees track over the toes: leg poles forward and out (the default pole lets the knees drift in when the hips drop)
const contacts = S.contacts.map((c) => Object.assign(clone(c), { pole: [1, 0, c.id.endsWith('_r') ? 0.45 : -0.45] }));
S.fit = (p) => { let q = H.fitLeg(p, 'r', contacts[0], S.T.r, { rot: 10 }); q = H.fitLeg(q, 'l', contacts[1], S.T.l, { rot: -10 }); q.ik = clone(p.ik); return q; };
const stand = S.fit(S.pose);
const KNEE = 72, BACK = 13, PITCH = -26;
// squat body: root x back, pitch forward, root y by bisection for the knee angle
function squat(f) {
  const p = clone(stand);
  p.root.pos[0] = r1(-BACK * f); p.root.rot.pitch = r1(PITCH * f);
  let a = 40, b = stand.root.pos[1];
  for (let i = 0; i < 50; i++) { const y = (a + b) / 2; p.root.pos[1] = y; if (H.kneeOf(L.fk(p, contacts), 'r') > 3 + (KNEE - 3) * f) a = y; else b = y; }
  p.root.pos[1] = r1((a + b) / 2);
  p.ch.spine_l5 = { rot: 0, flex: 0, latFlex: 0 }; p.ch.spine_t12 = { rot: 0, flex: r1(-4 * f), latFlex: 0 }; p.ch.spine_t6 = { rot: 0, flex: r1(-3 * f), latFlex: 0 };
  p.ch.neck_c7 = { rot: 0, flex: r1(8 * f) }; p.ch.head_c1 = { rot: 0, flex: r1(6 * f) };
  return S.fit(p);
}
const SPL = { spine_l5: 0.3, spine_t12: 0.4, spine_t6: 0.3 };
function key(f, lat, fr, fl) {
  const p = squat(f);
  for (const j in SPL) p.ch[j].latFlex = r1(lat * SPL[j]);
  const W = L.fk(p, contacts);
  const side = (s, g) => { const z = s === 'r' ? 1 : -1; const pt = F.ptOn(W, `hip_${s}`, `knee_${s}`, g); return [pt[0] - 1, pt[1], pt[2] + 14 * z]; };
  let q = p; for (const sd of ['r', 'l']) { q.ch[`wrist_${sd}`] = { pron: 0, flex: 0, dev: 0 }; q = F.armTo(q, sd, side(sd, sd === 'r' ? fr : fl), { elbow: 12, clr: 0.5, seeds: [[0, 15, 0, 12], [20, 25, 0, 10], [-20, 20, 0, 10]] }); delete q.__cost; }
  q.ik = clone(stand.ik);
  return q;
}
const LAT = 26;
const poses = { stand: key(0, 0, 0.25, 0.25), half: key(0.5, 0, 0.4, 0.4), squat: key(1, 0, 0.5, 0.5), right: key(1, LAT, 0.95, 0.15), rightH: key(1, LAT + 1, 0.98, 0.13), left: key(1, -LAT, 0.15, 0.95), leftH: key(1, -LAT - 1, 0.13, 0.98) };
const keyframes = F.byPhases(meta, 'stand', [['stand', 'stand'], ['squat', 'squat', 'half'], ['bendR', 'rightH', 'right'], ['midR', 'squat'], ['bendL', 'leftH', 'left'], ['midL', 'squat'], ['up', 'stand', 'half']]);
const ex = H.module_(meta, contacts, poses, keyframes);
const ks = Object.values(poses).map((p) => H.kneeOf(L.fk(p, contacts), 'r'));
ex.checks.measure = { name: 'kneeFlexion', min: Math.floor(Math.max(...ks) - 4), max: Math.ceil(Math.max(...ks) + 4) };
const B16 = require('./families/b6-16');
const rep = C.scan(ex);
const Wq = L.fk(poses.squat, contacts), Wr = L.fk(poses.rightH, contacts), set = F.setKin(ex), d = F.deg;
set('Knee flexion', `${d(H.kneeOf(L.fk(stand, contacts), 'r'))} standing`, `${d(H.kneeOf(Wq, 'r'))} in the half squat (hips ${BACK} cm back)`);
set('Lateral flexion', '0°', `${LAT}° each way; right fingertips near the outside of the knee`);
set('Trunk', `Upright`, `Leans ${d(V.angle(V.sub(Wq.neck_c7.p, Wq.pelvis.p), [0, 1, 0]))} forward in the squat, chest facing forward`);
set('Tempo', 'Stand 0.5 s', '0.8 s down, 0.7 s each bend, 0.6 s back to the middle, 0.8 s up');
F.finish('Half Squat Side Bend', ex, rep, []);
console.log('  knee', H.kneeOf(Wq, 'r').toFixed(1), 'hand at bend', Wr.wrist_r.p.map(r1), 'knee pt', Wr.knee_r.p.map(r1));
