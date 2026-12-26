// Barbell Incline Wrist Curl with Chest Support:
// back pad set low (30 degrees); lying chest-down high on the pad, shoulders at the top edge, balls of
// the feet planted behind (b4-curls2.js chestOnPad). A barbell held underhand (palms forward), 42 cm between the handle
// points, arms hanging straight down in front of the pad's top edge and kept still. Only the wrists move: from about 45
// degrees of extension (bar hanging back in the fingers' line) the wrists curl to about 55 degrees of flexion, the bar
// rolling forward and up; short squeeze, slow lower. The hanging arm comes from b6-02.js curlPosesW (underhand, elbow
// straight); the keys then change only the wrist flexion channel of both hands. Bilateral.
const L = require('./lib');
const { r1, clone } = L;
const K = require('./families/b4-curls2');
const B3 = require('./families/b3-back');
const BB = require('./families/barbell');
const EQ = require('./families/equip');
const H = require('./families/hips');
const W6 = require('./families/b6-02');
const meta = require('./meta/barbell-incline-wrist-curl-with-chest-support.json');
const ENV = (k, d) => +(process.env[k] ?? d);
const ANG = 30, GW = ENV('GW', 42), HO = 2, EXT = ENV('EXT', -45), FLEX = ENV('FLEX', 55);
const P = K.chestOnPad({ ang: ANG, along: ENV('SA', 34), foot: [ENV('FX', -28), 24], neck: -18, head: -18 });
const contacts = P.contacts, base = clone(P.body);
for (const s of ['r', 'l']) base.ch[`sc_${s}`] = { protract: 4, elevate: 0 };
const W0 = L.fk(base, contacts), S = W0.shoulder_r.p, UA = L.V.len(L.rig.byId.elbow_r.offset);
const E = [S[0] + 0.5, S[1] - Math.sqrt(UA * UA - HO * HO - 0.25), S[2] + HO];
const c = W6.curlPosesW(base, contacts, { E, a1: 0, FS: [0], gw: GW, under: true, a0: 0 });
const hang = c.poses[0];
const withWrist = (fl) => { const q = clone(hang); q.ch.wrist_r.flex = fl; q.ch.wrist_l = clone(q.ch.wrist_r); q.ch.shoulder_l = clone(q.ch.shoulder_r); q.ch.elbow_l = clone(q.ch.elbow_r); return q; };
const FS = [0, 0.2, 0.4, 0.6, 0.8, 1], poses = {};
FS.forEach((f, i) => { poses[`w${i}`] = withWrist(r1(EXT + (FLEX - EXT) * f)); });
const ph = Object.fromEntries(meta.timeline.phases.map((p) => [p.id, [p.start, p.end]])), D = meta.timeline.duration, N = FS.length - 1;
const ease = (u) => u * u * (3 - 2 * u);
const keyframes = [{ t: 0, pose: 'w0' }];
FS.forEach((f, i) => keyframes.push({ t: +(ph.curl[0] + (ph.curl[1] - ph.curl[0]) * f).toFixed(3), pose: `w${i}` }));
keyframes.push({ t: ph.top[1], pose: `w${N}` });
for (let i = N - 1; i >= 0; i--) keyframes.push({ t: +(ph.lower[0] + (ph.lower[1] - ph.lower[0]) * (1 - FS[i])).toFixed(3), pose: `w${i}` });
keyframes.push({ t: D, pose: 'w0' });
const ex = H.module_(meta, contacts, poses, keyframes);
ex.props = [P.bench.prop, BB.barbellProp({ plateD: 32 })];
const sw = BB.sweep(ex, { skip: /^(hand|thumb|forearm)_/, fixed: ['pelvis', 'ankle_r', 'ankle_l', 'elbow_r', 'elbow_l'] });
const Wb = L.fk(poses.w0, contacts), Wt = L.fk(poses[`w${N}`], contacts), bb = EQ.barAt(Wb, BB.GRIP), bt = EQ.barAt(Wt, BB.GRIP);
const set = H.setKin(ex);
set('Wrist flexion', 'setup', `${EXT}° (wrists bent back, arms hanging straight down; elbows ≈${Math.round(B3.elbowOf(Wb, 'r'))}°)`); set('Wrist flexion', 'peak', `${FLEX}° flexion: the bar rises ${r1(bt.c[1] - bb.c[1])} cm and moves ${r1(bt.c[0] - bb.c[0])} cm forward`);
set('Chest on the pad', 'setup', `${ANG}° back pad; chest on the pad, shoulders ${r1(P.along(Wb, 'shoulder_r') - P.PAD)} cm from the top edge; underhand grip, ${GW} cm between the handle points`); set('Chest on the pad', 'peak', 'Unchanged (only the wrists move)');
set('Tempo', 'setup', `Hang ${ph.setup[1]} s`); set('Tempo', 'peak', `${r1(ph.curl[1] - ph.curl[0])} s up, ${r1(ph.top[1] - ph.top[0])} s squeeze, ${r1(ph.lower[1] - ph.lower[0])} s down`);
const tf = B3.trunkLean(Wb);
ex.checks.measure = { name: 'trunkFlexion', min: Math.floor(tf - 3), max: Math.ceil(tf + 3) };
const lim = require('./families/b6-14').limitViol ? require('./families/b6-14').limitViol(ex) : [];
console.log(`Barbell Incline Wrist Curl: wrote ${L.write(ex)}\n  bar ${bb.c.map(r1)} -> ${bt.c.map(r1)} trunk ${r1(tf)} gripErr ${c.gripErr.toFixed(2)} limits ${JSON.stringify(lim)}\n  sweep ${JSON.stringify(sw)}`);
if (sw.widthRange > 1.0 || c.gripErr > 0.5) { console.error('FAIL: hands off the bar'); process.exitCode = 1; }
if (sw.barFloor < 0 || sw.barBody < 0) { console.error('FAIL: bar through the body or plates through the floor'); process.exitCode = 1; }
if (sw.slide > 0.05 || sw.drift > 0.05) { console.error('FAIL: planted parts move'); process.exitCode = 1; }
if (lim.length) { console.error('FAIL: joint limits'); process.exitCode = 1; }
