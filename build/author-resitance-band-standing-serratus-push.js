// Resistance Band Standing Serratus Push:
// standing tall, feet about hip
// width, knees soft, facing away from a power rack. A band is tied round each rack upright behind at shoulder height and
// one end is held in each hand, arms straight out in front at shoulder height, palms facing in. Keeping the elbows
// straight, the shoulder blades let the hands drift back (retraction), then push the hands forward (protraction, a
// "punch" with straight arms) against the bands, pause, and return slowly. Only the shoulder blades move; the trunk does
// not lean. Arms solved on the moving shoulder in every key (build/families/b5-bandcore.js armSide); standing base from
// b3-shoulders.js. Bilateral.
const L = require('./lib');
const { V, r1, clone } = L;
const X = require('./families/b8-38');
const F3 = require('./families/b3-shoulders');
const H = require('./families/hips');
const EQ = require('./families/equip');

const muscles = { target: ['serratus_r', 'serratus_l'], synergist: ['pec_r', 'pec_l', 'ant_deltoid_r', 'ant_deltoid_l'], stabilizer: ['triceps_r', 'triceps_l', 'core', 'obliques_r', 'obliques_l', 'rhomboids_midtrap_r', 'rhomboids_midtrap_l'] };
const P = X.phased([
  ['setup', 'Arms out, band taut', 0.6, 'natural', 0.25, 'Stand tall facing away from the rack, a band end in each hand, arms straight out in front at shoulder height, palms in.'],
  ['back', 'Shoulder blades together', 0.8, 'inhale', 0.3, 'Arms straight, let the bands draw the shoulder blades together a little.'],
  ['push', 'Push the hands forward', 0.9, 'exhale', 1, 'Push the hands forward by spreading the shoulder blades round the ribs; elbows stay straight.'],
  ['hold', 'Hold', 0.5, 'hold', 0.95, 'Hold the reach for a moment, shoulders down away from the ears.'],
  ['return', 'Return slowly', 1.0, 'inhale', 0.35, 'Let the hands come back slowly to the start.'],
  ['reset', 'Reset', 0.3, 'natural', 0.25, 'Reset and repeat.'],
], muscles, { serratus: 0.8, pec: 0.35, ant_deltoid: 0.35 });
const meta = X.mkMeta('band-horizontal-pallof-press', {
  id: 'resitance-band-standing-serratus-push', name: 'Resistance Band Standing Serratus Push', url: X.GV(20478, 'resitance-band-standing-serratus-push-female'),
  aliases: ['Band standing serratus punch', 'Resistance band serratus push', 'Band scapular protraction', 'Standing band push-up plus'],
  exercise: { muscles, bodyPart: 'Chest (serratus anterior)', secondaryBodyParts: ['Shoulders'], equipment: ['Resistance bands (two)', 'Power rack (band anchors)'], mechanics: 'Isolation (shoulder-blade protraction with straight arms)', plane: 'Transverse', laterality: 'Bilateral, symmetric', authoredSide: 'bilateral', difficulty: 'Beginner' },
  cues: P.cues, timeline: P.timeline, activation: P.activation,
  mistakes: [
    ['Bending the elbows (turning it into a press)', 'Arms stay straight; only the shoulder blades move.'],
    ['Shrugging the shoulders up', 'Reach forward, not up; shoulders down away from the ears.'],
    ['Leaning the trunk forward', 'Stand tall; the hands move a few centimetres only.'],
    ['Letting the bands snap the shoulder blades back', 'Return over about 1 s.'],
    ['Arching the low back', 'Ribs down, light brace.'],
  ],
  kinematics: [
    { measure: 'Shoulder-blade travel', setup: '', peak: '', norm: 'Retracted to fully protracted with straight arms; the hands move forward a few centimetres (clinical opinion)', sources: [] },
    { measure: 'Elbow flexion', setup: '', peak: '', norm: 'Straight throughout (clinical opinion)', sources: [] },
    { measure: 'Arm height', setup: '', peak: '', norm: 'Hands at about shoulder height (clinical opinion)', sources: [] },
    { measure: 'Tempo', setup: '', peak: '', norm: 'Slow push, short hold, slow return (clinical opinion)', sources: [] },
  ],
  muscleNotes: {
    serratus_r: 'Draws the shoulder blade forward round the rib cage (protraction), the main job here (clinical opinion; push-up plus style drills target the serratus anterior).', serratus_l: 'Draws the shoulder blade forward round the rib cage (protraction; clinical opinion).',
    pec_r: 'Pectoralis minor helps protract (clinical opinion).', pec_l: 'Pectoralis minor helps protract (clinical opinion).',
    ant_deltoid_r: 'Holds the straight arm up at shoulder height (clinical opinion).', ant_deltoid_l: 'Holds the straight arm up at shoulder height (clinical opinion).',
    triceps_r: 'Keeps the elbow straight (clinical opinion).', triceps_l: 'Keeps the elbow straight (clinical opinion).',
    core: 'Keeps the trunk still against the bands (clinical opinion).', obliques_r: 'Keep the ribs down (clinical opinion).', obliques_l: 'Keep the ribs down (clinical opinion).',
    rhomboids_midtrap_r: 'Control the shoulder blade back to the start (clinical opinion).', rhomboids_midtrap_l: 'Control the shoulder blade back to the start (clinical opinion).',
  },
  guides: [{ id: 'handPath', kind: 'path', joint: 'wrist_r', from: 1.4, to: 2.3, label: 'Hands reach forward a few centimetres, arms straight' }],
  checks: { plantedContacts: ['leg_r', 'leg_l'], stillJoints: ['pelvis', 'neck_c7'], measure: { name: 'kneeFlexion', min: 0, max: 0 }, floorTolerance: 0.5 },
  safety: { cautions: ['Stop if you feel sharp, pinching or nerve-type shoulder pain.', 'Check the bands and the anchors before each set: a band that slips or snaps can hit you.', 'Band tension is user-chosen.'], modify: ['Shoulder discomfort: hands a little lower than the shoulders.'], regressions: ['Wall serratus slide.', 'Lighter bands.'], progressions: ['Stronger bands.', 'Longer hold at full reach.', 'Push-up plus on the floor.'] },
});
const st = F3.standing({ stance: 12, knee: 6 });
const contacts = st.contacts;
const SC = { back: { protract: -10, elevate: 0 }, mid: { protract: 2, elevate: 1 }, fwd: { protract: 16, elevate: 2 } };
const spec = (W, mirrored) => {
  const S = W.shoulder_r.p;
  return { grip: V.add(S, [52, -3, -2]), axis: [0, 1, 0], palm: [0, 0, -1], wPalm: 2, elbow: V.add(S, [24.2, -1.5, -0.9]), wElbow: 1.5, guess: { plane: 85, elev: 88, axial: 10, pron: 10, flex: 4 } };
};
const poses = {};
let worst = 0;
for (const [n, sc] of Object.entries(SC)) {
  const p = clone(st.pose); p.ch.sc_r = clone(sc); p.ch.sc_l = clone(sc);
  const r = X.bothArms(p, contacts, spec); poses[n] = r.pose; worst = Math.max(worst, r.err);
}
const ph = Object.fromEntries(meta.timeline.phases.map((p) => [p.id, p]));
const keyframes = [{ t: 0, pose: 'mid' }, { t: ph.back.start, pose: 'mid' }, { t: ph.back.end, pose: 'back' }, { t: (ph.push.start + ph.push.end) / 2, pose: 'mid' }, { t: ph.push.end, pose: 'fwd' }, { t: ph.hold.end, pose: 'fwd' },
  { t: ph.return.end, pose: 'mid' }, { t: meta.timeline.duration, pose: 'mid' }].map((k) => ({ t: +k.t.toFixed(3), pose: k.pose }));
const ex = H.module_(meta, contacts, poses, keyframes);
// rack behind the athlete: a band round each upright (z = +-60) at the hands' height
const Wm = L.fk(poses.mid, contacts), gm = EQ.gripPoint(Wm, 'r').p;
const rk = EQ.rack({ x: r1(Wm.pelvis.p[0] - 62), hookY: 140 });
const AY = r1(gm[1]), AX = r1(Wm.pelvis.p[0] - 62);
ex.props = [rk.prop, X.B5.band('band_r', { joint: 'wrist_r' }, [AX, AY, 60]), X.B5.band('band_l', { joint: 'wrist_l' }, [AX, AY, -60])];
const Wb = L.fk(poses.back, contacts), Wf = L.fk(poses.fwd, contacts), C = require('./families/eq-cable');
const set = (p, f, v) => X.setKin(ex, p, f, v);
set('Shoulder-blade travel', 'setup', `Retracted (clavicle ${SC.back.protract}°)`); set('Shoulder-blade travel', 'peak', `Protracted (clavicle +${SC.fwd.protract}°): hands ${r1(EQ.gripPoint(Wf, 'r').p[0] - EQ.gripPoint(Wb, 'r').p[0])} cm farther forward`);
set('Elbow flexion', 'setup', X.B5.deg(C.elbowAng(Wb))); set('Elbow flexion', 'peak', X.B5.deg(C.elbowAng(Wf)));
set('Arm height', 'setup', `Hands ${Math.round(gm[1])} cm high (shoulders ${Math.round(Wm.shoulder_r.p[1])} cm)`); set('Arm height', 'peak', 'Unchanged');
set('Tempo', 'setup', 'Arms out 0.6 s'); set('Tempo', 'peak', '0.8 s back, 0.9 s push, 0.5 s hold, 1.0 s return');
X.measureRange(ex, meta, { pad: 4 });
const rep = X.check(ex, { planted: ['leg_r', 'leg_l'], bands: true });
rep.armErr = +worst.toFixed(2);
if (worst > 1.5) rep.bad.push(`arm off the band handle by ${worst} cm`);
X.finish(ex, rep, 'Resistance Band Standing Serratus Push');
