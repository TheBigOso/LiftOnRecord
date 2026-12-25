// Band Standing Face Pull to Y Raise:
// standing tall facing a power rack, feet about hip width (planted leg contacts), knees
// soft. A band is looped round the rack's upright at about face height; the hands hold the two strands, overhand, arms
// reaching toward the upright. Face pull first (author-band-face-pull.js keys: elbows high and wide, hands to the sides of
// the face, shoulders turned out so the forearms point up), then the arms press up and out overhead into a Y (about 145
// degrees of elevation, thumbs up), hold, lower back to the face-pull finish and return to straight arms under control.
// Bilateral (right arm solved with b5-bandpull armFrom, left mirrored).
const L = require('./lib');
const { V, r1, clone } = L;
const H = require('./families/hips');
const F = require('./families/b3-shoulders');
const C = require('./families/eq-cable');
const B = require('./families/b5-bandpull');
const K = require('./families/b7-08');
const X = require('./families/b8-37');

const m = K.meta({
  id: 'band-standing-face-pull-to-y-raise', name: 'Band Standing Face Pull to Y Raise', url: '',
  aliases: ['Band face pull to Y press', 'Band face pull and Y raise combo', 'Standing band pull to Y'], bodyPart: 'Shoulders (rear and side delts, rotator cuff)', secondary: ['Upper back (rhomboids, trapezius)'],
  equipment: ['Resistance band', 'Rack upright (band anchor at face height)'], mechanics: 'Compound (horizontal pull, external rotation, overhead raise)', plane: 'Multiplanar', side: 'bilateral', cam: 'threeQuarter', difficulty: 'Intermediate',
  muscles: { target: ['post_deltoid_r', 'post_deltoid_l', 'rhomboids_midtrap_r', 'rhomboids_midtrap_l'], synergist: ['infraspinatus_r', 'infraspinatus_l', 'lat_deltoid_r', 'lat_deltoid_l', 'upper_traps_r', 'upper_traps_l', 'serratus_r', 'serratus_l'], stabilizer: ['biceps_r', 'biceps_l', 'forearm_flexors_r', 'forearm_flexors_l', 'core'] },
  notes: { post_deltoid_r: 'Draws the elbows back in the face pull (Reinold 2007).', rhomboids_midtrap_r: 'Squeeze the shoulder blades together at the face-pull finish (clinical opinion).', infraspinatus_r: 'Turns the shoulders out so the forearms point up (Sung 2023).', lat_deltoid_r: 'Raises the arms into the Y (clinical opinion).', upper_traps_r: 'Upward rotation of the shoulder blades as the arms go overhead; the Y position also loads the lower trapezius (Ekstrom 2003).', serratus_r: 'Rotates the shoulder blades upward overhead (Ekstrom 2003).', biceps_r: 'Hold the elbow angle in the pull (clinical opinion).', forearm_flexors_r: 'Grip the band (clinical opinion).', core: 'Stops the ribs flaring as the arms go up (clinical opinion).' },
  breathing: { pattern: 'Breathe out through the pull and the raise, breathe in as the arms come back.', cadence: '1.2 s pull, 1 s raise, 0.5 s hold, 1 s down, 1.8 s back' },
  rx: { reps: '10-15', tempo: '1-1-1-2', progression: 'Stronger band, or step farther from the rack' },
  phases: [
    { id: 'setup', label: 'Arms reaching', end: 0.6, cue: 'Face the rack, band at face height, hands overhand on the strands, arms reaching forward.', w: 0.1 },
    { id: 'pull', label: 'Face pull', end: 1.8, breath: 'exhale', cue: 'Pull the elbows back and out, high, then turn the forearms up so the hands finish beside the face.', w: 0.75 },
    { id: 'raise', label: 'Press into a Y', end: 2.8, breath: 'exhale', cue: 'Press the hands up and out overhead into a Y, thumbs up, ribs down.', w: 1 },
    { id: 'hold', label: 'Hold the Y', end: 3.3, cue: 'Hold the Y; shoulders down away from the ears.', w: 1 },
    { id: 'lower', label: 'Back to the face pull', end: 4.3, breath: 'inhale', cue: 'Bring the hands back down beside the face, elbows high.', w: 0.6 },
    { id: 'return', label: 'Arms forward', end: 6.1, breath: 'inhale', cue: 'Let the arms reach forward slowly against the band.', w: 0.15 },
    { id: 'reset', label: 'Reset', end: 6.6, cue: 'Short pause with the arms long; repeat.', w: 0.1 },
  ],
  mistakes: [['Arching the low back as the arms go up', 'Ribs down, glutes tight; raise only as high as the trunk stays still.'], ['Elbows dropping in the face pull', 'Keep the elbows at about shoulder height.'], ['Shrugging overhead', 'Reach long but keep the shoulders away from the ears.'], ['Letting the band snap the arms forward', 'Return over about 2 s.']],
  kin: [['Elbow height', 'Elbows at about shoulder height at the face-pull finish (clinical opinion)', []], ['External rotation', 'Forearms turn up at the end of the pull (Sung 2023)', ['sung2023']], ['Y raise', 'Arms overhead at about 135-150 degrees in a Y; the prone Y loads the lower trapezius (Ekstrom 2003)', ['ekstrom2003']], ['Band', 'Elastic resistance from in front at face height (Andersen 2010)', ['andersen2010']], ['Tempo', 'Controlled, slower back (clinical opinion)', []]],
  safety: { cautions: ['Shoulder pinch overhead: stop the Y lower or go back to the face pull only.'], modify: ['Lighter band.'], regressions: ['Band face pull.', 'Resistance band standing Y raise.'], progressions: ['Stronger band.', 'A 2 s hold in the Y.'] },
  act: { post_deltoid_r: [0.1, 0.65], post_deltoid_l: [0.1, 0.65], rhomboids_midtrap_r: [0.1, 0.6], rhomboids_midtrap_l: [0.1, 0.6], infraspinatus_r: [0.08, 0.5], infraspinatus_l: [0.08, 0.5], lat_deltoid_r: [0.08, 0.55], lat_deltoid_l: [0.08, 0.55], upper_traps_r: [0.08, 0.45], upper_traps_l: [0.08, 0.45], serratus_r: [0.06, 0.4], serratus_l: [0.06, 0.4], biceps_r: [0.08, 0.2], biceps_l: [0.08, 0.2], forearm_flexors_r: [0.15, 0.25], forearm_flexors_l: [0.15, 0.25], core: [0.1, 0.25] },
  guides: [{ id: 'handPath', kind: 'path', joint: 'wrist_r', from: 0.6, to: 2.8, label: 'Hands to the face, then up into a Y' }],
  checks: { plantedContacts: ['leg_r', 'leg_l'] },
});

const st = F.standing({ stance: 12, knee: 6 });
const S0 = L.fk(st.pose, st.contacts).shoulder_r.p;
const AY = X.ENV('AY', 152), AX = X.ENV('AX', 112);
const RK = B.rackAnchor({ x: r1(S0[0] + AX), y: AY });
const ANCHOR = RK.anchor;
// face-pull keys as in author-band-face-pull.js
const U0 = V.norm(V.sub(ANCHOR, S0).map((v, i) => (i === 2 ? v + 30 : v))), U1 = V.norm([-0.2, 0.06, 1]);
const F1 = V.norm([0.4, 1, -0.08]);
const PALM0 = [0, -1, 0], PALM1 = V.norm([1, -0.15, -0.25]);
const UY = V.norm([X.ENV('YX', 0.3), 0.82, 0.48]), PALMY = V.norm([0.85, 0.1, -0.5]);
const FS = [0, 0.2, 0.4, 0.6, 0.75, 0.9, 1], YS = [0.33, 0.66, 1];
const poses = {}, err = {};
let g = { plane: 75, elev: 95, axial: 0, flex: 15, pron: 170 };
FS.forEach((f, i) => {
  const e = B.ease(f), rot = Math.max(0, (f - 0.55) / 0.45);
  const q = B.armFrom(st.pose, st.contacts, { sc: { protract: r1(6 - 20 * e), elevate: r1(2 * e) }, u: B.slerp(U0, U1, e), fTo: ANCHOR, f: F1, fMix: B.ease(rot), flexCap: 0.3, palm: B.slerp(PALM0, PALM1, B.ease(rot)), guess: g });
  err[`p${i}`] = q.__err; g = F.armGuess(q); poses[`p${i}`] = F.mirrorArm(q);
});
YS.forEach((f, i) => {
  const e = B.ease(f);
  const q = B.armFrom(st.pose, st.contacts, { sc: { protract: r1(-14 + 10 * e), elevate: r1(2 + 12 * e) }, u: B.slerp(U1, UY, e), f: B.slerp(F1, UY, e), fMix: 1, flexCap: 0.3, palm: B.slerp(PALM1, PALMY, e), guess: g });
  err[`y${i + 1}`] = q.__err; g = F.armGuess(q); poses[`y${i + 1}`] = F.mirrorArm(q);
});
poses.yHold = clone(poses.y3); poses.yHold.ch.sc_r.elevate = poses.yHold.ch.sc_l.elevate = r1(poses.y3.ch.sc_r.elevate - 2);
const ph = Object.fromEntries(m.timeline.phases.map((p) => [p.id, p])), DUR = m.timeline.duration;
const tAt = (a, b, f) => +(a + (b - a) * f).toFixed(3);
const keyframes = [{ t: 0, pose: 'p0' }, { t: ph.pull.start, pose: 'p0' }];
FS.slice(1).forEach((f, i) => keyframes.push({ t: tAt(ph.pull.start, ph.pull.end, f), pose: `p${i + 1}` }));
YS.forEach((f, i) => keyframes.push({ t: tAt(ph.raise.start, ph.raise.end, f), pose: `y${i + 1}` }));
keyframes.push({ t: ph.hold.end, pose: 'yHold' });
['y2', 'y1'].forEach((n, i) => keyframes.push({ t: tAt(ph.lower.start, ph.lower.end, YS[1 - i] === 0.66 ? 0.34 : 0.67), pose: n }));
keyframes.push({ t: ph.lower.end, pose: 'p6' });
[...FS].reverse().slice(1).forEach((f, i) => keyframes.push({ t: tAt(ph.return.start, ph.return.end, 1 - f), pose: `p${FS.length - 2 - i}` }));
keyframes.push({ t: DUR, pose: 'p0' });

const ex = H.module_(m, st.contacts, poses, keyframes);
ex.props = [RK.rack, RK.band];
const rep = B.scan(ex, { strands: B.rackStrands(ANCHOR) });
B.gate(m.exercise.id, rep, { minLine: 1 });
C.limits(poses);
const Wb = L.fk(poses.p0, st.contacts), Wf = L.fk(poses.p6, st.contacts), Wy = L.fk(poses.y3, st.contacts), set = H.setKin(ex), d = (v) => `≈${Math.round(v)}°`;
const elevOf = (W) => V.angle(V.sub(W.elbow_r.p, W.shoulder_r.p), V.sub(W.pelvis.p, W.neck_c7.p));
const foreUp = (W) => V.angle(V.sub(W.wrist_r.p, W.elbow_r.p), [0, 1, 0]);
set('Elbow height', 'setup', `Arms reaching to the upright, ${d(elevOf(Wb))} of elevation`); set('Elbow height', 'peak', `${d(elevOf(Wf))} of elevation at the face-pull finish`);
set('External rotation', 'setup', `Forearm in line with the band (${d(foreUp(Wb))} from vertical)`); set('External rotation', 'peak', `Forearm ${d(foreUp(Wf))} from vertical, hands beside the face`);
set('Y raise', 'setup', 'From the face-pull finish'); set('Y raise', 'peak', `Upper arm ${d(elevOf(Wy))} of elevation, elbow ${d(C.elbowAng(Wy))}, hands ${Math.round(Wy.wrist_r.p[2] - Wy.wrist_l.p[2])} cm apart`);
set('Band', 'setup', `Looped round the upright ${ANCHOR[1]} cm high, ${Math.round(ANCHOR[0] - S0[0])} cm in front of the shoulders; strands ${rep.strand[0]} cm`); set('Band', 'peak', `Strands ${rep.strand[1]} cm; clear of the face by ${rep.line.d} cm or more`);
set('Tempo', 'setup', 'Pause 0.6 s with the arms long'); set('Tempo', 'peak', '1.2 s pull, 1 s raise, 0.5 s hold, 1 s down, 1.8 s back');
console.log(`Face Pull to Y: wrote ${K.finish(ex, rep, { measure: 'kneeFlexion' })}\n  keys ${JSON.stringify(err)}\n  ${JSON.stringify(rep)}`);
