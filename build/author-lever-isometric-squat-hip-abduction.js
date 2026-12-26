// Machine Isometric Squat Hip Abduction:
// the "hover" abduction on the seated hip abduction machine (prop kind
// 'lever_machine', type hip_abduction: two lever arms on vertical axles under the hips, pads on the outside of the knees,
// footrests on the arms). The athlete lifts the hips a few centimetres off the seat and holds that half-squat (knees about
// 90 degrees, trunk leaning forward about 35 degrees with a flat back, hands on the bar in front of the knees) as an
// isometric squat, the weight through the feet on the footrests, while both thighs press out to about 35 degrees, hold, and
// close under control. Built from author-lever-glute-abductors-press.js (same machine fit and keys) with the whole body
// raised 8 cm above the seat (the footrests, pads and hand bar are fitted to the raised body). Bilateral.
// Family build/families/b8-29.js.
const L = require('./lib');
const { V, r1, clone } = L;
const H = require('./families/hips');
const C = require('./families/eq-cable');
const EQ = require('./families/equip');
const GL = require('./families/gear-lever');
const B8 = require('./families/b8-29');
const meta = B8.meta('lever-glute-abductors-press', {
  id: 'lever-isometric-squat-hip-abduction', name: 'Machine Isometric Squat Hip Abduction', url: '',
  aliases: ['Hover hip abduction machine', 'Hip abduction machine, hips off the seat', 'Squat-hold machine abduction'],
  exercise: { difficulty: 'Intermediate', secondaryBodyParts: ['Thighs (quadriceps, isometric)', 'Gluteus maximus'] },
  cues: [
    'Sit on the hip abduction machine with the pads outside the knees and the feet on the footrests; hold the bar in front. Lean forward with a flat back and lift the hips just off the seat into a half squat.',
    'Holding the squat, press both knees out against the pads.',
    'Hold the open position for a moment; the hips stay off the seat.',
    'Let the knees come back in under control without sitting down.',
    'Pause with the knees together, still hovering, then press again.',
  ],
  mistakes: [['Sitting back down between reps', 'Keep the hips just off the seat for the whole set.'], ['Rounding the back', 'Lean from the hips with a flat back.'], ['Pushing up with the arms', 'Use the bar for balance only; the legs hold the squat.'], ['Letting the pads slam shut', 'Close the knees slowly.']],
});
meta.exercise.muscles.stabilizer = [...new Set([...(meta.exercise.muscles.stabilizer || []), 'quads_r', 'quads_l'])];
for (const s of ['r', 'l']) if (!meta.activation[`quads_${s}`]) meta.activation[`quads_${s}`] = [[0, 0.45], [meta.timeline.duration, 0.45]];
meta.exercise.muscleNotes = Object.assign({}, meta.exercise.muscleNotes, { quads_r: 'Hold the half squat off the seat (isometric).', quads_l: 'Hold the half squat off the seat (isometric).' });
meta.exercise.kinematics.splice(2, 0, { measure: 'Hips off the seat', setup: '', peak: '', norm: 'A small lift off the seat turns the abduction into a squat hold (common coaching)', sources: [] });
require('fs').writeFileSync(require('path').join(__dirname, 'meta/lever-isometric-squat-hip-abduction.json'), JSON.stringify(require('./clean-meta')(meta), null, 1));
const HOVER = +(process.env.HOVER ?? 8);

const ABD0 = 2, ABD1 = 35, PAD_T = 5, LEAN = 35;
// 1) seat on the default machine, knees 90, thighs level
const M0 = GL.machine('hip_abduction', { back: null });
const st = GL.seated(M0, { knee: 90, dorsi: 0, thighRise: 0, abd: ABD0, lean: -LEAN });
const base = clone(st.pose);
base.ch.hip_r.rot = 0; base.ch.hip_l = clone(base.ch.hip_r);
base.ch.neck_c7 = { rot: 0, flex: -10 }; base.ch.head_c1 = { rot: 0, flex: -8 }; // eyes ahead, neck in line
base.root.pos = [base.root.pos[0], r1(base.root.pos[1] + HOVER), base.root.pos[2]];
const W0 = L.fk(base);
// 2) hands on a cross bar in front of the knees (palms down)
const G = [r1(W0.knee_r.p[0] + 27), r1(W0.knee_r.p[1] + 36), 14];
const armed = C.armR(base, [], { grip: G, axis: [0, 0, 1], palm: [0, -1, 0], wPalm: 0.5, guess: { plane: 80, elev: 50, axial: 0, pron: 90, flex: 40 } });
C.mirrorArm(armed); delete armed.__err;
const Wa = L.fk(armed), grip = EQ.gripPoint(Wa, 'r').p;
// 3) the machine fitted to the athlete: axles under the hip joints, knee pads touching the outside of the knees, a
// footrest under each foot (carried by the arm), side handles where the hands are
const hip = Wa.hip_r.p, kn = Wa.knee_r.p;
const kneeOut = r1(-Math.min(...['thigh_r', 'shank_r', 'quad_r'].map((id) => EQ.pointShape(Wa, V.add(kn, [0, 0, 20]), id) - 20)) + PAD_T / 2 + 0.3); // knee half-width + half the pad
const dir = V.norm([kn[0] - hip[0], 0, kn[2] - hip[2]]), padC = V.add(kn, V.scale([-dir[2], 0, dir[0]], kneeOut));
const footY = r1(H.bottomOf(Wa, 'foot_r')), foot = Wa.ankle_r.p;
const M = GL.machine('hip_abduction', {
  pivot: [r1(hip[0]), 0, r1(hip[2])], end: padC.map(r1), armY: r1(footY - 6), follow: { joints: ['hip_r', 'knee_r'], t: 1, off: kneeOut }, range: [-50, 8],
  endSize: [22, 20, PAD_T], armPads: [{ c: [r1(foot[0] + 4), r1(footY - 1.5), r1(foot[2])], size: [26, 3, 12] }],
  back: null, pads: [{ c: [r1(grip[0]), r1(grip[1]), 0], size: [2 * r1(grip[2]) + 20, 1.6], kind: 'bar', rot: [0, 0, 0] }, { c: [r1(grip[0] + 4), r1(grip[1] / 2), r1(grip[2] + 14)], size: [4, r1(grip[1]), 4], kind: 'box' }, { c: [r1(grip[0] + 4), r1(grip[1] / 2), -r1(grip[2] + 14)], size: [4, r1(grip[1]), 4], kind: 'box' }],
});
// 4) keys: hip abduction only
const at = (a) => { const p = clone(armed); p.ch.hip_r.abd = a; p.ch.hip_l.abd = a; return p; };
const poses = { closed: at(ABD0), open: at(ABD1) };
const keyframes = [{ t: 0, pose: 'closed' }, { t: 0.5, pose: 'closed' }, { t: 1.7, pose: 'open' }, { t: 2.3, pose: 'open' }, { t: 4.6, pose: 'closed' }, { t: 5.0, pose: 'closed' }];
const ex = H.module_(meta, [], poses, keyframes);
ex.props = [M.prop, ...GL.handProps()];
// 5) checks: pads stay on the knees and under the feet (off-arc, clearance), seat / back, joint limits, floor
const rep = GL.track(ex, M, { partSkip: { seat: /^(hand|thumb|forearm)_/, pad1: /^(hand|thumb)_/, pad2: /^(hand|thumb)_/, 'arm_r:pad0:end': /^(hand|thumb)_/, 'arm_l:pad0:end': /^(hand|thumb)_/ } });
GL.gate(meta.exercise.id, rep, { maxOffArc: 0.6 });
C.limits(ex.poses);
const Wc = L.fk(poses.closed), Wo = L.fk(poses.open), set = H.setKin(ex), d = (v) => `≈${Math.round(v)}°`;
const kneeGap = (W) => r1(W.knee_r.p[2] - W.knee_l.p[2]);
set('Hip abduction', 'setup', `${d(ABD0)} each side, knees ${kneeGap(Wc)} cm apart`); set('Hip abduction', 'peak', `${d(ABD1)} each side, knees ${kneeGap(Wo)} cm apart`);
set('Hip flexion', 'setup', `${d(armed.ch.hip_r.flex)} (trunk leaning ${LEAN}° forward), knees ${d(H.kneeOf(Wc, 'r'))}`);
set('Hips off the seat', 'setup', `Buttocks ${r1(Math.min(H.bottomOf(Wc, 'buttock_r'), H.bottomOf(Wc, 'buttock_l')) - (M.P.seat.y))} cm above the seat`); set('Hips off the seat', 'peak', 'Held for the whole set'); set('Hip flexion', 'peak', 'Unchanged');
set('Lever', 'setup', `Axles under the hips (${M.P.pivot[0]}, ±${M.P.pivot[2]} cm)`); set('Lever', 'peak', `Arms turn ${-rep.arms.arm_r.range[0]}°; pads within ${rep.arms.arm_r.offArc} cm of the knees' arc`);
set('Muscles', 'setup', '–'); set('Muscles', 'peak', 'Gluteus medius and upper gluteus maximus working hardest at the open position (illustrative)');
set('Tempo', 'setup', 'Pause 0.5 s with the knees together'); set('Tempo', 'peak', '1.2 s out, 0.6 s hold, 2.3 s back');
console.log(`Machine Isometric Squat Hip Abduction: wrote ${L.write(ex)}\n  fit ${JSON.stringify(st.fit)} pivot ${M.P.pivot} end ${M.P.end} kneeOut ${kneeOut}\n  ${JSON.stringify({ floor: rep.floor, arms: rep.arms, clear: rep.clear })}`);
