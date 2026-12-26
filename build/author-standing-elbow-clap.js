// Standing Elbow Clap: standing tall,
// feet hip width (planted leg contacts), arms in a goalpost: upper arms out to the sides at shoulder height, elbows bent 90
// degrees, forearms vertical, palms forward. Keeping the elbows at shoulder height and bent, the arms sweep forward until the
// forearms and palms clap together in front of the face (horizontal adduction, a bodyweight pec-deck), then open back to the
// goalpost with the shoulder blades squeezed. Bilateral and symmetric: right arm solved (elbow and wrist points, palm and
// finger direction), left copied (family b7-25.js).
const L = require('./lib');
const { V, r1 } = L;
const S = require('./families/b7-25');

const ID = 'standing-elbow-clap';
const meta = S.spec({
  id: ID, name: 'Standing Elbow Clap', url: '',
  aliases: ['Goalpost elbow clap', 'Bodyweight pec deck', 'Standing forearm clap'], secondary: ['Shoulders'], plane: 'Transverse',
  mechanics: 'Isolation (horizontal shoulder adduction with bent elbows)',
  muscles: { target: ['pec*'], synergist: ['ant_deltoid*'], stabilizer: ['serratus*', 'lat_deltoid*', 'core'] },
  notes: { pec: 'Main target: sweeps the upper arms across the front of the body.', ant_deltoid: 'Helps bring the arms forward.', serratus: 'Lets the shoulder blades wrap forward as the forearms meet.', lat_deltoid: 'Holds the elbows up at shoulder height.', core: 'Holds the trunk still.' },
  breathing: ['Breathe out as the forearms come together, breathe in as the arms open.', 'About 1 s each way'],
  rx: ['2-3', '12-20', '1-1-1-0', '3-5 times a week', 'Slower reps with a hard squeeze, then a band or pec deck'],
  phases: [
    ['setup', 'Goalpost arms', 0, 0.6, 'natural', 0.25, 'Stand tall; upper arms out at shoulder height, elbows bent 90 degrees, palms forward.'],
    ['close', 'Clap the forearms together', 0.6, 1.7, 'exhale', 0.85, 'Sweep the elbows forward until the forearms and palms meet in front of the face.'],
    ['squeeze', 'Squeeze', 1.7, 2.2, 'exhale', 0.9, 'Squeeze the forearms together; elbows stay at shoulder height.'],
    ['open', 'Open', 2.2, 3.4, 'inhale', 0.35, 'Open back to the goalpost and squeeze the shoulder blades.'],
    ['reset', 'Reset', 3.4, 3.8, 'natural', 0.25, 'Reset and go again.'],
  ],
  mistakes: [['Elbows dropping', 'Keep the upper arms at shoulder height.'], ['Shrugging', 'Keep the shoulders down.'], ['Arching the back as the arms open', 'Brace the trunk; open only as far as the shoulders allow.'], ['Rushing', 'Squeeze for a moment at the front.']],
  kin: [['Horizontal adduction', 'From arms out to the sides to forearms together in front (clinical opinion)'], ['Elbow flexion', 'About 90 degrees throughout (clinical opinion)'], ['Elbow height', 'Shoulder height throughout (clinical opinion)']],
  safety: { cautions: ['Shoulder pain when the arms are out and back: shorten the opening range.'], modify: ['Elbows a little below shoulder height.'], regressions: ['Smaller range.'], progressions: ['Hold a light band.', 'Pec deck machine.'] },
  guides: [{ id: 'elbowPath', kind: 'path', joint: 'elbow_r', from: 0.6, to: 1.7, label: 'Elbows sweep forward' }],
});

const { base, contacts } = S.standBase();
const W0 = L.fk(base, contacts), Sh = W0.shoulder_r.p;
const lerp = (a, b, f) => a.map((v, i) => v + (b[i] - v) * f);
const PHI0 = -8, PHI1 = 180 - Math.acos((Sh[2] - 4.6) / 23.5) * 180 / Math.PI; // elbow azimuth: 0 straight out to the side, 90 straight ahead; closed: elbow joint 4.6 cm off the midline
const key = (u) => {
  const ang = (1 - u) * 90, phi = (PHI0 + (PHI1 - PHI0) * u) * Math.PI / 180, E = V.add(Sh, [23.5 * Math.sin(phi), -2 - 3 * u, 23.5 * Math.cos(phi)]);   // elbow on a circle about the shoulder at about shoulder height
  const palm = [Math.cos(ang * Math.PI / 180) * 0 + Math.sin(ang * Math.PI / 180), 0, -Math.cos(ang * Math.PI / 180)];
  return { sc: { protract: r1(-6 + 14 * u), elevate: 2 }, r: { at: V.add(E, [3 * u, 25, -0.8 * u]), elbow: E, wE: 1.5, wAt: 1.5, palm, fing: [0, 1, 0], touch: u > 0.97 ? 0.7 : null }, l: 'mirror' };
};
const keys = { open: key(0), c1: key(0.25), c2: key(0.5), c3: key(0.75), closed: key(1), closedHold: key(0.985) };
const { poses, errs } = S.solveKeys(base, keys, contacts);
const P = meta.timeline.phases.map((p) => p.end), D = meta.timeline.duration, at = (a, b, f) => a + (b - a) * f;
const frames = [[0, 'open'], [P[0], 'open'], [at(P[0], P[1], 0.3), 'c1'], [at(P[0], P[1], 0.55), 'c2'], [at(P[0], P[1], 0.78), 'c3'], [P[1], 'closed'], [(P[1] + P[2]) / 2, 'closedHold'], [P[2], 'closed'],
  [at(P[2], P[3], 0.22), 'c3'], [at(P[2], P[3], 0.45), 'c2'], [at(P[2], P[3], 0.7), 'c1'], [P[3], 'open'], [D, 'open']];
let gap = [99, -99];
const { ex, sw, clr } = S.standingModule(meta, contacts, poses, S.kf(frames), { probe: (W) => { const g = S.handGap(W); gap = [Math.min(gap[0], g), Math.max(gap[1], g)]; } });
const Wo = L.fk(poses.open, contacts), Wc = L.fk(poses.closed, contacts), set = require('./families/hips').setKin(ex);
set('Horizontal adduction', 'setup', `Elbows ${r1(Wo.elbow_r.p[2] - Wo.elbow_l.p[2])} cm apart, out to the sides`); set('Horizontal adduction', 'peak', `Elbows ${r1(Wc.elbow_r.p[2] - Wc.elbow_l.p[2])} cm apart in front of the face, hand gap ${gap[0].toFixed(1)} cm`);
set('Elbow flexion', 'setup', `≈${Math.round(L.R.measures(Wo).elbowR)}°`); set('Elbow flexion', 'peak', `≈${Math.round(L.R.measures(Wc).elbowR)}°`);
set('Elbow height', 'setup', `${r1(Wo.elbow_r.p[1] - Wo.shoulder_r.p[1])} cm from shoulder height`); set('Elbow height', 'peak', `${r1(Wc.elbow_r.p[1] - Wc.shoulder_r.p[1])} cm`);
S.finish(ex, ID, sw, clr, `errs ${JSON.stringify(errs)} gap ${gap.map((v) => v.toFixed(2))}`);
if (gap[0] < -0.8) { console.error('FAIL: hands pass through each other'); process.exitCode = 1; }
