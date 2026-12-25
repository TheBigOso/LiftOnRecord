// Machine Cross Alternating Lat Pulldown (VERSION 2): the
// frontal-plane lever pulldown of author-lever-cross-lat-pulldown.js (seated, thighs under the roller, each arm on a
// fore-aft axle above and outside its shoulder; handles start high and close together over the head) worked one arm at a
// time, alternating: the right handle is pulled down and out to beside the shoulder and returned while the left arm
// stays long overhead holding its handle, then the left arm does the same. Palms forward. The right arm is solved on its
// arc (sequential keys) and the left arm is its mirror. Family build/families/gear-g3m.js (frontal helpers).
const L = require('./lib');
const { V, r1, clone } = L;
const H = require('./families/hips');
const C = require('./families/eq-cable');
const CH = require('./families/b3-chest');
const GL = require('./families/gear-lever');
const G3 = require('./families/gear-g3m');
const B7 = require('./families/b7-01');
const base0 = require('./meta/lever-cross-lat-pulldown.json');
const PH = [['setup', 'Hands crossed overhead', 0, 0.5, 'natural'], ['pullR', 'Right arm pulls down and out', 0.5, 1.8, 'exhale'], ['squeezeR', 'Squeeze (right)', 1.8, 2.1, 'hold'], ['returnR', 'Right handle back up and in', 2.1, 3.9, 'inhale'],
  ['pullL', 'Left arm pulls down and out', 3.9, 5.2, 'exhale'], ['squeezeL', 'Squeeze (left)', 5.2, 5.5, 'hold'], ['returnL', 'Left handle back up and in', 5.5, 7.3, 'inhale'], ['reset', 'Stretch', 7.3, 7.8, 'natural']];
const D = 7.8, BB = [0, 0.5, 1.8, 2.2, 4.2, 4.7];
const meta = B7.metaFrom({
  id: 'lever-cross-alternating-lat-pulldown-version-2', name: 'Machine Cross Alternating Lat Pulldown (VERSION 2)', base: 'lever-cross-lat-pulldown',
  url: '',
  aliases: ['Alternating iso-lateral crossover pulldown', 'Alternating frontal-plane lever pulldown', 'One-arm-at-a-time converging lat pulldown'],
  set: {
    'exercise.laterality': 'Bilateral, alternating',
    'exercise.prescription.tempo': '1.3-0.3-1.8 per arm, arms alternating (pull-squeeze-return, seconds)',
    'exercise.prescription.reps': '8-12 per arm',
    timeline: { duration: D, fps: 60, loop: true, interpolation: 'monotoneCubic', phases: PH.map(([id, label, start, end, breath], i) => ({ id, label, start, end, breath, cue: `c${i + 1}` })) },
    activation: B7.altActivation(base0.activation, BB, [0, 0.5, 1.8, 2.1, 3.9, 3.9], [3.4, 3.9, 5.2, 5.5, 7.3, 7.3], D),
    'exercise.cues': [
      { id: 'c1', phase: 'setup', text: 'Sit with the thighs under the roller; reach up and take both handles, which start high and close together over the head, palms forward.' },
      { id: 'c2', phase: 'pullR', text: 'Breathe out and pull the right handle down and out to the side on its arc, elbow driving down toward the hip; the left arm stays long overhead.' },
      { id: 'c3', phase: 'squeezeR', text: 'Squeeze with the right hand beside the shoulder, shoulder blade down; trunk stays square.' },
      { id: 'c4', phase: 'returnR', text: 'Breathe in and let the right handle swing back up and in over the head.' },
      { id: 'c5', phase: 'pullL', text: 'Breathe out and pull the left handle down and out while the right arm stays long overhead.' },
      { id: 'c6', phase: 'squeezeL', text: 'Squeeze with the left hand beside the shoulder; no leaning toward the working side.' },
      { id: 'c7', phase: 'returnL', text: 'Breathe in and let the left handle swing back up and in.' },
      { id: 'c8', phase: 'reset', text: 'Let the lats stretch with both arms long overhead, shoulders not shrugged.' },
    ],
    guides: [],
  },
  extraKin: [['Alternation', 'One arm works while the other holds its handle overhead; the trunk stays square (clinical opinion)', []]],
});
const st = GL.seated(GL.machine('pulldown'), { feet: 'floor', knee: 90, stance: 16, footAhead: 6 });
const base = clone(st.pose);
base.ch.neck_c7 = { rot: 0, flex: 0 }; base.ch.head_c1 = { rot: 0, flex: 2 };
const W0 = L.fk(base, st.contacts), S = W0.shoulder_r.p;
const X = r1(S[0] + 5), G0 = [X, r1(S[1] + 1), r1(S[2] + 29)], G1 = [X, r1(S[1] + 53), 14];
const piv = G3.frPivotThrough(G0, G1, 140, 1);
const rollerY = r1(Math.max(W0.knee_r.p[1], W0.hip_r.p[1]) + 8.5 + 5.5);
const mk = (range) => G3.fmachine({ pivot: piv, end: G0, endKind: 'handles', endSize: [14, 1.8], endRot: [0, 0, 0], follow: { grip: 'handle' }, range,
  seat: { x: -8, y: 46, d: 40, w: 38, t: 8 }, pads: [{ c: [r1(W0.knee_r.p[0] - 10), rollerY, 0], size: [44, 11], kind: 'roller', post: true }], frame: { x: r1(S[0] - 30) }, stack: { x: r1(S[0] - 45), z: 0, h: 120 } });
const M1 = mk([-179, 179]), A1 = r1(G3.FG.frAngle(M1.P, G3.FG.frArms[0], G1));
const M = mk(G3.rangeOf(0, A1, 5));
const NK = 14, angs = Array.from({ length: NK + 1 }, (_, i) => r1((A1 * i) / NK));
const axisAt = (a) => { const t = (a * Math.PI) / 180; return [0, -Math.sin(t), Math.cos(t)]; };
const d0 = V.norm([0.08, -0.55, 0.83]), d1 = V.norm(V.add(V.norm(V.sub(G1, S)), [0.05, 0, 0.45]));
const keys = angs.map((a, i) => ({ grip: G3.frEnd(M, 'r', a), axis: axisAt(a), elbow: V.add(S, V.scale(CH.slerpV(d0, d1, i / NK), L.UA)) }));
const arms = G3.armOnPath(base, st.contacts, keys, { palm: [1, 0, 0], wPalm: 0.2, wElbow: 1.2, consistent: true, g0: { plane: 0, elev: 45, axial: 0, pron: 90, flex: 115 } });
const top = CH.strip(arms[NK]);
const J = ['shoulder', 'elbow', 'wrist'];
const rightWork = (p) => { const q = C.mirrorArm(clone(top)); for (const j of J) q.ch[`${j}_r`] = clone(p.ch[`${j}_r`]); return q; };
const leftWork = (p) => { const q = C.mirrorArm(CH.strip(clone(p))); for (const j of J) q.ch[`${j}_r`] = clone(top.ch[`${j}_r`]); return q; };
const poses = { top: C.mirrorArm(clone(top)) }, keyframes = [{ t: 0, pose: 'top' }, { t: 0.5, pose: 'top' }];
const rep1 = (side, t0, tb, tp, tr) => {
  const mkp = side === 'r' ? rightWork : leftWork;
  for (let i = NK - 1; i >= 1; i--) { const nm = `${side}d${NK - i}`; poses[nm] = mkp(arms[i]); keyframes.push({ t: +(t0 + ((tb - t0) * (NK - i)) / NK).toFixed(3), pose: nm }); }
  poses[`${side}bot`] = mkp(arms[0]); keyframes.push({ t: tb, pose: `${side}bot` }, { t: tp, pose: `${side}bot` });
  for (let i = 1; i <= NK - 1; i++) { const nm = `${side}u${i}`; poses[nm] = mkp(arms[i]); keyframes.push({ t: +(tp + ((tr - tp) * i) / NK).toFixed(3), pose: nm }); }
  keyframes.push({ t: tr, pose: 'top' });
};
rep1('r', 0.5, 1.8, 2.1, 3.9); rep1('l', 3.9, 5.2, 5.5, 7.3); keyframes.push({ t: D, pose: 'top' });
const ex = H.module_(meta, st.contacts, poses, keyframes);
ex.props = [M.prop, ...GL.handProps()];
const rep = G3.frTrack(ex, M, { planted: ['leg_r', 'leg_l'] });
GL.gate('lever-cross-alternating-lat-pulldown-version-2', rep, { maxOffArc: 0.8 });
C.limits(ex.poses);
const Wt = L.fk(poses.top, st.contacts), Wb = L.fk(poses.rbot, st.contacts), set = H.setKin(ex), d = G3.deg;
set('Elbow flexion', 'setup', `${d(C.elbowAng(Wt))} with the hands overhead`); set('Elbow flexion', 'peak', `${d(C.elbowAng(Wb))} with the working hand beside the shoulder`);
set('Shoulder adduction', 'setup', `Hands ${r1(2 * G1[2])} cm apart overhead`); set('Shoulder adduction', 'peak', `Working hand ${r1(G0[2])} cm out from the midline beside the shoulder`);
set('Grip', 'setup', 'Palms forward on horizontal handles'); set('Grip', 'peak', 'Handles tilt with the arms');
set('Lever', 'setup', `Axles ${r1(piv[1] - S[1])} cm above and ${r1(piv[2] - S[2])} cm outside the shoulders`); set('Lever', 'peak', `Each arm swings ${Math.abs(A1)}° in turn; hands within ${Math.max(rep.arms.arm_r.offArc, rep.arms.arm_l.offArc)} cm of the arc`);
set('Alternation', 'setup', 'Both arms long overhead'); set('Alternation', 'peak', 'Right rep, then left rep; the resting arm holds its handle overhead');
set('Tempo', 'setup', 'Pause 0.5 s with the arms long'); set('Tempo', 'peak', 'Each arm: 1.3 s down, 0.3 s squeeze, 1.8 s up');
G3.fillDash(ex);
console.log(`Machine Cross Alternating Lat Pulldown (VERSION 2): wrote ${L.write(ex)}\n  pivot ${piv} A1 ${A1} grip ${arms.worstGrip}\n  ${JSON.stringify({ floor: rep.floor, slide: rep.slide, arms: rep.arms, clear: rep.clear })}`);
