// Dumbbell Bicep Curl Lunge with Bowling Motion:
// a dumbbell in each hand. Step the right foot back and across behind the left (curtsy lunge, as a
// bowler's slide) while the right arm swings the dumbbell back, then forward and low past the front knee like a bowling
// release as both knees bend (front knee about 90 degrees); drive back up, step the right foot in beside the left, and curl
// both dumbbells (palms forward, elbows by the sides), squeeze and lower. Lunge bodies as author-dumbbell-curtsy-lunge.js
// (lunge family); arm states set directly with b3-curls setArm (the elbow hinge kept sagittal). Authored with the right leg
// and arm (the player mirrors).
const L = require('./lib');
const { r1, clone } = L;
const { makeFamily } = require('./families/lunge');
const C = require('./families/b3-curls');
const B3 = require('./families/b3-legs');
const H = require('./families/hips');
const Y = require('./families/b7-19');
const B = require('./families/b8-45');
const E = (k, d) => +(process.env[k] ?? d);
const ID = 'dumbbell-bicep-curl-lunge-with-bowling-motion';
const meta = Y.meta({
  id: ID, name: 'Dumbbell Bicep Curl Lunge with Bowling Motion', aliases: ['Bowler lunge to curl', 'Curtsy lunge with bowling swing and curl', 'Dumbbell bowler squat curl'],
  ref: ['', '', 'Dumbbell Bicep Curl Lunge with Bowling Motion', false],
  bodyPart: 'Upper arms (biceps) and thighs', secondary: ['Thighs (quadriceps)', 'Hips (glutes)', 'Shoulders'], equipment: ['Dumbbell'], difficulty: 'Intermediate', mechanics: 'Compound (hip and knee) plus isolation (elbow)', plane: 'Multiplanar',
  muscles: { target: ['quads_l', 'glute_max_l', 'biceps*'], synergist: ['glute_med_l', 'adductors*', 'hamstrings_l', 'ant_deltoid_r', 'forearm_extensors*'], stabilizer: ['core', 'obliques*', 'calves_l', 'forearm_flexors*', 'post_deltoid_r'], lengthened: [] },
  notes: { quads_l: 'The front leg lowers and lifts the body.', glute_max_l: 'Front-leg hip drive out of the lunge.', glute_med_l: 'Keeps the front knee in line as the back leg crosses behind.', biceps: 'Curl both dumbbells once standing.', ant_deltoid_r: 'Swings the dumbbell forward in the bowling motion.' },
  breathing: ['Breathe in as you step back and swing, out as you drive up; out on the curl, in on the lowering.', 'About 1.8 s down with the swing, 1.6 s back, 1 s curl up, 1.3 s down'],
  rx: ['2-3', '8-10 per side', 'Controlled', '2-3 times a week', 'Deeper lunge, heavier dumbbells'],
  phases: [
    ['setup', 'Stand tall', 0, 0.8, 'natural', 0.1, 'Stand tall, feet hip width, a dumbbell in each hand at your sides.'],
    ['lunge', 'Curtsy lunge and bowl', 0.8, 2.9, 'inhale', 0.85, 'Step the right foot back behind the left and bend both knees; swing the right dumbbell back, then forward and low past the front knee like a bowler.'],
    ['return', 'Drive up', 2.9, 4.45, 'exhale', 0.5, 'Drive through the left heel, bring the arm back to your side and step the right foot in.'],
    ['curl', 'Curl', 4.45, 5.8, 'exhale', 0.8, 'Turn the palms forward and curl both dumbbells up, elbows by your sides; squeeze.'],
    ['lower', 'Lower', 5.8, 7.1, 'inhale', 0.3, 'Lower the dumbbells slowly to straight arms.'],
    ['reset', 'Reset', 7.1, 7.6, 'natural', 0.1, 'Stand tall; repeat on the same side, then switch.'],
  ],
  mistakes: [['Front knee caving in', 'Keep the left knee over the middle of the foot.'], ['Twisting the hips open', 'Keep the hips square to the front.'], ['Flinging the dumbbell', 'Swing smoothly with a straight arm; control the weight.'], ['Swinging the curl', 'Stand still and keep the elbows by the sides.']],
  kin: [['Step', 'Back foot behind and past the front heel (clinical opinion)', []], ['Front knee', 'About 90 degrees at the bottom (clinical opinion)', []], ['Bowling arm', 'Straight arm swinging from about 25 degrees back to about 55 degrees forward (clinical opinion)', []], ['Elbow flexion', 'Full curl, about 120-135 degrees (clinical opinion)', []], ['Tempo', 'Controlled (clinical opinion)', []]],
  sources: [],
  safety: { cautions: ['Knee pain: shorter step and shallower lunge (clinical opinion).', 'Clear space around you before swinging the dumbbell.', 'Stop if sharp pain, numbness or tingling occurs.', 'Muscle glow colours and activation curves are illustrative, not measured EMG.'], modify: ['Bodyweight version'], regressions: ['Curtsy lunge without the swing'], progressions: ['Heavier dumbbells', 'Pause at the bottom'] },
  camera: 'threeQuarter', planted: ['leg_l', 'ball_r'], measure: 'kneeFlexion',
});
const F = makeFamily({ toe: 6, half: 9 });
const BX = -60, BZ = -27;
const flat = (x, z, o = {}) => Object.assign({ c: 'flat', x, z }, o);
const LEFT = flat(0, -9);
const stand = F.stand({ r: flat(0, 9), l: LEFT }, { knee: 4 });
const onLeft = (rf, x, z, knee, pitch = -4) => F.rootY({ root: [x, 85, z], pitch, spine: { l5: -1, t12: 0, t6: 0 }, feet: { l: LEFT, r: rf } }, knee, 'l');
const split = (x, z, knee, pitch) => F.rootY({ root: [x, 80, z], pitch, spine: { l5: -2, t12: 0, t6: 0 }, feet: { l: LEFT, r: { c: 'ball', x: BX, z: BZ } } }, knee, 'l');
const base = (x, z, pitch) => ({ root: [x, 80, z], pitch, spine: { l5: -2, t12: 0, t6: 0 }, feet: { l: LEFT, r: { c: 'ball', x: BX, z: BZ } } });
const S = { top: F.solveRoot(base(-20, -10, -6), { knee: 30, side: 'l', paths: ['root.0', 'root.1'], extra: [(W) => [(F.kneeOf(W, 'r') - 38) * 0.5]] }), bottom: split(-25, -12, 92, E('PB', -16)) };
const at = (f) => { const s = clone(S.top); s.root = S.top.root.map((v, i) => r1(v + (S.bottom.root[i] - v) * f)); s.pitch = r1(S.top.pitch + (S.bottom.pitch - S.top.pitch) * f); return s; };
// arm states (b3-curls setArm): hang (neutral grip), bowling backswing / release (right arm), curl
const HANG = { plane: 20, elev: E('HE', 16), flex: 6, pron: 90 }, BACKSW = { plane: -45, elev: 24, flex: 6, pron: 90 }, FWD = (e) => ({ plane: 88, elev: e, flex: 6, pron: 90 });
const BOT = { plane: 20, elev: 17, flex: 8, pron: 6 }, TOP = { plane: 85, elev: 16, flex: 132, pron: 0 };
const mix = (a, b, f) => { const m = C.mixArm(a, b, f); m.flex = a.flex + (b.flex - a.flex) * f; return m; };
const arm = (p, s, a) => C.setArm(p, s, { plane: a.plane, elev: a.elev, axial: -a.plane, flex: a.flex, pron: a.pron });
const P = (spec, aR, aL = HANG) => { let p = F.pose(Object.assign(clone(spec), { arms: (q) => q })); p = clone(p); arm(p, 'r', aR); arm(p, 'l', aL); p.ch.sc_r = { protract: 2, elevate: 0 }; p.ch.sc_l = { protract: 2, elevate: 0 }; return p; };
const poses = {
  stand: P(stand, HANG), lift: P(onLeft(flat(-6, 5, { lift: 5, w: 0 }), 0, -1.5, 8), mix(HANG, BACKSW, 0.5)),
  reach: P(onLeft({ c: 'ball', x: -40, z: -14, lift: 7, w: 0 }, -9, -5, 14, -6), BACKSW),
  touch: P(Object.assign(clone(S.top), { feet: { l: LEFT, r: { c: 'ball', x: BX, z: BZ, w: 0 } } }), BACKSW),
  top: P(S.top, mix(BACKSW, HANG, 0.6)), d33: P(at(0.33), HANG), d66: P(at(0.66), FWD(28)), bottom: P(S.bottom, FWD(E('REL', 55))), settle: P(at(0.985), FWD(E('REL', 55) + 2)),
  r50: P(at(0.5), FWD(25)), top2: P(S.top, HANG),
  unload: P(Object.assign(clone(S.top), { root: [r1(S.top.root[0] + 4), S.top.root[1], S.top.root[2]], feet: { l: LEFT, r: { c: 'ball', x: BX + 3, z: BZ + 1, lift: 2, w: 0 } } }), HANG),
  swingIn: P(onLeft(flat(-32, -6, { lift: 8, w: 0 }), -5, -3, 12, -7), HANG), preLand: P(onLeft(flat(0, 9, { lift: 0.8, w: 0 }), 0, -1, 6), HANG),
};
for (const [k, f] of [['c0', 0], ['c50', 0.5], ['ctop', 1], ['c66', 0.66], ['c33', 0.33]]) poses[k] = P(stand, mix(BOT, TOP, f), mix(BOT, TOP, f));
poses.csq = clone(poses.ctop); for (const s of ['r', 'l']) poses.csq.ch[`elbow_${s}`].flex = r1(poses.csq.ch[`elbow_${s}`].flex + 2);
const keyframes = [{ t: 0, pose: 'stand' }, { t: 0.8, pose: 'stand' }, { t: 1.0, pose: 'lift' }, { t: 1.25, pose: 'reach' }, { t: 1.45, pose: 'touch' }, { t: 1.6, pose: 'top' },
  { t: 1.95, pose: 'd33' }, { t: 2.3, pose: 'd66' }, { t: 2.6, pose: 'bottom' }, { t: 2.75, pose: 'settle' }, { t: 2.9, pose: 'bottom' }, { t: 3.3, pose: 'r50' }, { t: 3.65, pose: 'top2' },
  { t: 3.85, pose: 'unload' }, { t: 4.1, pose: 'swingIn' }, { t: 4.3, pose: 'preLand' }, { t: 4.45, pose: 'stand' }, { t: 4.65, pose: 'c0' }, { t: 5.1, pose: 'c50' }, { t: 5.5, pose: 'ctop' }, { t: 5.8, pose: 'csq' },
  { t: 6.25, pose: 'c66' }, { t: 6.7, pose: 'c33' }, { t: 7.1, pose: 'c0' }, { t: 7.35, pose: 'stand' }, { t: 7.6, pose: 'stand' }];
const ex = H.module_(meta, F.contacts, poses, keyframes);
ex.props = [B3.heldProp('r'), B3.heldProp('l')];
const fr = F.report(ex), cl = C.loopCheck(ex, {});
const Wb = F.fk(poses.bottom), Ws = F.fk(poses.stand), Wt = F.fk(poses.csq), Wr = F.fk(poses.reach), set = H.setKin(ex);
const armAng = (W) => { const u = L.V.norm(L.V.sub(W.elbow_r.p, W.shoulder_r.p)); return Math.round(Math.atan2(u[0], -u[1]) / L.R.DEG); };
set('Step', 'setup', 'Feet hip width (18 cm)'); set('Step', 'peak', `Right ball of the foot ${-BX} cm behind and ${-BZ - 9} cm past the left ankle`);
set('Front knee', 'setup', `≈${Math.round(F.kneeOf(Ws, 'l'))}° standing`); set('Front knee', 'peak', `≈${Math.round(F.kneeOf(Wb, 'l'))}°; back knee ≈${Math.round(F.kneeOf(Wb, 'r'))}°`);
set('Bowling arm', 'setup', `≈${-armAng(Wr)}° behind vertical at the backswing`); set('Bowling arm', 'peak', `≈${armAng(Wb)}° in front of vertical at the release, elbow straight`);
set('Elbow flexion', 'setup', `≈${Math.round(C.elbowFlex(Ws, 'r'))}° (arms hanging)`); set('Elbow flexion', 'peak', `≈${Math.round(C.elbowFlex(Wt, 'r'))}° at the top of the curl`);
set('Tempo', 'setup', 'Stand 0.8 s'); set('Tempo', 'peak', 'Step back and swing 1.8 s, 0.3 s pause, drive up and step in 1.55 s, curl 1.05 s up, 0.3 s squeeze, 1.3 s down');
B.finish(ex, { pad: 5, extra: { fr: { slide: fr.slide, kneeL: fr.kneeL, kneeR: fr.kneeR }, cl: { body: cl.body, dbFloor: cl.dbFloor } }, fails: [fr.slide > 0.05 ? 'slide' : null, cl.body.d < -0.3 ? 'dumbbell into the body' : null, cl.dbFloor < 0 ? 'dumbbell floor' : null].filter(Boolean) });
