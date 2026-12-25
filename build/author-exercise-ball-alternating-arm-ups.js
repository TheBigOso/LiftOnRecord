// Exercise Ball Alternating Arm Ups:
// face down over a 55 cm exercise ball with it under the belly, legs long and a little apart, toes on the
// floor, trunk about level, hands just off the floor in front of the ball. Lift the straight right arm forward until it
// is in line with the body (thumb up), hold, lower; then the left arm. The body stays still on the ball. Prone pose:
// b8-49.js proneBall (abdomen resting on the ball top, toes on the floor, solved once); only the arms move. Bilateral,
// alternating.
const L = require('./lib');
const { V, r1, clone } = L;
const H = require('./families/hips');
const K = require('./families/b7-18');
const B = require('./families/b8-49');
const ID = 'exercise-ball-alternating-arm-ups';
const meta = require('./families/b8-49-meta').write(ID);
const ENV = (k, d) => +(process.env[k] ?? d);
const D = 55, PB = B.proneBall({ d: D, pitch0: ENV('P0', -96), hip0: 40, feetAbd: 8 });
const base = PB.pose;
const handLow = (W, s) => Math.min(H.bottomOf(W, `hand_${s}`), H.bottomOf(W, `thumb_${s}`));
// resting arm: shoulder flexion found so the hand hangs 2 cm off the floor
const setArm = (p, s, elev, el = 8) => { p.ch[`shoulder_${s}`] = { plane: 88, elev: r1(elev), axial: 0 }; p.ch[`elbow_${s}`] = { flex: el }; p.ch[`wrist_${s}`] = { pron: 0, flex: 0, dev: 0 }; return p; };
let a = 20, b = 140; for (let i = 0; i < 40; i++) { const m = (a + b) / 2; const W = L.fk(setArm(clone(base), 'r', m)); if (handLow(W, 'r') < 2) a = m; else b = m; }
const REST = r1((a + b) / 2), UP = ENV('UP', 172);
const key = (er, el) => { const p = clone(base); setArm(p, 'r', er, er > 120 ? 4 : 8); setArm(p, 'l', el, el > 120 ? 4 : 8); p.ch.sc_r = { protract: 4, elevate: r1(er > 120 ? 6 * (er - 120) / 52 : 0) }; p.ch.sc_l = { protract: 4, elevate: r1(el > 120 ? 6 * (el - 120) / 52 : 0) }; return p; };
const mid = (REST + UP) / 2;
const poses = { rest: key(REST, REST), rMid: key(mid, REST), rUp: key(UP, REST), lMid: key(REST, mid), lUp: key(REST, UP) };
K.wrapAll(poses);
const keyframes = K.kfAt(meta, [['setup', 0, 'rest'], ['setup', 1, 'rest'], ['rup', 0.5, 'rMid'], ['rup', 1, 'rUp'], ['rhold', 1, 'rUp'], ['rdown', 0.5, 'rMid'], ['rdown', 1, 'rest'], ['lup', 0.5, 'lMid'], ['lup', 1, 'lUp'], ['lhold', 1, 'lUp'], ['ldown', 0.5, 'lMid'], ['ldown', 1, 'rest']]);
const ex = H.module_(meta, [], poses, keyframes);
ex.props = [PB.ball.prop];
const rep = H.loopReport(ex, { planted: [] });
const W0 = L.fk(poses.rest), Wu = L.fk(poses.rUp);
const armLine = (W) => Math.round(V.angle(V.sub(W.wrist_r.p, W.shoulder_r.p), V.sub(W.neck_c7.p, W.pelvis.p)));
const set = H.setKin(ex);
set('Arm lift', 'setup', `Hands ${r1(handLow(W0, 'r'))} cm off the floor (shoulder ${REST}°)`); set('Arm lift', 'peak', `Arm ${armLine(Wu)}° from the trunk line (shoulder ${UP}°), hand ${r1(Wu.wrist_r.p[1])} cm high`);
set('Trunk', 'setup', `Belly on the ${D} cm ball, trunk ${Math.round(-base.root.rot.pitch - 90)}° head-down`); set('Trunk', 'peak', 'Unchanged');
set('Feet', 'setup', `Toes on the floor ${r1(W0.toe_r.p[2] - W0.toe_l.p[2])} cm apart`); set('Feet', 'peak', 'Unchanged');
set('Tempo', 'setup', '0.6 s set-up'); set('Tempo', 'peak', '1 s up, 0.4 s hold, 1 s down per arm');
ex.checks.measure = { name: 'shoulderLineIncl', min: -5, max: 10 };
{ let pk = -1e9; const tl = L.R.buildTimeline(ex); for (let i = 0; i <= 200; i++) pk = Math.max(pk, L.R.measures(L.R.evalPose(L.rig, tl.pose(i / 200 * ex.timeline.duration), [])).shoulderLineIncl); ex.checks.measure = { name: 'shoulderLineIncl', min: Math.floor(pk - 3), max: Math.ceil(pk + 3) }; }
const fails = [];
const trunkGap = Math.min(...B.TRUNK.filter((id) => id !== 'abdomen').map((id) => PB.gapOf(W0, id)));
if (rep.floor < -0.5) fails.push(`floor ${JSON.stringify(rep.floorAt)}`);
if (Math.abs(PB.gapOf(W0, 'abdomen')) > 0.6 || trunkGap < -0.5) fails.push(`body not resting on the ball ${PB.gapOf(W0, 'abdomen').toFixed(2)} ${trunkGap.toFixed(2)}`);
if (PB.cost > 0.5) fails.push(`prone solve ${PB.cost}`);
console.log(`${meta.exercise.name}: wrote ${L.write(ex)}\n  ${JSON.stringify({ cost: +PB.cost.toFixed(3), root: base.root, hip: base.ch.hip_r, rest: REST, rep: { floor: rep.floor, at: rep.floorAt }, gap: +PB.gapOf(W0, 'abdomen').toFixed(2), trunkGap: +trunkGap.toFixed(2), arm: armLine(Wu), meas: ex.checks.measure })}`);
K.report(ID, fails);
