// Hands Release Push-up: high plank on
// the balls of the feet, hands a little wider than the shoulders and level with the lower chest. Lower as one piece until
// the chest rests on the mat, then lift both hands a few cm off the mat while the shoulder blades squeeze together, put the
// palms back on the same spot and press the whole body back up in one line. The feet stay planted; the palms are planted
// (weight 1, constant targets) except during the release, where the contact hands over to FK arms fitted to the planted
// arms (b4-floorpush freeArms) and back, as author-plyo-push-up.js. Built on author-lay-down-push-up.js. Bilateral.
const L = require('./lib');
const { r1, clone } = L;
const B = require('./families/b4-floorpush');
const H = require('./families/hips');
const X = require('./families/b6-14');
const meta = require('./meta/hands-release-push-up.json');

const HAND_X = 42, HAND_Z = 29, REST_CHEST = 0.4, NECK_DOWN = -30, LIFT = 5;
const F = B.makePushG({ handY: 0, handZ: HAND_Z, ankleZ: 8, footTilt: -8, flarePole: [-1, 0.4, 0.6] });
const ph = meta.timeline.phases.map((p) => p.end), D = meta.timeline.duration; // setup, lower, release, press, reset
const top = F.topKey(HAND_X, { topElbow: 8 }).pose, cTop = F.chestMinY(L.fk(top, F.contacts));
const at = (u, neckU = u) => F.key(HAND_X, { chestY: cTop + (REST_CHEST - cTop) * u, u: Math.min(1, u), neck: NECK_DOWN * neckU }).pose;
const rel = (lift, squeeze) => { const p = at(1, 1); p.ch.sc_r = { protract: r1(p.ch.sc_r.protract - squeeze), elevate: 0 }; p.ch.sc_l = clone(p.ch.sc_r); return F.freeArms(p, HAND_X, lift); };
const poses = { top }, keyframes = [{ t: 0, pose: 'top' }, { t: ph[0], pose: 'top' }];
const add = (t, n, p) => { if (p) poses[n] = p; keyframes.push({ t: +t.toFixed(3), pose: n }); };
const ND = 6;
for (let i = 1; i < ND; i++) { const u = X.ease(i / ND); add(ph[0] + ((ph[1] - ph[0]) * i) / ND, `down${i}`, at(u, Math.pow(i / ND, 1.5))); }
add(ph[1], 'rest', at(1, 1));
// release: hand over to FK on the same arm pose, lift the hands with a shoulder-blade squeeze, put them back, hand back to IK
add(ph[1] + 0.08, 'rel0', rel(0.5, 0));
add(ph[1] + 0.4, 'rel1', rel(LIFT * 0.8, 10));
add(ph[1] + 0.6, 'rel2', rel(LIFT, 14));
add(ph[2] - 0.5, 'rel3', rel(LIFT, 15));
add(ph[2] - 0.22, 'rel4', rel(LIFT * 0.4, 6));
add(ph[2] - 0.1, 'rel5', rel(0.6, 0));
add(ph[2], 'rest');
const NU = 5;
for (let i = 1; i < NU; i++) { const u = 1 - X.ease(i / NU); add(ph[2] + ((ph[3] - ph[2]) * i) / NU, `up${i}`, at(u, Math.pow(u, 0.7))); }
add(ph[3], 'top'); add(D, 'top');
const ex = H.module_(meta, F.contacts, poses, keyframes);
const sw = F.sweep(ex), st = F.stats(top), sb = F.stats(poses.rest);
const Wl = L.fk(poses.rel3, F.contacts), liftCm = Math.min(Wl.wrist_r.p[1], Wl.wrist_l.p[1]) - B.PALM;
X.pushKin(H.setKin(ex), st, sb, { botNote: 'chest resting on the mat', handNote: (s) => `Wrists ${2 * HAND_Z} cm apart (shoulder joints ${Math.round(s.shW)} cm), level with the lower chest` });
const set = H.setKin(ex);
set('Hand release', 'setup', 'Palms planted'); set('Hand release', 'peak', `Wrists about ${r1(liftCm)} cm up for ${r1(ph[2] - ph[1] - 0.6)} s with the shoulder blades squeezed (clavicle retraction ${poses.rel3.ch.sc_r.protract}°); palms back on the same spot`);
set('Tempo', 'setup', `Top ${ph[0]} s`); set('Tempo', 'peak', `${r1(ph[1] - ph[0])} s down, ${r1(ph[2] - ph[1])} s on the mat with the hands lifted, ${r1(ph[3] - ph[2])} s up, ${r1(D - ph[3])} s at the top`);

const pk = X.fitMeasure(ex, 'trunkFlexion');
console.log(`Hands Release Push-up: wrote ${L.write(ex)}\n  top elbow ${st.elbow.toFixed(0)} chest ${cTop.toFixed(1)}; rest elbow ${sb.elbow.toFixed(0)} chest ${sb.chestY.toFixed(1)}; lift ${r1(liftCm)}\n  sweep ${JSON.stringify(sw)} peak ${pk.toFixed(1)}`);
X.finishChecks(ex, 'Hands Release Push-up', { slide: Math.max(sw.arm, sw.leg), floor: sw.floor });
