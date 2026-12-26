// Standing Tibialis Raise Wall Supported:
// the hips and upper back lean on a wall, trunk upright, feet hip width about 30 cm out in front of the hips,
// legs nearly straight. The toes and balls of both feet pull up toward the shins (ankle dorsiflexion) while the heels stay
// planted, hold, and lower slowly. Each foot turns about a point under the heel, with the lowest point of the foot shape
// kept on the floor (b7-24 heelPivot); the pelvis does not move. Arms hang at the sides. Bilateral, body weight.
const L = require('./lib');
const { r1, clone } = L;
const H = require('./families/hips');
const B = require('./families/b7-24');
const meta = require('./meta/standing-tibialis-raise-wall-supported.json');

const TOE = 5, HALF = 9.5, FOOT_OUT = 30, TOP = -28, D = meta.timeline.duration;
const yaw = (s) => (s === 'r' ? -TOE : TOE);
const contacts = ['r', 'l'].map((s) => H.legC(s, { rot: H.footQ(0, yaw(s)) }));
const st = L.POSES.standing({ stance: HALF, toeOut: TOE }).pose;
const piv = { r: B.heelPivot([FOOT_OUT, L.ANKLE_H, HALF], yaw('r')), l: B.heelPivot([FOOT_OUT, L.ANKLE_H, -HALF], yaw('l')) };
// body: trunk upright, pelvis at x 0, height set so the knees are nearly straight (4 degrees) with the feet flat
const base = clone(st);
base.root.pos = [0, 88, 0]; base.root.rot = { pitch: 0 };
Object.assign(base.ch, { spine_l5: { rot: 0, flex: 0, latFlex: 0 }, spine_t12: { rot: 0, flex: 0, latFlex: 0 }, spine_t6: { rot: 0, flex: 0, latFlex: 0 }, neck_c7: { rot: 0, flex: 2 }, head_c1: { rot: 0, flex: 2 } });
for (const s of ['r', 'l']) { base.ch[`shoulder_${s}`] = { plane: 20, elev: 10, axial: 0 }; base.ch[`elbow_${s}`] = { flex: 12 }; base.ch[`wrist_${s}`] = { pron: 0, flex: 0, dev: 0 }; base.ch[`sc_${s}`] = { protract: -3, elevate: 0 }; }
const ikAt = (pitch) => ({ leg_r: { target: piv.r.ankleFor(pitch), weight: 1, handRot: piv.r.rotFor(pitch) }, leg_l: { target: piv.l.ankleFor(pitch), weight: 1, handRot: piv.l.rotFor(pitch) } });
base.ik = ikAt(0); B.rootFor(base, contacts, 4, 'r', 60, 100);
const memo = new Map();
function poseAt(t) {
  const pitch = r1(B.raiseCurve(TOP, { t0: 0.6, t1: 1.6, t2: 2.2, t3: 3.8 })(t) * 10) / 10, k = pitch.toFixed(1);
  if (!memo.has(k)) { const p = clone(base); p.ik = ikAt(pitch); memo.set(k, B.legsTo(p, contacts, { toe: TOE })); }
  return clone(memo.get(k));
}
const { poses, keyframes } = B.sampled(D, 0.1, poseAt, [0.6, 1.6, 2.2, 3.8]);
const ex = H.module_(meta, contacts, poses, keyframes);
const W0 = L.fk(poseAt(0), contacts), Wt = L.fk(poseAt(1.9), contacts);
const back = B.backOf(W0), wall = ex.props.find((p) => p.kind === 'wall'); wall.center = [r1(back.x - 0.3 - wall.size[0] / 2), 0, 0];
let toeLift = 0, dorsi = [99, -99]; const toe0 = W0.toe_r.p[1];
const rep = H.loopReport(ex, { probe: (W) => { toeLift = Math.max(toeLift, W.toe_r.p[1] - toe0); const d = H.dorsiOf(W, 'r'); dorsi = [Math.min(dorsi[0], d), Math.max(dorsi[1], d)]; } });
const set = H.setKin(ex);
set('Ankle dorsiflexion', 'setup', `≈${Math.round(H.dorsiOf(W0, 'r'))}° (feet flat, shins angled back toward the wall)`); set('Ankle dorsiflexion', 'peak', `≈${Math.round(H.dorsiOf(Wt, 'r'))}° (feet ${-TOP}° toes-up, heels down)`);
set('Toe lift', 'setup', '0 cm'); set('Toe lift', 'peak', `Toe joint ≈${r1(toeLift)} cm off the floor`);
set('Body', 'setup', `Hips and upper back on the wall (${back.id} touches), feet ${FOOT_OUT} cm out, knees ≈${Math.round(H.kneeOf(W0, 'r'))}°`); set('Body', 'peak', 'Unchanged; only the feet move');
set('Tempo', 'setup', 'Lean 0.6 s'); set('Tempo', 'peak', '1 s up, 0.6 s hold, 1.6 s down, 0.2 s rest');
ex.checks.measure = { name: 'rootTravel', min: 0, max: 0.5 };
console.log(`Standing Tibialis Raise Wall Supported: wrote ${L.write(ex)}\n  ${JSON.stringify(rep)} toeLift ${r1(toeLift)} dorsi ${dorsi.map(r1)} wall ${wall.center[0]} (${back.id}) rootY ${base.root.pos[1]} keys ${keyframes.length}`);
B.guard('standing-tibialis-raise-wall-supported', Object.assign({ ex }, rep), [dorsi[1] > 34 && `ankle past dorsiflexion limit ${dorsi[1]}`, toeLift < 4 && 'toes barely lift']);
