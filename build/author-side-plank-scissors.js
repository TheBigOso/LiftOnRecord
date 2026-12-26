// Side Plank Scissors: forearm side
// plank on the right side (the player mirrors), right elbow under the shoulder, legs straight and stacked. The hips lift
// into one straight line; holding it, the top (left) leg lifts a little (hip abduction) and scissors forward and back
// twice with a straight knee, then returns onto the bottom leg and the hips lower. Contacts: right forearm (wrist IK target,
// elbow kept on its mat point by the root solve) and both feet; the top foot's contact is released (weight 0, channels
// set) while the leg moves. Built on the b7-38 side plank engine (as author-side-plank-leg-lift.js).
const F = require('./families/b7-38');
const { L, V, r1, clone } = F;
const M = require('./families/b8-65');

const ID = 'side-plank-scissors';
const ph = { setup: 0.8, lift: 2.0, open: 2.6, f1: 3.3, b1: 4.0, f2: 4.7, b2: 5.4, close: 6.0, down: 7.0, rest: 7.6 };
const meta = M.meta({
  id: ID, name: 'Side Plank Scissors', url: '',
  aliases: ['Side plank scissor kicks', 'Side plank leg swing', 'Side plank with front-back leg scissor'], bodyPart: 'Waist', secondary: ['Hips', 'Thighs'],
  equipment: ['Body weight', 'Mat'], difficulty: 'Intermediate', mechanics: 'Compound (isometric side plank with hip flexion and extension of the top leg)', plane: 'Multiplanar',
  laterality: 'Unilateral (authored on the right forearm, top leg scissors)', side: 'right', camera: 'threeQuarter', planted: ['arm_r', 'leg_r', 'leg_l'], measure: 'rootTravel',
  muscles: { target: ['obliques_r', 'glute_med_r', 'glute_med_l'], synergist: ['obliques_l', 'core', 'hip_flexors_l', 'glute_max_l', 'spinal_extensors_r'], stabilizer: ['serratus_r', 'ant_deltoid_r', 'post_deltoid_r', 'lats_r', 'adductors_r', 'quads_r', 'quads_l'] },
  notes: { obliques_r: 'Hold the hips up off the mat.', glute_med_r: 'Bottom-side glute holds the pelvis up.', glute_med_l: 'Holds the top leg up while it swings.', obliques_l: 'Help keep the trunk from rolling.', core: 'Stops the trunk rocking as the leg swings.', hip_flexors_l: 'Swing the top leg forward.', glute_max_l: 'Swings the top leg back.', serratus_r: 'Holds the support shoulder blade on the ribs.', adductors_r: 'Help hold the bottom leg in line.' },
  kin: [['Body line (frontal plane)', 'Head, trunk, hips and feet in one straight line (clinical opinion)'], ['Support', 'Elbow under the shoulder, forearm on the mat (clinical opinion)'], ['Top leg', 'Lifted a little, straight knee, swings forward and back without the hips rolling (clinical opinion)'], ['Tempo', 'Slow, controlled swings (clinical opinion)']],
  sources: [],
  breathing: ['Breathe steadily through the swings; exhale as the hips lift.', 'About 0.7 s per swing'],
  rx: ['2-3 per side', '6-10 swings each way', 'Slow and controlled', '2-3 times a week', 'Longer sets, then a straight-arm side plank'],
  phases: [
    ['setup', 'Hips on the mat', 0, ph.setup, 'natural', 0.1, 'Lie on the right side, elbow under the shoulder, legs straight and stacked.'],
    ['lift', 'Hips up', ph.setup, ph.lift, 'exhale', 0.75, 'Lift the hips into one straight line from head to feet.'],
    ['open', 'Lift the top leg', ph.lift, ph.open, 'natural', 0.8, 'Lift the top leg a little, knee straight.'],
    ['fwd1', 'Swing forward', ph.open, ph.f1, 'inhale', 0.9, 'Swing the top leg forward; hips stay stacked.'],
    ['back1', 'Swing back', ph.f1, ph.b1, 'exhale', 0.9, 'Swing it back behind the bottom leg.'],
    ['fwd2', 'Swing forward', ph.b1, ph.f2, 'inhale', 0.9, 'Forward again, controlled.'],
    ['back2', 'Swing back', ph.f2, ph.b2, 'exhale', 0.9, 'And back.'],
    ['close', 'Top leg down', ph.b2, ph.close, 'natural', 0.75, 'Bring the top leg back onto the bottom leg.'],
    ['down', 'Hips down', ph.close, ph.down, 'inhale', 0.3, 'Lower the hips to the mat.'],
    ['rest', 'Rest', ph.down, ph.rest, 'natural', 0.1, 'Rest, then repeat; switch sides.'],
  ],
  mistakes: [['Hips sagging or rolling with the swing', 'Keep the hips stacked and lifted; make the swing smaller.'], ['Bending the swinging knee', 'Reach long through the heel.'], ['Elbow drifting from under the shoulder', 'Stack the elbow under the shoulder.'], ['Rushing', 'Swing slowly through the whole range.']],
  safety: { cautions: ['Shoulder pain on the support side: stop or use the kneeling side plank.'], regressions: ['Side plank leg lift.', 'Knees-down side plank.'], progressions: ['Straight-arm side plank scissors.', 'Pause at each end of the swing.'] },
  props: [{ id: 'mat', kind: 'mat', center: [0, 0, 0], size: [200, 0.6, 80] }],
});
const S = F.sidePlank({ feet: 'stack' });
const ABD = +(process.env.ABD || 22);
// top leg: abduction ABD (lifted clear of the bottom leg), hip flexion offset fl, knee straight, toes relaxed
const leg = (p, f, fl) => { const q = clone(p), h = q.ch.hip_l; q.ch.hip_l = { flex: r1(h.flex + fl), abd: r1(h.abd + (ABD - h.abd) * f), rot: r1(h.rot) }; q.ch.knee_l = { flex: r1(q.ch.knee_l.flex * (1 - 0.6 * f)) }; q.ch.ankle_l = { dorsi: r1(q.ch.ankle_l.dorsi - 8 * f) }; q.ik.leg_l = Object.assign({}, q.ik.leg_l, { weight: f > 0 ? 0 : 1 }); return q; };
const hold = S.hold, FW = +(process.env.FWD || 38), BK = +(process.env.BK || -14);
const N = 12, list = [[0, 'setup', S.setup], [ph.setup, 'setup']];
for (let i = 1; i < N; i++) list.push([ph.setup + (ph.lift - ph.setup) * i / N, `lift${i}`, S.between(F.ease(i / N))]);
list.push([ph.lift, 'hold', hold], [ph.lift + (ph.open - ph.lift) * 0.5, 'open1', leg(hold, 0.6, 0)], [ph.open, 'open', leg(hold, 1, 0)]);
const fwd = leg(hold, 1, FW), fwdM = leg(hold, 1, FW * 0.55), back = leg(hold, 1, BK);
list.push([ph.open + (ph.f1 - ph.open) * 0.5, 'fwdM', fwdM], [ph.f1, 'fwd', fwd], [ph.f1 + (ph.b1 - ph.f1) * 0.5, 'open'], [ph.b1, 'back', back], [ph.b1 + (ph.f2 - ph.b1) * 0.5, 'open'], [ph.f2 - (ph.f2 - ph.b1) * 0.2, 'fwdM'], [ph.f2, 'fwd'], [ph.f2 + (ph.b2 - ph.f2) * 0.5, 'open'], [ph.b2, 'back'], [ph.b2 + (ph.close - ph.b2) * 0.5, 'open1'], [ph.close, 'hold']);
for (let i = N - 1; i >= 1; i--) list.push([ph.close + (ph.down - ph.close) * (N - i) / N, `lift${i}`]);
list.push([ph.down, 'setup'], [ph.rest, 'setup']);
const { poses, keyframes } = F.timeline(list);
const ex = F.H.module_(meta, S.contacts, poses, keyframes);
const sw = F.P.sweep(ex, [{ joint: 'elbow_r', p: S.E }]);
const W = (n) => L.fk(poses[n], S.contacts);
const line = (Wx) => { const mid = (a, b) => V.scale(V.add(Wx[a].p, Wx[b].p), 0.5); return V.angle(V.sub(mid('shoulder_r', 'shoulder_l'), Wx.pelvis.p), V.sub(Wx.pelvis.p, Wx.ankle_r.p)); };
const set = F.H.setKin(ex), Wh = W('hold');
set('Body line', 'setup', 'Hips on the mat, trunk side-bent toward the ceiling'); set('Body line', 'peak', `${F.deg(line(Wh))} off straight (shoulders-pelvis vs pelvis-ankle) in the hold`);
set('Support', 'setup', 'Elbow on the mat under the shoulder, forearm pointing forward'); set('Support', 'peak', `Unchanged (elbow drift ${sw.drift} cm)`);
set('Top leg', 'setup', 'Stacked on the bottom leg'); set('Top leg', 'peak', `Abducted ${F.deg(poses.fwd.ch.hip_l.abd)}; hip flexion ${F.deg(poses.fwd.ch.hip_l.flex)} forward to ${F.deg(poses.back.ch.hip_l.flex)} back`);
set('Tempo', 'setup', `${ph.setup} s resting, 1.2 s lift`); set('Tempo', 'peak', '0.7 s per swing, four swings, then 1 s down');
const gap = (Wx) => { const B6 = require('./families/b6-20'); return B6.shapeGap(Wx, ['thigh_l', 'shank_l', 'foot_l', 'calf_l', 'quad_l'], ['thigh_r', 'shank_r', 'foot_r', 'calf_r', 'quad_r']).d; };
F.finish(ex, ID, { measure: 'rootTravel', fns: { legGap: (Wx, pz) => (pz.ik.leg_l.weight < 0.5 ? gap(Wx) : 99) }, bad: (rep) => [sw.drift > 0.3 && `elbow drifts ${sw.drift}`, rep.legGap && rep.legGap[0] < -0.5 && `top leg passes through the bottom leg ${rep.legGap[0]}`].filter(Boolean) });
