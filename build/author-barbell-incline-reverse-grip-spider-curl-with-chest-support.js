// Barbell Incline Reverse grip Spider Curl with Chest Support:
// back pad set low (30 degrees); lying chest-down high on the pad so the shoulders sit at the
// top edge, balls of the feet planted behind the bench (b4-curls2.js chestOnPad, the dumbbell spider curl setup). A
// barbell held overhand (palms down / back, right thumb in), 42 cm between the handle points; the upper arms hang straight
// down in front of the pad's top edge and stay still while the forearms curl the bar up toward the face; short squeeze,
// slow lower. b8-41.js buildCurlW8 (b6-02.js buildCurlW with denser keys) on the chest-on-pad base (pronated grip,
// elbow pinned). Bilateral.
const L = require('./lib');
const { r1, clone } = L;
const K = require('./families/b4-curls2');
const B3 = require('./families/b3-back');
const W6 = require('./families/b6-02');
const meta = require('./meta/barbell-incline-reverse-grip-spider-curl-with-chest-support.json');
const ENV = (k, d) => +(process.env[k] ?? d);
const ANG = 30, GW = ENV('GW', 42), A1 = ENV('A1', 125), HO = ENV('HO', 2);
const P = K.chestOnPad({ ang: ANG, along: ENV('SA', 34), foot: [ENV('FX', -28), 24], neck: -18, head: -18 });
const contacts = P.contacts, base = clone(P.body);
for (const s of ['r', 'l']) base.ch[`sc_${s}`] = { protract: 4, elevate: 0 };
const W0 = L.fk(base, contacts), S = W0.shoulder_r.p, UA = L.V.len(L.rig.byId.elbow_r.offset);
const E = [S[0] + ENV('HX', 0.5), S[1] - Math.sqrt(UA * UA - HO * HO - 0.25), S[2] + HO];
require('./families/b8-41').buildCurlW8(meta, { FS: [0, 0.06, 0.12, 0.2, 0.3, 0.4, 0.5, 0.6, 0.7, 0.8, 0.9, 1],
  base, contacts, E, a1: A1, gw: GW, under: false, a0: ENV('A0', 8), plateD: 32, props: [P.bench.prop], fixed: ['pelvis', 'ankle_r', 'ankle_l'], name: 'Barbell Incline Reverse Grip Spider Curl',
  tempo: ['Arms hanging 0.6 s', '1.2 s up, 0.3 s squeeze, 2.4 s down, 0.9 s at the bottom'],
  rows: (set, { Wb }) => {
    set('Bench angle', 'setup', `${ANG}° back pad (80 cm), seat 45 cm`); set('Bench angle', 'peak', `Trunk ≈${Math.round(90 - B3.trunkLean(Wb))}° above horizontal, along the pad`);
    set('Chest on the pad', 'setup', `Chest on the pad; shoulders ${r1(P.along(Wb, 'shoulder_r') - P.PAD)} cm from the top edge; overhand grip, ${GW} cm between the handle points`); set('Chest on the pad', 'peak', 'Unchanged (the trunk does not move)');
    const tf = B3.trunkLean(Wb); meta.__tf = tf;
  },
  checks: (sw) => [[sw.slide <= 0.05 && sw.drift <= 0.05, 'pelvis or feet drift']],
});
