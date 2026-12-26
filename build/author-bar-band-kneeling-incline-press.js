// Bar Band Kneeling Incline Press.
// Tall kneeling on a mat, knees hip width, toes tucked (planted leg
// contacts, b5-cablepush tallKneel), facing away from a rack. A light bar is held overhand in both hands a little wider
// than the shoulders; a band runs from each end of the bar back to a rack upright behind, low (about hip height), so the
// band pulls back and down. From the bar at the upper chest (elbows about 45 degrees from the trunk), the bar is pressed
// up and forward along an incline (about 40 degrees above horizontal) until the arms are straight, then lowered back to
// the chest under control. Grip width constant (rigid bar). Bilateral (right arm solved, left mirrored; b7-07 build).
const L = require('./lib');
const { V, r1, clone } = L;
const F = require('./families/b3-shoulders');
const P = require('./families/b5-cablepush');
const B5 = require('./families/b5-bandpush');
const G = require('./families/b6-10');
const EQ = require('./families/equip');
const X = require('./families/b7-07');
const B8 = require('./families/b8-36');
const ID = 'bar-band-kneeling-incline-press';
const ENV = (k, d) => +(process.env[k] ?? d);
const meta = B8.meta({
  id: ID, name: 'Bar Band Kneeling Incline Press', url: '',
  aliases: ['Kneeling band bar incline press', 'Band bar kneeling incline chest press', 'Tall-kneeling resistance band bar press'],
  bodyPart: 'Chest', secondary: ['Shoulders (front)', 'Upper Arms (triceps)'], equipment: ['Band bar (light bar)', 'Resistance band (two)', 'Rack (band anchor)', 'Mat'], difficulty: 'Intermediate',
  mechanics: 'Compound (shoulder flexion and horizontal adduction, elbow extension)', plane: 'Sagittal', laterality: 'Bilateral, symmetric',
  muscles: { target: ['pec*', 'ant_deltoid*'], synergist: ['triceps*', 'serratus*'], stabilizer: ['core', 'glute_max*', 'forearm_flexors*', 'rhomboids_midtrap*'] },
  notes: { pec: 'Main pusher; the incline line biases the upper (clavicular) fibres (Rodríguez-Ridao 2020).', ant_deltoid: 'Flexes the shoulders to press up and forward.', triceps: 'Straighten the elbows to finish.', serratus: 'Carries the shoulder blades forward at the end of the press.', core: 'Keeps the trunk tall against the band.', glute_max: 'Keep the hips extended in tall kneeling.', forearm_flexors: 'Grip the bar.', rhomboids_midtrap: 'Control the shoulder blades on the return.' },
  breathing: ['Breathe out as you press, in as the bar returns.', 'About 1.1 s press, short pause, about 1.8 s back'],
  rx: ['3', '10-15', '1 s press, pause, 2 s back', '2-3 times a week', 'Heavier bands, then a slower return'],
  phases: B8.phases5(['Bar at the chest', 'Press up and forward', 'Arms straight', 'Return slowly', 'Pause'], [
    'Kneel tall facing away from the rack; bar at the upper chest, hands a little wider than the shoulders, elbows about 45 degrees from the trunk.',
    'Press the bar up and forward along an incline until the arms are straight.',
    'Arms straight, shoulders down; do not lean back.',
    'Let the bar come back to the upper chest under control.',
    'Short pause with the bands still taut.']),
  mistakes: [['Leaning back or sitting onto the heels', 'Squeeze the glutes and stay tall; use lighter bands.'], ['Pressing straight forward', 'Aim up and forward, about 40 degrees above horizontal.'], ['Elbows flaring to 90 degrees', 'Keep the elbows about 45 degrees from the trunk.'], ['Letting the bands snap the bar back', 'Return over about 2 s.']],
  kin: [['Press angle', 'About 30-45 degrees above horizontal, the line of an incline press (Rodríguez-Ridao 2020)', ['rodriguez2020']], ['Elbow flexion', 'About 90-110 degrees at the chest to nearly straight (common coaching)'], ['Grip width', 'A little wider than the shoulders, fixed on the bar (common coaching)'], ['Band', 'From each end of the bar back to a low anchor behind; elastic resistance can match free weights (Andersen 2010)', ['andersen2010']], ['Kneeling', 'Tall kneeling, hips extended (common coaching)'], ['Tempo', 'About 1 s press and 2 s return (clinical opinion)']],
  sources: ['rodriguez2020', 'andersen2010'],
  safety: { cautions: ['Pad the knees.'], modify: ['Lighter bands.', 'Half kneeling for balance.'], regressions: ['Band incline chest press.'], progressions: ['Heavier bands.', 'Barbell incline bench press.'] },
  camera: 'threeQuarter', planted: ['leg_r', 'leg_l'], measure: 'kneeFlexion',
});
const kn = P.tallKneel({ toePitch: 78 });
const P0 = clone(kn.pose); P0.ch.neck_c7 = { rot: 0, flex: 0 }; P0.ch.head_c1 = { rot: 0, flex: -2 };
const W0 = L.fk(P0, kn.contacts), S0 = W0.shoulder_r.p;
const HALF = ENV('HALF', 28), ANG = ENV('ANG', 40) * Math.PI / 180;
const grip = (f) => (W) => {
  const S = W.shoulder_r.p, e = G.ease(f);
  const g0 = [S[0] + ENV('BX', 10.5) + 6, S[1] - ENV('BY', 4) - 2, HALF];
  const R1 = L.reach(8) + 5, dz = HALF - S[2], rh = Math.sqrt(R1 * R1 - dz * dz), g1 = [S[0] + rh * Math.cos(ANG), S[1] + rh * Math.sin(ANG), HALF];
  const g = G.lerp(g0, g1, e), dir = V.norm([Math.cos(ANG), Math.sin(ANG), 0]);
  const E = F.elbowFor(S, V.sub(g, V.scale(dir, 6)), G.lerp([-0.5, -0.6, 0.7], [-0.2, -1, 0.3], f));
  return { grip: g, axis: [0, 0, 1], palm: dir, wPalm: 1.5, elbow: E, wElbow: 0.4, guess: { plane: 60, elev: 60 + 60 * f, axial: 40, flex: 100 - 90 * f, pron: 0 } };
};
const RW = 120, RX = r1(W0.pelvis.p[0] - ENV('RX', 70)), AY = ENV('AY', 95);
const rk = EQ.rack({ x: RX, width: RW, hookY: 140, id: 'rack' });
B8.gripBuild(meta, {
  bodyAt: () => P0, contacts: kn.contacts, grip, sc: (f) => ({ protract: r1(-6 + 16 * G.ease(f)), elevate: 0 }), bands: true, minLine: 0.3, skip: /^(hand|thumb|forearm)_/,
  props: ({ W0: A }) => [{ id: 'mat', kind: 'mat', center: [r1(A.knee_r.p[0] - 8), 0, 0], size: [55, 1.5, 60] }, rk.prop, B8.bandBar(), ...B5.bandProps({ anchor: [RX, AY, RW / 2], color: B5.COLOR.medium })],
  rows: (set, { W0: A, WN, rep }) => {
    set('Press angle', 'setup', `Bar at the upper chest, ${Math.round(ANG * 180 / Math.PI)}° press line above horizontal`); set('Press angle', 'peak', `Arms straight up and forward (upper arm ${X.d0(G.humElev(WN))} from the trunk)`);
    set('Elbow flexion', 'setup', X.d0(X.elbowAng(A))); set('Elbow flexion', 'peak', X.d0(X.elbowAng(WN)));
    set('Grip width', 'setup', `Hands ${2 * HALF} cm apart on a 120 cm bar`); set('Grip width', 'peak', 'Unchanged');
    set('Band', 'setup', `From each hand back to the rack uprights ${AY} cm up, ${r1(S0[0] - RX)} cm behind the shoulders; ${rep.strand ? rep.strand[0] : ''} cm`); set('Band', 'peak', `${rep.strand ? rep.strand[1] : ''} cm at lockout`);
    set('Kneeling', 'setup', 'Tall kneeling, hips over the knees'); set('Kneeling', 'peak', 'Unchanged');
    set('Tempo', 'setup', 'Pause 0.6 s at the chest'); set('Tempo', 'peak', '1.1 s press, 0.4 s hold, 1.8 s back');
  },
});
const exw = require(`../src/exercises/${ID}.json`), bc = B8.barClear(exw);
console.log(`  bar clearance ${JSON.stringify(bc)}`);
if (bc.d < 0) { console.error(`FAIL ${ID}: bar through the body`); process.exitCode = 1; }
