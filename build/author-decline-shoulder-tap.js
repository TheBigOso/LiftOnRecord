// Decline Shoulder Tap: a high
// plank with the balls of the feet on a 45 cm bench, hands on the floor under the shoulders, body in one straight line
// sloping down toward the head. The right hand lifts and taps the left shoulder while the body shifts a little onto the
// left hand, returns, then the left hand taps the right shoulder; the hips stay level. Bilateral, alternating (the left
// tap is the mirror of the right). Plank from b4-floorpush makePushG (feet raised, as author-decline-push-up.js); the
// tap (shift, roll, free-arm reach) follows author-kneeling-shoulder-tap.js.
const L = require('./lib');
const { V, r1, clone } = L;
const B = require('./families/b4-floorpush');
const CB = require('./families/core-b');
const F20 = require('./families/b6-20');
const H = require('./families/b8-59');

const m = H.meta({
  id: 'decline-shoulder-tap', name: 'Decline Shoulder Tap', url: '',
  aliases: ['Feet-elevated plank shoulder tap', 'Decline plank shoulder taps', 'Feet-on-bench shoulder taps'],
  bodyPart: 'Chest', secondary: ['Core (anti-rotation)', 'Front of the shoulders', 'Triceps'], equipment: ['Body weight', 'Flat bench'], difficulty: 'Intermediate',
  mechanics: 'Isometric plank with alternating single-arm support', plane: 'Transverse', laterality: 'Bilateral, alternating', side: 'bilateral',
  muscles: { target: ['core', 'obliques*', 'serratus*'], synergist: ['ant_deltoid*', 'pec*', 'triceps*'], stabilizer: ['glute_max*', 'rhomboids_midtrap*', 'quads*'] },
  notes: { core: 'Resists the twist each time a hand leaves the floor (anti-rotation; plank-type exercises, Escamilla 2016).', obliques: 'Keep the hips level while one hand is lifted.', serratus: 'Holds the support shoulder blade on the rib cage, working harder with the feet raised (clinical opinion; Ludewig 2004 for push-up plus).', pec: 'The support arm carries more of the body with the feet raised (clinical opinion).' },
  breathing: ['Breathe steadily: out on each tap, in on the return.', 'About one breath per tap'],
  rx: ['2-3', '8-12 taps per side', 'Controlled, 1 s per tap', '2-3 times a week', 'Slower taps, then a higher box'],
  phases: [['setup', 'Decline plank', 0, 0.6, 'natural', 0.4, 'Balls of the feet on the bench, hands under the shoulders, body in one straight line.'],
    ['tapR', 'Right hand taps', 0.6, 2.8, 'exhale', 0.85, 'Shift a little onto the left hand, tap the left shoulder with the right hand and put it back.'],
    ['tapL', 'Left hand taps', 2.8, 5.0, 'exhale', 0.85, 'Shift onto the right hand and tap the right shoulder with the left hand.'],
    ['reset', 'Reset', 5.0, 5.2, 'natural', 0.4, 'Hips level, body straight; keep alternating.']],
  mistakes: [['Hips rocking side to side', 'Widen the feet a little and squeeze the glutes; tap slower.'], ['Hips piking up', 'Keep one straight line from heels to head.'], ['Rushing the taps', 'Make each tap deliberate: lift, touch, place.']],
  kin: [['Body line', 'Straight from heels to head, sloping down to the head (clinical opinion)', []], ['Tap', 'Hand to the opposite shoulder (clinical opinion)', []], ['Pelvis', 'Level, with only a small shift onto the support hand (clinical opinion)', []], ['Tempo', 'About 1 s per tap (clinical opinion)', []]],
  sources: ['escamilla2016', 'ludewig2004'],
  safety: { cautions: ['Wrist or shoulder pain: go back to the floor plank or kneeling shoulder taps.', 'Use a bench or box that cannot slide or tip.'], modify: ['Lower box.', 'Feet wider.'], regressions: ['Plank shoulder taps on the floor.', 'Kneeling shoulder taps.'], progressions: ['Higher box.', 'Pause 2 s on each tap.'] },
  camera: 'threeQuarter', cameraOver: { threeQuarter: { yaw: 50, pitch: 18, label: '3/4' } },
  guides: [{ id: 'tapPath', kind: 'path', joint: 'wrist_r', from: 0.6, to: 2.8, label: 'Hand to the opposite shoulder' }],
  planted: ['leg_r', 'leg_l'], measure: 'trunkFlexion',
});

const BENCH_H = 45, BENCH_W = 30, BENCH_L = 110, HAND_X = 58, HAND_Z = 21, ANKLE_Z = 13;
const F = B.makePushG({ handY: 0, handZ: HAND_Z, footY: BENCH_H, ankleZ: ANKLE_Z, footTilt: -35, flarePole: [-1, 0.4, 0.45] });
const C = F.contacts;
const top = F.topKey(HAND_X, { topElbow: 8 }).pose;
top.root.rot = { pitch: top.root.rot.pitch, roll: 0 };
const W0 = L.fk(top, C);
const EDGE = +(Math.min(W0.toe_r.p[0], W0.toe_l.p[0]) - 1.5).toFixed(1);
const mat = { id: 'mat', kind: 'mat', center: [20, 0, 0], size: [120, 0.6, 61] };
const bench = { id: 'bench', kind: 'bench', center: [EDGE + BENCH_W / 2, 0, 0], size: [BENCH_W, BENCH_H, BENCH_L] };
const refit = (p) => { let q = p; for (const sd of ['r', 'l']) { q = B.matchLeg(q, sd, C); q = B.matchArm(q, sd, C); } return q; };
const TAP = JSON.parse(process.env.TAP || "[12, -6, 8]"), WTAP = { pron: 150, flex: 0, dev: 0 };
const BODY = ['head', 'jaw', 'nose', 'chest', 'pecs_l', 'pecs_r', 'neck'];
function tap(shift, roll, reach = true, lift = null) {
  let p = clone(top);
  p.root.pos[2] = r1(top.root.pos[2] - shift);
  p.root.rot = { pitch: top.root.rot.pitch, roll: r1(roll) };
  p = refit(p);
  // right arm as full FK channels (wrist included) matching the planted hand, so releasing it is seamless
  p = B.armFK(p, 'r', C[0], F.WR0(HAND_X));
  if (reach || lift) {
    const W = L.fk(p, C), a0 = p.ch.shoulder_r;
    const tgt = lift ? V.add(F.WR0(HAND_X), lift) : V.add(W.shoulder_l.p, TAP);
    p.ik.arm_r.weight = 0;
    p = L.armToTarget(p, tgt, { wrist: lift ? { pron: p.ch.wrist_r ? p.ch.wrist_r.pron || 0 : 0, flex: -40, dev: 0 } : WTAP, axial: a0.axial, axialW: 0.01, guess: [a0.plane, a0.elev + 20, a0.axial],
      extra: (Wx) => [Math.min(0, F20.shapeGap(Wx, ['forearm_r', 'hand_r'], BODY).d - 0.8) * 10] });
    p.ik.arm_r.weight = 0;
    p.__err = V.len(V.sub(L.fk(p, C).wrist_r.p, tgt));
  }
  return p;
}
const shift = tap(1.2, -0.2, false);
const shiftOK = V.len(V.sub(L.fk(Object.assign(clone(shift), { ik: Object.assign(clone(shift.ik), { arm_r: { target: F.WR0(HAND_X), weight: 0 } }) }), C).wrist_r.p, F.WR0(HAND_X)));
const lift = tap(2.0, -0.5, false, [-2, 14, -4]), tapR = tap(2.2, -0.6), holdR = tap(2.3, -0.6);
const err = Math.max(lift.__err, tapR.__err, holdR.__err);
function mirrorFix(p, free) {
  const q = CB.mirror(p);
  q.ik = { arm_r: { target: F.WR0(HAND_X), weight: free === 'r' ? 0 : 1 }, arm_l: { target: F.WL0(HAND_X), weight: free === 'l' ? 0 : 1 }, leg_r: { target: F.AR.slice(), weight: 1 }, leg_l: { target: F.AL.slice(), weight: 1 } };
  q.root.rot = { pitch: q.root.rot.pitch, roll: q.root.rot.roll || 0 };
  return q;
}
const poses = { plank: top, shift, lift, tapR, holdR, shiftL: mirrorFix(shift), liftL: mirrorFix(lift, 'l'), tapL: mirrorFix(tapR, 'l'), holdL: mirrorFix(holdR, 'l') };
for (const p of Object.values(poses)) delete p.__err;
const keyframes = [['plank', 0], ['plank', 0.6], ['shift', 0.9], ['lift', 1.15], ['tapR', 1.4], ['holdR', 1.8], ['lift', 2.1], ['shift', 2.4], ['plank', 2.8],
  ['shiftL', 3.1], ['liftL', 3.35], ['tapL', 3.6], ['holdL', 4.0], ['liftL', 4.3], ['shiftL', 4.6], ['plank', 5.0], ['plank', 5.2]].map(([pose, t]) => ({ t, pose }));
const ex = H.assemble(m, { contacts: C, poses, keyframes, props: [mat, bench] });
// planted hands: the support hand must stay put whenever its weight is 1
const tl = L.R.buildTimeline(ex); let handSlide = 0, armGap = 99;
for (let i = 0; i <= 520; i++) { const pz = tl.pose((i / 520) * 5.2), W = L.R.evalPose(L.rig, pz, C); for (const sd of ['r', 'l']) { const k = pz.ik[`arm_${sd}`]; if (k.weight >= 0.999) handSlide = Math.max(handSlide, V.len(V.sub(W[`wrist_${sd}`].p, k.target))); else armGap = Math.min(armGap, F20.shapeGap(W, [`forearm_${sd}`, `hand_${sd}`], BODY.map((b) => b.replace(/_l$/, sd === 'r' ? '_l' : '_r'))).d); } }
const sw = F.sweep(ex, [{ prop: bench, skip: /^foot_/ }]);
const Wp = L.fk(top, C), Wt = L.fk(holdR, C);
const trunk = (W) => V.angle(V.sub(W.neck_c7.p, W.pelvis.p), [0, 1, 0]);
H.kin(ex, {
  'Body line': [`Trunk ${Math.round(90 - trunk(Wp))}° head-down from horizontal (feet on a ${BENCH_H} cm bench)`, 'Held'],
  Tap: ['Hands under the shoulders', `Right hand on top of the left shoulder (target missed by ${err.toFixed(1)} cm)`],
  Pelvis: ['Level', `Shifts ${holdR.root.pos[2] - top.root.pos[2] < 0 ? Math.abs(r1(holdR.root.pos[2] - top.root.pos[2])) : 0} cm toward the support hand, rolls ${Math.abs(holdR.root.rot.roll)}°`],
  Tempo: ['Plank 0.6 s', '0.8 s to tap, 0.4 s hold, 1 s back; then the other hand'],
});
H.finish(ex, m, { pad: 3, extra: { handSlide: +handSlide.toFixed(3), armGap: +armGap.toFixed(2), err: +err.toFixed(2), prop: sw.prop, leg: sw.leg },
  fails: [handSlide > 0.05 && 'support hand slides', armGap < -0.5 && 'tapping arm into the body', err > 2 && 'tap target missed', sw.prop < -0.5 && 'into the bench', sw.leg > 0.05 && 'feet slide'].filter(Boolean) });
