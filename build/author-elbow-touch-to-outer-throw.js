// Elbow Touch to Outer Throw: standing
// tall, feet hip width (planted leg contacts). Start with the elbows bent 90 degrees at shoulder height and the forearms and
// palms pressed together in front of the face (elbows touching). Then throw the arms open: the elbows straighten as the arms
// sweep out to the sides at shoulder height, palms forward, ending a little behind the body line with the chest open and the
// shoulder blades squeezed. Bring the arms back in to the elbow touch. Bilateral and symmetric: right arm solved (elbow and
// wrist points, palm and finger direction), left copied (family b7-25.js).
const L = require('./lib');
const { V, r1 } = L;
const S = require('./families/b7-25');

const ID = 'elbow-touch-to-outer-throw';
const meta = S.spec({
  id: ID, name: 'Elbow Touch to Outer Throw', url: '',
  aliases: ['Elbow touch and fling', 'Elbow squeeze to arm opener', 'Elbow touch to T throw'], secondary: ['Shoulders', 'Upper Back'], plane: 'Transverse',
  mechanics: 'Compound (horizontal shoulder adduction and abduction with elbow extension)',
  muscles: { target: ['pec*'], synergist: ['ant_deltoid*', 'post_deltoid*', 'rhomboids_midtrap*'], stabilizer: ['lat_deltoid*', 'triceps*', 'core'] },
  notes: { pec: 'Main target: brings the elbows together in front and slows the throw at the end.', ant_deltoid: 'Helps bring the arms forward.', post_deltoid: 'Throws the arms open.', rhomboids_midtrap: 'Squeeze the shoulder blades as the arms open.', lat_deltoid: 'Holds the arms at shoulder height.', triceps: 'Straightens the elbows in the throw.', core: 'Holds the trunk still.' },
  breathing: ['Breathe out as the elbows meet, breathe in as the arms open.', 'About 1 s per phase'],
  rx: ['2-3', '10-15', '1-0.5-0.6-0.5', '3-5 times a week', 'Faster throws with a firm stop, then light bands'],
  phases: [
    ['setup', 'Elbows together', 0, 0.6, 'natural', 0.5, 'Stand tall; elbows bent at shoulder height, forearms and palms pressed together in front of the face.'],
    ['squeeze', 'Squeeze the elbows', 0.6, 1.1, 'exhale', 0.85, 'Squeeze the elbows and forearms together.'],
    ['throw', 'Throw the arms open', 1.1, 1.8, 'inhale', 0.6, 'Throw the arms out to the sides as the elbows straighten, palms forward.'],
    ['open', 'Chest open', 1.8, 2.3, 'natural', 0.45, 'Arms long at shoulder height, chest open, shoulder blades squeezed.'],
    ['return', 'Back to the elbow touch', 2.3, 3.4, 'exhale', 0.75, 'Bend the elbows and sweep them back together in front.'],
    ['reset', 'Reset', 3.4, 3.8, 'natural', 0.5, 'Reset and go again.'],
  ],
  mistakes: [['Arms dropping in the throw', 'Keep the arms at shoulder height.'], ['Flinging past a comfortable range', 'Stop with the arms just behind the body line.'], ['Arching the back', 'Brace the trunk.'], ['Shrugging', 'Keep the shoulders down.']],
  kin: [['Horizontal adduction', 'From forearms together in front to arms out to the sides (clinical opinion)'], ['Elbow flexion', 'About 90 degrees at the touch, nearly straight in the throw (clinical opinion)']],
  safety: { cautions: ['Shoulder pain at the open position: stop the throw at the body line.'], regressions: ['Slow, controlled opening.'], progressions: ['Light band across the back.'] },
  guides: [{ id: 'handPath', kind: 'path', joint: 'wrist_r', from: 1.1, to: 1.8, label: 'Arms thrown open' }],
});

const { base, contacts } = S.standBase();
const W0 = L.fk(base, contacts), Sh = W0.shoulder_r.p, D2R = Math.PI / 180;
const PHI_IN = 180 - Math.acos((Sh[2] - 4.6) / 23.5) / D2R, PHI_OUT = -12;
const key = (u) => {   // u 0 = elbows together, 1 = arms open
  const phi = (PHI_IN + (PHI_OUT - PHI_IN) * u) * D2R, dir = [Math.sin(phi), 0, Math.cos(phi)], E = V.add(Sh, [23.5 * dir[0], -5 + 4 * u, 23.5 * dir[2]]);
  const fa = V.norm(V.add(V.scale([0.12, 1, -0.03], 1 - u), V.scale(dir, u * 1.6)));                  // forearm turns from vertical to in line with the upper arm
  const palm = V.norm(V.add(V.scale([0, 0, -1], 1 - u), V.scale([1, 0, -0.2], u + 0.01)));
  return { sc: { protract: r1(8 - 16 * u), elevate: 2 }, r: { at: V.add(E, V.scale(fa, 25.7)), wAt: 1.5, elbow: E, wE: 1.2, palm, fing: fa, wF: 1.5, touch: u < 0.03 ? 0.7 : null }, l: 'mirror' };
};
const keys = { touch: key(0), touchHold: key(0.015), t1: key(0.3), t2: key(0.6), t3: key(0.85), open: key(1) };
const { poses, errs } = S.solveKeys(base, keys, contacts);
const P = meta.timeline.phases.map((p) => p.end), D = meta.timeline.duration, at = (a, b, f) => a + (b - a) * f;
const frames = [[0, 'touch'], [P[0], 'touch'], [(P[0] + P[1]) / 2, 'touchHold'], [P[1], 'touch'], [at(P[1], P[2], 0.3), 't1'], [at(P[1], P[2], 0.58), 't2'], [at(P[1], P[2], 0.82), 't3'], [P[2], 'open'], [P[3], 'open'],
  [at(P[3], P[4], 0.25), 't3'], [at(P[3], P[4], 0.5), 't2'], [at(P[3], P[4], 0.75), 't1'], [P[4], 'touch'], [D, 'touch']];
let gap = [99, -99];
const { ex, sw, clr } = S.standingModule(meta, contacts, poses, S.kf(frames), { probe: (W) => { const g = S.handGap(W); gap = [Math.min(gap[0], g), Math.max(gap[1], g)]; } });
const Wt = L.fk(poses.touch, contacts), Wo = L.fk(poses.open, contacts), set = require('./families/hips').setKin(ex);
set('Horizontal adduction', 'setup', `Elbows ${r1(Wt.elbow_r.p[2] - Wt.elbow_l.p[2])} cm apart in front of the face`); set('Horizontal adduction', 'peak', `Wrists ${r1(Wo.wrist_r.p[0] - Wo.shoulder_r.p[0])} cm from the shoulder line (arms out to the sides)`);
set('Elbow flexion', 'setup', `≈${Math.round(L.R.measures(Wt).elbowR)}°`); set('Elbow flexion', 'peak', `≈${Math.round(L.R.measures(Wo).elbowR)}° in the throw`);
S.finish(ex, ID, sw, clr, `errs ${JSON.stringify(errs)} gap ${gap.map((v) => v.toFixed(2))}`);
if (gap[0] < -0.8) { console.error('FAIL: hands pass through each other'); process.exitCode = 1; }
