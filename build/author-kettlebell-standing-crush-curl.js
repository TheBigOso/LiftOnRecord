// Kettlebell Standing Crush Curl:
// standing tall, feet hip width, one kettlebell squeezed between the
// flat palms by the bell (handle up at the start, fingers pointing down), arms long in front of the hips, elbows by the
// sides. Keep crushing the bell together and curl it up to the upper chest with the elbows fixed (the bell turns with the
// forearms), squeeze at the top, lower slowly to long arms. Both feet planted. Bilateral. Both hands are solved around a
// common centre on an arc about the elbows (b7-10 twoHands: palms facing each other, fingers along the forearm), and the
// bell is a free kettlebell fixed in the right wrist's frame between the palms (src/gear/b7-09-kbfree.js, hold 'joint';
// build/families/b8-11.js), so it rotates with the hands.
const L = require('./lib');
const { V, Q, r1, clone } = L;
const B = require('./families/b8-11');
const T = B.T, EQ = B.EQ;
const meta = B.meta('dumbbell-hammer-curl', {
  id: 'kettlebell-standing-crush-curl', name: 'Kettlebell Standing Crush Curl',
  aliases: ['Kettlebell crush curl', 'Kettlebell squeeze curl', 'Standing kettlebell bell-squeeze curl'],
  exercise: { equipment: ['Kettlebell'], bodyPart: 'Upper arms (biceps)', secondaryBodyParts: ['Chest (squeeze)', 'Forearms'] },
  cues: ['Stand tall and squeeze one kettlebell between flat palms by the bell, arms long in front of the hips, elbows by your sides.',
    'Breathe out and curl the bell up to the upper chest, crushing it together the whole way.',
    'Squeeze hard at the top; elbows stay by your sides.',
    'Breathe in and lower slowly to long arms, still crushing the bell.',
    'Arms long, repeat.'],
  mistakes: [['Letting the squeeze go slack', 'Press the palms together hard the whole set; the bell must not slip.'], ['Elbows drifting forward', 'Keep the elbows by the sides; only the forearms move.'], ['Swinging the trunk', 'Stand tall, glutes tight, use a lighter bell.'], ['Shrugging at the top', 'Shoulders down and back.']],
  safety: { cautions: ['Use a light kettlebell you can squeeze securely; a slipping bell can land on the feet.', 'Stop if sharp elbow or wrist pain occurs.'], regressions: ['Kettlebell hammer curl.', 'Lighter bell.'], progressions: ['Heavier bell.', 'Slow 3 s lowering.'] },
  muscles: { target: ['biceps_r', 'biceps_l', 'forearm_flexors_r', 'forearm_flexors_l'], synergist: ['pec_r', 'pec_l', 'forearm_extensors_r', 'forearm_extensors_l'], stabilizer: ['ant_deltoid_r', 'ant_deltoid_l', 'core'] },
  activation: B.act({ biceps_r: [0.2, 0.8, [[0.7, 2.1]]], biceps_l: [0.2, 0.8, [[0.7, 2.1]]], forearm_flexors_r: [0.45, 0.65, [[0.6, 4.5]]], forearm_flexors_l: [0.45, 0.65, [[0.6, 4.5]]], pec_r: [0.35, 0.5, [[0.6, 4.5]]], pec_l: [0.35, 0.5, [[0.6, 4.5]]],
    forearm_extensors_r: [0.2, 0.35, [[0.7, 2.1]]], forearm_extensors_l: [0.2, 0.35, [[0.7, 2.1]]], ant_deltoid_r: [0.15, 0.3, [[1.2, 2.3]]], ant_deltoid_l: [0.15, 0.3, [[1.2, 2.3]]], core: [0.2, 0.3, [[0.6, 4.5]]] }, 5.4),
  guides: [{ id: 'handPath', kind: 'path', joint: 'wrist_r', from: 0.6, to: 1.8, label: 'Bell curls up on an arc' }, { id: 'elbowAngle', kind: 'jointAngle', joint: 'elbow_r', normBand: [30, 140], label: 'Elbow bends through a full range' }],
  kinematics: [['Elbow flexion (forearm to upper arm)', 'Full range, about 10-130 degrees (clinical opinion)'], ['Palm squeeze', 'Palms pressed flat against the bell the whole set (clinical opinion)'], ['Upper arm from the trunk line (sagittal)', 'Elbows stay by the sides (clinical opinion)'], ['Tempo', 'About 1.2 s up and 2.4 s down (clinical opinion)']],
});
const st = L.POSES.standing({ stance: 10, toeOut: 6 });
const base = clone(st.pose); base.ch.sc_r = { protract: 6, elevate: 0 }; base.ch.sc_l = { protract: 6, elevate: 0 };
const W0 = L.fk(base, st.contacts), S = W0.shoulder_r.p;
const GW = +(process.env.GW ?? 25), RAD = +(process.env.RAD ?? 30.5);
const E = V.add(S, [+(process.env.EX ?? 5), -L.UA + 1, -5]); // elbow by the side, a little forward
const D2R = Math.PI / 180;
const key = (a, state) => {
  const c = [E[0] + RAD * Math.sin(a * D2R), E[1] - RAD * Math.cos(a * D2R), 0];
  const fing = [Math.sin(a * D2R), -Math.cos(a * D2R), 0];
  return T.twoHands(base, c, { w: GW, fingers: fing, elbow: E, wF: 2, state, contacts: st.contacts });
};
const ANG = { a0: +(process.env.A0 ?? 40), a1: 62, a2: 88, a3: 114, top: +(process.env.A4 ?? 135) };
const poses = {}, state = {};
for (const [n, a] of Object.entries(ANG)) poses[n] = key(a, state);
poses.topHold = key(ANG.top + 3, state);
for (const n in poses) poses[n].ik = clone(st.pose.ik);
// bell in the right wrist's frame: centre midway between the two palm grip points; handle 14.8 cm above it along the hand
const Wk = L.fk(poses.a2, st.contacts), gR = EQ.gripPoint(Wk, 'r').p, gL = EQ.gripPoint(Wk, 'l').p, ctr = V.scale(V.add(gR, gL), 0.5);
const drop = 6 + EQ.KB.bell * 0.42, handle = V.add(ctr, V.scale(Q.rot(Wk.wrist_r.q, [0, 1, 0]), drop));
const off = Q.rot(Q.conj(Wk.wrist_r.q), V.sub(handle, Wk.wrist_r.p)).map((v) => r1(v * 10) / 10);
const P = { free: true, hold: 'joint', joint: 'wrist_r', offset: off };
const keyframes = B.keysFrom([[0, 'a0'], [0.6, 'a0'], [0.95, 'a1'], [1.3, 'a2'], [1.55, 'a3'], [1.8, 'top'], [1.95, 'topHold'], [2.1, 'top'], [2.8, 'a3'], [3.4, 'a2'], [3.95, 'a1'], [4.5, 'a0'], [5.4, 'a0']]);
const ex = T.finishRef(T.modOf(meta, st.contacts, poses, keyframes, [B.D.kbFree('kb', { hold: 'joint', joint: 'wrist_r', offset: off })]));
// the bell must stay between the palms: its centre's distance to each grip point about GW/2 in every key
const gap = Object.values(poses).map((p) => { const W = L.fk(p, st.contacts), k = B.D.freeBellAt(W, P); return [V.len(V.sub(k.c, EQ.gripPoint(W, 'r').p)), V.len(V.sub(k.c, EQ.gripPoint(W, 'l').p))]; }).flat();
const set = T.setKin(ex), Wb = L.fk(poses.a0, st.contacts), Wt = L.fk(poses.top, st.contacts);
const elb = (W) => Math.round(180 - V.angle(V.sub(W.shoulder_r.p, W.elbow_r.p), V.sub(W.wrist_r.p, W.elbow_r.p)));
const ua = (W) => Math.round(V.angle(V.sub(W.elbow_r.p, W.shoulder_r.p), V.sub(W.pelvis.p, W.neck_c7.p)));
set('Elbow flexion', 'setup', `≈${elb(Wb)}°`); set('Elbow flexion', 'peak', `≈${elb(Wt)}°`);
set('Palm squeeze', 'setup', `Palms ${GW} cm apart on the bell`); set('Palm squeeze', 'peak', `Unchanged (bell centre ${r1(Math.min(...gap))}-${r1(Math.max(...gap))} cm from each grip point)`);
set('Upper arm', 'setup', `≈${ua(Wb)}° from the trunk line`); set('Upper arm', 'peak', `≈${ua(Wt)}° at the top`);
set('Tempo', 'setup', 'Arms long 0.6 s'); set('Tempo', 'peak', '1.2 s up, 0.3 s squeeze, 2.4 s down, 0.9 s reset');
console.log(`  offset ${off} gap ${r1(Math.min(...gap))}-${r1(Math.max(...gap))} err ${JSON.stringify(state.err)}`);
const bad = [Math.max(...gap) - Math.min(...gap) > 2 && 'bell drifts off the palms', state.err > 2 && `hand solve error ${state.err}`];
B.done(ex, 'Kettlebell Standing Crush Curl', { planted: ['leg_r', 'leg_l'], kbs: [{ free: P, skip: /^(hand|thumb|forearm)_/ }], extra: bad }, { name: 'trunkFlexion', pad: 4 });
