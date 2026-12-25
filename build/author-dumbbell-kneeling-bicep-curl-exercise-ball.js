// Dumbbell Kneeling Bicep Curl Exercise Ball:
// kneeling tall on top of a 65 cm stability ball (gear pack stability_ball), knees and upper shins on the ball,
// shins sloping down its back, feet pointed; hips extended, trunk upright. Both dumbbells curl together, palms forward,
// elbows by the sides; short squeeze, slow lower. The body rests on the ball (root lowered until the knee and shin shapes
// touch the ball's sphere: build/families/b8-45.js restOn); no floor contacts. Arm states as author-dumbbell-biceps-curl.js.
// Bilateral.
const L = require('./lib');
const { V, r1, clone } = L;
const B = require('./families/b8-45');
const H = require('./families/hips');
const meta = require('./meta/dumbbell-kneeling-bicep-curl-exercise-ball.json');
const E = (k, d) => +(process.env[k] ?? d);
const KNEE = E('KNEE', 75), BACK = E('BACK', 8);
const st = L.POSES.standing({ stance: 9, toeOut: 0 }).pose; delete st.ik;
Object.assign(st.ch, { hip_r: { flex: 4, abd: 1, rot: 0 }, hip_l: { flex: 4, abd: 1, rot: 0 }, knee_r: { flex: KNEE }, knee_l: { flex: KNEE }, ankle_r: { dorsi: -45 }, ankle_l: { dorsi: -45 },
  spine_l5: { rot: 0, flex: 0, latFlex: 0 }, spine_t12: { rot: 0, flex: 0, latFlex: 0 }, spine_t6: { rot: 0, flex: 0, latFlex: 0 }, sc_r: { protract: -2, elevate: 0 }, sc_l: { protract: -2, elevate: 0 } });
st.root.pos = [0, 100, 0];
const W0 = L.fk(st), kx = W0.knee_r.p[0];
const ball = B.ballProp(kx - BACK, 0, 65, 0.03), sph = B.ballSphere(ball);
const base = B.restOn(st, [], sph, /^(shank|calf|knee|thigh|quad|foot)_/);
const BOT = { plane: 25, elev: 12, flex: 8, pron: 6 }, TOP = { plane: 85, elev: 16, flex: 135, pron: 0 };
const { ex, poses, rep, Wb } = B.curlOn(meta, { base, BOT, TOP, props: [ball] });
const sl = B.sphereLoop(ex, sph, { sides: ['r', 'l'] });
const set = H.setKin(ex);
set('Tempo', 'setup', `Kneeling tall on the ball, knees ≈${Math.round(H.kneeOf(Wb, 'r'))}°, hips ${r1(Wb.hip_r.p[1])} cm above the floor`); set('Tempo', 'peak', '1.2 s up, 0.3 s squeeze, 2.4 s down, 0.9 s at the bottom');
B.finish(ex, { pad: 4, extra: { rep, sl, ball: ball.center }, fails: [rep.body.d < 0 ? 'dumbbell into the body' : null, sl.body.d < -1.5 ? 'body into the ball' : null, sl.db < 0.5 ? 'dumbbell into the ball' : null].filter(Boolean) });
