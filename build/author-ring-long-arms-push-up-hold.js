// Ring Long Arms Push-up Hold:
// the top of a push-up held with the hands in gymnastic rings hanging just off the floor: arms long and straight, rings
// beside the chest under the shoulders (neutral grip, palms facing), body straight from head to heels on the balls of the
// feet. Hold steady, pressing the rings down and slightly together and pushing the floor away (shoulder blades spread),
// without letting the rings drift out. Hands planted at the ring grips (arm contacts; the straps hang straight down),
// feet planted (b4-floorpush makePushG via b7-17 ringPush). A slow press-away pulse of the shoulder blades marks the
// hold. Bilateral.
const L = require('./lib');
const { V, r1, clone } = L;
const H = require('./families/hips');
const EQ = require('./families/equip');
const G = require('./families/gear-bars');
const B = require('./families/b4-floorpush');
const X14 = require('./families/b6-14');
const F = require('./families/b7-17');
const ID = 'ring-long-arms-push-up-hold';

const meta = F.meta({
  id: ID, name: 'Ring Long Arms Push-up Hold', url: '', refTitle: 'Ring Long Arms Push-up Hold',
  aliases: ['Ring push-up top hold', 'Ring plank on straight arms', 'Ring support plank'], bodyPart: 'Chest', secondary: ['Shoulders', 'Triceps', 'Core'], equipment: ['Gymnastic rings', 'Pull-up bar (anchor)'],
  mechanics: 'Isometric (shoulder and trunk stability)', plane: 'Sagittal', side: 'bilateral', cam: 'threeQuarter', difficulty: 'Intermediate',
  muscles: { target: ['pec*', 'serratus*', 'core'], synergist: ['ant_deltoid*', 'triceps*', 'obliques*'], stabilizer: ['glute_max*', 'quads*', 'infraspinatus*', 'forearm_flexors*', 'spinal_extensors*'] },
  notes: { pec: 'Hold the rings in under the shoulders against the unstable straps.', serratus: 'Spreads the shoulder blades as you push the floor away (Ludewig 2004).', core: 'Keeps the body in one line (Escamilla 2016).', ant_deltoid: 'Steadies the arms.', triceps: 'Keep the elbows straight.', obliques: 'Resist the body twisting.', glute_max: 'Keeps the hips extended.', quads: 'Keep the knees straight.', infraspinatus: 'Steadies the shoulder.', forearm_flexors: 'Grip the rings.', spinal_extensors: 'Hold the spine long.' },
  breathing: ['Breathe steadily through the hold; do not hold the breath.', 'Hold 4 s per press-away pulse'],
  rx: { sets: '3', reps: '20-40 s holds', tempo: 'Isometric', progression: 'Turn the rings out; longer holds' },
  phases: [
    { id: 'setup', label: 'Set up on the rings', end: 0.8, cue: 'Hands in the low rings under the shoulders, arms long, body straight on the balls of the feet.', w: 0.5 },
    { id: 'press', label: 'Push the floor away', end: 2.4, breath: 'exhale', cue: 'Press the rings down and push the floor away; shoulder blades spread.', w: 0.95 },
    { id: 'hold', label: 'Hold', end: 4.4, cue: 'Hold steady; rings close to the body, glutes and abs tight.', w: 1 },
    { id: 'ease', label: 'Ease back', end: 5.6, breath: 'inhale', cue: 'Ease back to neutral shoulders without sagging.', w: 0.8 },
    { id: 'reset', label: 'Hold', end: 6.2, cue: 'Keep holding; breathe.', w: 0.6 },
  ],
  mistakes: [['Rings drifting out to the sides', 'Squeeze the rings toward the body.'], ['Hips sagging', 'Squeeze the glutes and brace.'], ['Bent elbows', 'Lock the arms long.'], ['Shoulders sinking between the arms', 'Push the floor away.']],
  kin: [['Elbow flexion', 'Arms straight (standard technique)', []], ['Shoulder blades', 'Protracted ("push-up plus" position) to load the serratus anterior (Ludewig 2004)', ['ludewig2004']], ['Body line', 'Head, hips and heels in one line (Escamilla 2016)', ['escamilla2016']], ['Straps', 'Straps hang straight down; the rings do not drift (geometry)', []], ['Tempo', 'Steady hold with slow pulses (clinical opinion)', []]],
  sources: ['ludewig2004', 'escamilla2016'],
  safety: { cautions: ['Check the anchor and the straps before each set.', 'Wrist or shoulder pain: shorten the hold (clinical opinion).'], modify: ['Knees down.'], regressions: ['Floor push-up top hold.'], progressions: ['Rings turned out (palms forward).', 'Feet on a box.'] },
  props: [],
  checks: { stillJoints: ['wrist_r', 'wrist_l', 'ankle_r', 'ankle_l'], plantedContacts: ['arm_r', 'arm_l', 'leg_r', 'leg_l'] },
});

const P = F.ringPush({ ringY: 10, gripZ: 27 });
function hold(pro) {
  let q = P.topKey(P.handX, { topElbow: 22 }).pose;
  q.ch.sc_r = { protract: pro, elevate: 0 }; q.ch.sc_l = clone(q.ch.sc_r);
  for (const s of ['r', 'l']) q = B.matchArm(q, s, P.contacts);
  return q;
}
const poses = { set: hold(6), p1: hold(10), p2: hold(14), p3: hold(15) };
const keyframes = [['set', 0], ['set', 0.8], ['p1', 1.5], ['p2', 2.4], ['p3', 3.4], ['p2', 4.4], ['p1', 5.0], ['set', 5.6], ['set', 6.2]].map(([pose, t]) => ({ t, pose }));
X14.wrapPoses(poses);
const ex = H.module_(meta, P.contacts, poses, keyframes);
const tl = L.R.buildTimeline(ex), Ws = []; for (let i = 0; i <= 120; i++) Ws.push(L.R.evalPose(L.rig, tl.pose((i / 120) * ex.timeline.duration), P.contacts));
const tilt = { r: G.ringTiltFit(Ws, 'r', P.anchors.r), l: G.ringTiltFit(Ws, 'l', P.anchors.l) };
const PB = EQ.pullupBar({ x: P.grip.r[0], height: P.anchors.r[1] + 1.6, width: 120 });
ex.props = [PB.prop, ...G.ringProps({ anchors: P.anchors, style: 'ring', tilt: { r: tilt.r.tilt, l: tilt.l.tilt } })];
const sw = P.sweep(ex); let gripErr = 0, clr = { d: 1e9 };
for (const W of Ws) for (const s of ['r', 'l']) { gripErr = Math.max(gripErr, V.len(V.sub(EQ.gripPoint(W, s).p, P.grip[s]))); const c = G.strapClear(W, s, P.anchors[s]); if (c.d < clr.d) clr = c; }
const st = P.stats(poses.p3);
const set = H.setKin(ex);
set('Elbow flexion', 'setup', `≈${Math.round(P.stats(poses.set).elbow)}°`); set('Elbow flexion', 'peak', `≈${Math.round(st.elbow)}° (arms long)`);
set('Shoulder blades', 'setup', 'Neutral (protract 6)'); set('Shoulder blades', 'peak', 'Spread forward (protract 15) at the press-away');
set('Body line', 'setup', `Trunk ${Math.round(st.bodyAng)}° above horizontal; trunk-to-leg bend ${st.bend.toFixed(1)}°`); set('Body line', 'peak', 'Unchanged through the hold');
set('Straps', 'setup', `Rings ${P.grip.r[1]} cm off the floor, ${2 * P.grip.r[2]} cm apart; straps ${P.anchors.r[1] - P.grip.r[1]} cm`); set('Straps', 'peak', `Grip within ${gripErr.toFixed(2)} cm of the ring; straps ${r1(clr.d)} cm off the body`);
set('Tempo', 'setup', 'Set 0.8 s'); set('Tempo', 'peak', 'Press away 1.6 s, hold 2 s, ease back 1.2 s');
const pk = F.fit(ex, 'trunkFlexion', 3);
console.log(`${ID}: wrote ${L.write(ex)} gripErr ${gripErr.toFixed(2)} strap ${r1(clr.d)} ${clr.id} peak ${pk.toFixed(1)}\n  ${JSON.stringify(sw)}`);
X14.finishChecks(ex, ID, { slide: Math.max(sw.arm, sw.leg), floor: sw.floor });
F.fail(ID, [...(gripErr > 0.5 ? ['hands off the rings'] : []), ...(clr.d < 0 ? ['strap through the body'] : [])]);
if (process.env.DBG) for (const [n, p] of Object.entries(poses)) { const pp = clone(p); delete pp.ik; const W = L.fk(pp); console.log(n, r1(V.len(V.sub(W.shoulder_r.p, P.WR))), r1(L.reach(0)), W.shoulder_r.p.map(r1)); }
