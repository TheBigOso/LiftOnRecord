// Dumbbell Bicep Curl on Exercise Ball with Leg Raised:
// sitting tall on top of a 55 cm stability ball (gear pack stability_ball), left foot flat on the floor
// (planted leg contact), right leg lifted straight out in front at about seat height. Both dumbbells curl together, palms
// forward, elbows by the sides; short squeeze, slow lower; the raised leg and the trunk stay still. The buttocks rest on
// the ball (build/families/b8-45.js restOn). Arm states as author-dumbbell-biceps-curl.js. Authored with the right leg
// raised (the player mirrors).
const L = require('./lib');
const { V, r1, clone } = L;
const B = require('./families/b8-45');
const H = require('./families/hips');
const meta = require('./meta/dumbbell-bicep-curl-on-exercise-ball-with-leg-raised.json');
const E = (k, d) => +(process.env[k] ?? d);
const st = L.POSES.standing({ stance: 9, toeOut: 0 }).pose; delete st.ik;
Object.assign(st.ch, { hip_r: { flex: E('HR', 80), abd: 3, rot: 0 }, hip_l: { flex: 75, abd: 6, rot: -4 }, knee_r: { flex: 4 }, knee_l: { flex: 75 }, ankle_r: { dorsi: -10 }, ankle_l: { dorsi: 0 },
  spine_l5: { rot: 0, flex: 2, latFlex: 0 }, spine_t12: { rot: 0, flex: 0, latFlex: 0 }, spine_t6: { rot: 0, flex: 0, latFlex: 0 }, sc_r: { protract: -2, elevate: 0 }, sc_l: { protract: -2, elevate: 0 } });
st.root.pos = [0, 80, 0];
const ball = B.ballProp(E('BX', -2), 0, 55, 0.03), sph = B.ballSphere(ball);
let p = B.restOn(st, [], sph, /^(buttock|pelvis|thigh|hamstring)_?/);
// plant the left foot under the knee: shank vertical, foot flat
const W1 = L.fk(p), tgt = [r1(W1.knee_l.p[0] + E('FX', 2)), L.ANKLE_H, r1(W1.ankle_l.p[2])];
const legL = H.legC('l', { rot: H.footQ(0, 4) });
p = H.fitLeg(p, 'l', legL, tgt, { rot: -4, abd: 6, handRot: legL.handRot });
p.ik = { leg_l: { target: tgt, weight: 1 } };
const base = p;
const BOT = { plane: E('BP', 10), elev: E('BE', 28), flex: 10, pron: 6 }, TOP = { plane: 85, elev: 18, flex: 135, pron: 0 };
const { ex, poses, rep, Wb } = B.curlOn(meta, { base, contacts: [legL], BOT, TOP, props: [ball] });
const sl = B.sphereLoop(ex, sph, { sides: ['r', 'l'] });
const set = H.setKin(ex);
set('Tempo', 'setup', `Seated on the ball (hips ${r1(Wb.hip_r.p[1])} cm up), right hip ≈${Math.round(base.ch.hip_r.flex)}° with the knee straight, left knee ≈${Math.round(H.kneeOf(Wb, 'l'))}°`); set('Tempo', 'peak', '1.2 s up, 0.3 s squeeze, 2.4 s down, 0.9 s at the bottom');
B.finish(ex, { pad: 4, extra: { rep, sl, ball: ball.center, foot: tgt }, fails: [rep.body.d < 0 ? 'dumbbell into the body' : null, sl.body.d < -2 ? 'body into the ball' : null, sl.db < 0.5 ? 'dumbbell into the ball' : null].filter(Boolean) });
