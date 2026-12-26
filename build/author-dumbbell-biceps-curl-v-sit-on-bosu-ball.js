// Dumbbell Biceps Curl V Sit on Bosu Ball:
// sitting on top of a bosu dome (gear pack bosu, dome up), trunk leaning back about 40 degrees with a long spine,
// both feet lifted, knees bent (V-sit balance, no floor contact). Both dumbbells curl together toward the shoulders, palms
// up, the upper arms a little in front of the trunk so the dumbbells clear the dome; short squeeze, slow lower; the V-sit
// stays still. The buttocks rest on the dome (build/families/b8-45.js restOn on the dome's sphere). Bilateral.
const L = require('./lib');
const { V, r1, clone } = L;
const B = require('./families/b8-45');
const H = require('./families/hips');
const meta = require('./meta/dumbbell-biceps-curl-v-sit-on-bosu-ball.json');
const E = (k, d) => +(process.env[k] ?? d);
const LEAN = E('LEAN', 40), HIPF = E('HIPF', 92);
const st = L.POSES.standing({ stance: 9, toeOut: 0 }).pose; delete st.ik;
Object.assign(st.ch, { hip_r: { flex: HIPF, abd: 6, rot: 0 }, hip_l: { flex: HIPF, abd: 6, rot: 0 }, knee_r: { flex: E('KNEE', 85) }, knee_l: { flex: E('KNEE', 85) }, ankle_r: { dorsi: -15 }, ankle_l: { dorsi: -15 },
  spine_l5: { rot: 0, flex: 4, latFlex: 0 }, spine_t12: { rot: 0, flex: 2, latFlex: 0 }, spine_t6: { rot: 0, flex: 0, latFlex: 0 }, neck_c7: { rot: 0, flex: 10 }, head_c1: { rot: 0, flex: 8 }, sc_r: { protract: 0, elevate: 0 }, sc_l: { protract: 0, elevate: 0 } });
st.root.pos = [0, 60, 0]; st.root.rot = { pitch: LEAN };
const bosu = B.bosuProp(E('BX', -4)), sph = B.bosuSphere(bosu);
const base = B.restOn(st, [], sph, /^(buttock|pelvis|hamstring)_?/);
const BOT = { plane: E('BP', 10), elev: E('BE', 32), flex: 12, pron: 6 }, TOP = { plane: E('TP', 80), elev: E('TE', 34), flex: E('TF', 128), pron: 0 };
const { ex, poses, rep, Wb } = B.curlOn(meta, { base, BOT, TOP, props: [bosu] });
const sl = B.sphereLoop(ex, sph, { sides: ['r', 'l'] });
const set = H.setKin(ex);
set('Tempo', 'setup', `V-sit on the dome: trunk ≈${LEAN}° back from vertical, hips ≈${HIPF}°, feet ${r1(Math.min(Wb.ankle_r.p[1], Wb.toe_r.p[1]))} cm above the floor`); set('Tempo', 'peak', '1.2 s up, 0.3 s squeeze, 2.4 s down, 0.9 s at the bottom');
B.finish(ex, { pad: 4, extra: { rep, sl, bosu: bosu.center }, fails: [rep.body.d < 0 ? 'dumbbell into the body' : null, sl.body.d < -2 ? 'body into the dome' : null, sl.db < 0.5 ? 'dumbbell into the dome' : null].filter(Boolean) });
