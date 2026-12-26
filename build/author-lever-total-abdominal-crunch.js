// Machine Total Abdominal Crunch: seated ab crunch machine.
// Seated upright on the machine seat (gear-lever seated: feet flat on the floor, knees about 90 degrees) under a lever
// crunch arm (prop kind 'lever_machine', type chest_press re-fitted as in author-lever-lying-crunch.js: one lever, a pad on
// the upper chest with a handle each side). The trunk curls forward and down (lumbar and thoracic flexion, chin tucked,
// ribs toward the pelvis) while the pelvis stays on the seat; the lever follows the top of the sternum, its pivot put on
// the circle through the pad positions upright, half-way and curled. Hands on the handles beside the pad (right arm
// solved per key, left mirrored). Bilateral. Families gear-g3m.js, gear-lever.js, b3-chest.js.
const L = require('./lib');
const { V, r1, clone } = L;
const H = require('./families/hips');
const C = require('./families/eq-cable');
const CH = require('./families/b3-chest');
const EQ = require('./families/equip');
const GL = require('./families/gear-lever');
const G3 = require('./families/gear-g3m');
const B7 = require('./families/b7-01');
const meta = B7.metaFrom({
  id: 'lever-total-abdominal-crunch', name: 'Machine Total Abdominal Crunch', base: 'lever-lying-crunch',
  url: '',
  aliases: ['Seated ab crunch machine', 'Machine abdominal crunch', 'Seated lever crunch'],
  set: {
    'exercise.equipment': ['Seated abdominal crunch machine (seat, chest pad and handles on a lever)'],
    'exercise.safety.regressions': ['Lighter load.', 'Crunch on the floor.'],
    'camera.default': 'threeQuarter',
  },
  cues: ['Sit tall on the seat with the feet flat; the lever pad on the upper chest, hands on the handles beside it.', 'Breathe out and curl the trunk forward and down, ribs toward the pelvis, chin tucked.', 'Hold the crunch with the hips still on the seat.', 'Breathe in and uncurl slowly back to sitting tall.', 'Pause with light tension; keep the chin tucked.'],
  mistakes: [['Pulling with the arms', 'Let the abdominals curl the trunk; the hands only hold the handles.'], ['Hinging at the hips instead of curling', 'Round the spine, ribs toward the pelvis; the hips stay still.'], ['Neck cranked forward', 'Keep a fist of space under the chin.'], ['Snapping back up', 'Take about 2 s to uncurl.']],
  kin: [
    ['Trunk flexion', 'From sitting tall to the spine curled forward (clinical opinion)'],
    ['Pelvis', 'Pelvis stays on the seat; the movement is spinal flexion, not hip flexion (clinical opinion)'],
    ['Lever', 'The chest pad rides an arc about a pivot in front of the abdomen (machine design)'],
    ['Abdominal EMG', 'Crunch variations activate the rectus abdominis well; machine and loaded crunches allow progressive load (Escamilla 2006; Sarti 1996)', ['escamilla2006', 'sarti1996']],
    ['Tempo', 'About 1.3 s down and 2 s up (clinical opinion)'],
  ],
});

const N = 6, HZ = 22, PADT = 4;
const M0 = GL.machine('chest_press', { back: null, stack: null });
const st = GL.seated(M0, { feet: 'floor', knee: 90, stance: 16, footAhead: 6, lean: 0 }), contacts = st.contacts;
const flat = clone(st.pose); flat.ch.neck_c7 = { rot: 0, flex: 0 }; flat.ch.head_c1 = { rot: 0, flex: 4 };
const at = (f) => { const p = clone(flat); p.ch.spine_l5 = { rot: 0, latFlex: 0, flex: r1(12 * f) }; p.ch.spine_t12 = { rot: 0, latFlex: 0, flex: r1(24 * f) }; p.ch.spine_t6 = { rot: 0, latFlex: 0, flex: r1(18 * f) }; p.ch.neck_c7 = { rot: 0, flex: r1(4 + 16 * f) }; p.ch.head_c1 = { rot: 0, flex: r1(4 + 10 * f) }; return p; };
const Wf = L.fk(at(0), contacts), Wm = L.fk(at(0.5), contacts), Wc = L.fk(at(1), contacts);
// pad on the top of the sternum: the C7 point moved out of the chest along the trunk normal
const CHEST = ['chest', 'ribcage', 'pecs_r', 'pecs_l'];
const nrm = (W) => { const d = V.norm(V.sub(W.spine_t6.p, W.neck_c7.p)); return [-d[1], d[0], 0]; }; // out of the chest (lever +off: 90 deg counter-clockwise from C7 -> T6)
const sp = V.add(Wf.neck_c7.p, V.scale(V.sub(Wf.spine_t6.p, Wf.neck_c7.p), 0.36));
const depth = 30 - Math.min(...CHEST.map((id) => EQ.pointShape(Wf, V.add(sp, V.scale(nrm(Wf), 30)), id)));
const off = r1(depth + PADT / 2 + 2.9), follow = { grip: null, joints: ['neck_c7', 'spine_t6'], t: 0.36, off }; // grip: null overrides the chest_press preset's grip follow
const padAt = (W) => { const a = W.neck_c7.p, c = W.spine_t6.p, p = V.add(a, V.scale(V.sub(c, a), 0.36)), d = V.norm([c[0] - a[0], c[1] - a[1], 0]); return V.add(p, [-d[1] * off, d[0] * off, 0]); };
const P0 = padAt(Wc), Pm = padAt(Wm), P1 = padAt(Wf), cc = G3.circle3(P0, Pm, P1);
const mk = (range) => GL.machine('chest_press', { arms: 'single', pivot: [r1(cc[0]), r1(cc[1]), 0], end: [r1(P0[0]), r1(P0[1]), 0], armZ: HZ + 8, handleZ: HZ, endKind: 'handles', endSize: [10, 1.6], endRot: [0, 90, 0], follow, range, seat: M0.P.seat, back: null, load: 'stack', stack: null,
  armPads: [{ c: [r1(P0[0]), r1(P0[1]), 0], size: [10, PADT, 26] }], columns: [[r1(cc[0]), 34]] });
const M1 = mk([-179, 179]), A1 = r1(GL.angleOf(M1, Wf, "arm"));
const M = mk(G3.rangeOf(0, A1, 4));
// hands on the handles at each key (handle points from the lever angle the player will show)
const fs = Array.from({ length: N + 1 }, (_, i) => i / N);
const bodies = fs.map((f) => at(1 - f)); // path order: f = 0 curled ... 1 upright
const keys = bodies.map((p) => { const W = L.fk(p, contacts), a = GL.angleOf(M, W, 'arm'), e = GL.endAt(M, 'arm', a); return { grip: [e[0], e[1], HZ], axis: V.norm(V.sub(GL.endAt(M, 'arm', a + 1), e)).map((v, i) => (i === 2 ? 0 : v)).map((v) => v) }; });
const arms = keys.map((k, i) => { const q = C.armR(bodies[i], contacts, { grip: k.grip, axis: [1, 0, 0], palm: [0, 0, -1], wPalm: 0.5, guess: { plane: 40, elev: 60, axial: 0, pron: 90, flex: 110 } }); return { f: fs[i], pose: C.mirrorArm(CH.strip(q)), err: q.__err.grip }; });
const { poses, keyframes } = CH.repKeys(arms, CH.phaseT(meta), null);
const ex = H.module_(meta, contacts, poses, keyframes);
ex.props = [M.prop, ...GL.handProps()];
const rep = GL.track(ex, M, { planted: ['leg_r', 'leg_l'], skip: /^(hand|thumb|forearm)_/ });
GL.gate('lever-total-abdominal-crunch', rep, { maxOffArc: 0.8, minClear: -1.5 });
C.limits(ex.poses);
const set = H.setKin(ex), d = G3.deg, tf = (W) => V.angle(V.sub(W.neck_c7.p, W.pelvis.p), V.sub(Wf.neck_c7.p, Wf.pelvis.p));
set('Trunk flexion', 'setup', 'Sitting tall'); set('Trunk flexion', 'peak', `Trunk curled ${d(tf(Wc))} forward`);
set('Pelvis', 'setup', 'On the seat, feet flat'); set('Pelvis', 'peak', 'Unchanged');
set('Lever', 'setup', `Pivot ${r1(cc[2])} cm from the chest pad`); set('Lever', 'peak', `Lever turns ${Math.abs(A1)}°; pad within ${rep.arms.arm.offArc} cm of the sternum`);
set('Tempo', 'setup', 'Pause 0.5 s sitting tall'); set('Tempo', 'peak', '1.3 s down, 0.5 s hold, 2 s up');
G3.fillDash(ex);
console.log(`Machine Total Abdominal Crunch: wrote ${L.write(ex)}\n  pivot ${M.P.pivot} r ${r1(cc[2])} A1 ${A1} grip ${Math.max(...arms.map((a) => a.err))}\n  ${JSON.stringify({ floor: rep.floor, slide: rep.slide, arms: rep.arms, clear: rep.clear })}`);
