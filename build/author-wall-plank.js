// Wall Plank: a standing,
// inclined forearm plank against a wall. Feet hip width and back from the wall (planted, heels down), body in one straight
// line leaning about 28 degrees from vertical, forearms on the wall with the elbows just below shoulder height (upper arms
// about square to the trunk) and the forearms pointing up the wall, parallel. Held with breathing settles (a little brace:
// shoulder blades spread and the pelvis tucks slightly), then a short relax. Feet: leg contacts; the arms are FK, solved so
// the elbow and wrist sit on the wall face. The body solve is as author-push-up-wall.js (straight legs to the planted ankles).
const F = require('./families/b7-38');
const { L, V, R, rig, r1, clone, H } = F;
const meta = require('./meta/wall-plank.json');

const LEAN = 28, FOOT_Z = 10, FA_R = 4.0;
const contacts = ['r', 'l'].map((s) => H.legC(s, { rot: H.footQ(0, 0) }));
const AR = [0, L.ANKLE_H, FOOT_Z], AL = [0, L.ANKLE_H, -FOOT_Z];
const legLen = (kf) => { const a = V.len(rig.byId.knee_r.offset), b = V.len(rig.byId.ankle_r.offset); return Math.sqrt(a * a + b * b + 2 * a * b * Math.cos(kf * R.DEG)); };
const LEG_D = legLen(3);
const trunkDir = (W) => V.norm(V.sub(W.neck_c7.p, W.pelvis.p));
const sag = (a, b) => Math.atan2(a[0] * b[1] - a[1] * b[0], a[0] * b[0] + a[1] * b[1]) / R.DEG;
const st = L.POSES.standing({ stance: FOOT_Z });
const base = clone(st.pose); delete base.ik;
for (const s of ['r', 'l']) { base.ch[`hip_${s}`] = { flex: 0, abd: 0, rot: 0 }; base.ch[`knee_${s}`] = { flex: 3 }; base.ch[`ankle_${s}`] = { dorsi: 0 }; }
const BEND0 = (() => { const W = L.fk(base); return sag(V.sub(W.hip_l.p, W.ankle_l.p), trunkDir(W)); })();
const leanOf = (W) => V.angle(V.sub(W.neck_c7.p, V.scale(V.add(AR, AL), 0.5)), [0, 1, 0]);
function body(lean, brace = 0) {
  const p = clone(base);
  p.ch.sc_r = { protract: r1(8 + 3 * brace), elevate: 0 }; p.ch.sc_l = clone(p.ch.sc_r);
  p.ch.spine_l5 = { rot: 0, flex: r1((base.ch.spine_l5 ? base.ch.spine_l5.flex : 0) + 2 * brace), latFlex: 0 };
  p.ch.neck_c7 = { rot: 0, flex: 4 }; p.ch.head_c1 = { rot: 0, flex: 4 };
  p.root.rot = { pitch: -lean };
  const legsObj = (W) => [(V.len(V.sub(W.hip_r.p, AR)) - LEG_D) * 4, (V.len(V.sub(W.hip_l.p, AL)) - LEG_D) * 4, (sag(V.sub(W.hip_l.p, AL), trunkDir(W)) - BEND0) * 0.6];
  let q = L.solvePose(p, ['root.pos.0', 'root.pos.1', 'root.rot.pitch'], [legsObj, (W) => [(leanOf(W) - lean) * 0.5]], { iters: 400 }).pose;
  q.ik = { leg_r: { target: AR, weight: 1 }, leg_l: { target: AL, weight: 1 } };
  for (const sd of ['r', 'l']) { q = H.fitLeg(q, sd, contacts.find((c) => c.id === `leg_${sd}`), sd === 'r' ? AR : AL); delete q.__cost; }
  return q;
}
const b0 = body(LEAN);
const W0 = L.fk(b0, contacts);
// elbow on the wall: upper arm square to the trunk line, pointing forward and down; the wall face just past the forearm
const tdir = trunkDir(W0), fwd = V.norm([tdir[1], -tdir[0], 0]);  // perpendicular to the trunk in the sagittal plane
const E = {}, T = {};
for (const s of ['r', 'l']) { const S = W0[`shoulder_${s}`].p, sg = s === 'r' ? 1 : -1; E[s] = V.add(S, V.scale(fwd, L.UA)); E[s][2] = sg * 15; }
const WALL = r1(E.r[0] + FA_R);
for (const s of ['r', 'l']) { const sg = s === 'r' ? 1 : -1; E[s][0] = WALL - FA_R; T[s] = [WALL - FA_R + 0.5, E[s][1] + Math.sqrt(L.FA ** 2 - 36), sg * 9]; }
function arms(p) {
  let q = p;
  for (const s of ['r', 'l']) { q = F.armTo(q, s, T[s], { extra: (W) => V.sub(W[`elbow_${s}`].p, E[s]).map((v) => v * 3), wrist: { pron: 0, flex: 0, dev: 0 }, guess: [{ plane: 90, elev: 70, axial: 0, elbow: 120 }, { plane: 60, elev: 80, axial: 40, elbow: 120 }] }); delete q.__cost; }
  return q;
}
const plank = arms(b0), brace = arms(body(LEAN, 1)), relax = arms(body(LEAN, -0.4));
const ph = F.phaseEnds(meta);
const list = [[0, 'plank', plank], [ph.set, 'plank']];
for (let i = 0; i < 4; i++) { const a = ph.set + (ph.hold - ph.set) * i / 4, b = ph.set + (ph.hold - ph.set) * (i + 1) / 4; list.push([(a + b) / 2, 'brace', brace], [b, 'plank']); }
list.push([(ph.hold + ph.reset) / 2, 'relax', relax], [ph.reset, 'plank']);
const { poses, keyframes } = F.timeline(list);
const ex = F.H.module_(meta, contacts, poses, keyframes);
ex.props = [{ id: 'wall', kind: 'wall', center: [r1(WALL + 5), 0, 0], size: [10, 220, 140] }];
// arm points on the wall and body clearance
const err = Math.max(...Object.values(poses).flatMap((p) => { const W = L.fk(p, contacts); return ['r', 'l'].flatMap((s) => [V.len(V.sub(W[`elbow_${s}`].p, E[s])), V.len(V.sub(W[`wrist_${s}`].p, T[s]))]); }));
let pen = -1e9, penId = null; { const W = L.fk(plank, contacts); for (const sh of rig.shapes) { const ids = sh.bilateral ? [`${sh.id}_r`, `${sh.id}_l`] : [sh.id]; for (const id of ids) { if (/^(forearm|hand|thumb)_/.test(id)) continue; const d = H.frontOf(W, id) - WALL; if (d > pen) { pen = d; penId = id; } } } }
const set = F.H.setKin(ex), Wp = L.fk(plank, contacts);
set('Body lean', 'setup', `${F.deg(leanOf(Wp))} from vertical (ankles to C7), body straight`); set('Body lean', 'peak', 'Unchanged through the hold (small brace on each breath)');
set('Forearms', 'setup', `Elbows ${r1(Wp.shoulder_r.p[1] - E.r[1])} cm below the shoulders on the wall, forearms vertical, wrists ${2 * 9} cm apart`); set('Forearms', 'peak', `Unchanged (elbow and wrist within ${r1(err)} cm of their wall points)`);
set('Ankle', 'setup', `Dorsiflexion ${F.deg(H.dorsiOf(Wp, 'r'))}, heels down; wall ${r1(WALL)} cm in front of the ankles`); set('Ankle', 'peak', 'Unchanged');
set('Tempo', 'setup', `${ph.set} s set`); set('Tempo', 'peak', `${r1(ph.hold - ph.set)} s hold with four breaths, ${r1(ph.reset - ph.hold)} s relax`);
F.finish(ex, 'wall-plank', { measure: 'trunkFlexion', bad: [err > 2 && `forearm off its wall points (${err.toFixed(1)} cm)`, pen > 0 && `body into the wall (${penId} ${pen.toFixed(1)})`, H.dorsiOf(Wp, 'r') > 35 && 'ankle past 35'].filter(Boolean) });
console.log('  wall', WALL, 'err', err.toFixed(2), 'pen', pen.toFixed(1), penId, 'dorsi', H.dorsiOf(Wp, 'r').toFixed(1));
