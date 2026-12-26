// Dumbbell Seated Alternating Arnold Press.
// Seated on the adjustable bench (back pad 85 degrees, back on the pad, feet planted), both dumbbells in front
// of the shoulders at chin height, palms facing you, elbows in front. The right elbow opens out, the palm turns forward
// and the dumbbell presses overhead, then comes back down while the left waits at the chin; then the left arm does the
// same. Arm path from the seated Arnold press (author-dumbbell-arnold-press.js). Bilateral, alternating.
const L = require('./lib');
const { V, r1, clone } = L;
const B = require('./families/b8-43');
const { F, S, H } = B;

const meta = B.meta({
  id: 'dumbbell-seated-alternating-arnold-press', name: 'Dumbbell Seated Alternating Arnold Press', url: '',
  aliases: ['Alternating seated Arnold press', 'Seated alternate Arnold press'],
  bodyPart: 'Shoulders (deltoids)', secondary: ['Upper arms (triceps)', 'Upper back (trapezius)'], equipment: ['Dumbbell', 'Adjustable bench'],
  difficulty: 'Intermediate', mechanics: 'Compound (shoulder and elbow, with forearm rotation)', plane: 'Multiplanar', laterality: 'Bilateral (alternating)', side: 'bilateral',
  muscles: { target: ['ant_deltoid*', 'lat_deltoid*'], synergist: ['triceps*', 'pec*', 'upper_traps*', 'serratus*'], stabilizer: ['infraspinatus*', 'post_deltoid*', 'core'] },
  notes: {
    'ant_deltoid*': 'Works through the whole rep and most at the start, with the elbow in front; pressing gave the highest anterior deltoid activity of the exercises tested (Campos 2020).',
    'lat_deltoid*': 'Takes over as the elbow opens out to the side during the turn and press (clinical opinion).',
    'triceps*': 'Straightens the elbow from the deeply bent start to the top.', 'pec*': 'The clavicular head helps at the start, with the elbow in front of the chest.',
    'upper_traps*': 'Upward rotation of the shoulder blade overhead.', 'serratus*': 'Upward rotation of the shoulder blade so the arm can finish overhead.',
    'infraspinatus*': 'Rotator cuff: controls the turn of the upper arm.', 'post_deltoid*': 'Steadies the shoulder as the arm rotates out.',
    core: 'Keeps the back on the pad while one side works; seated presses need less trunk work than standing ones (Saeterbakken 2012).',
  },
  breathing: ['Breathe out as each arm turns and presses, breathe in as it comes down.', 'About 1.6 s up, short pause, about 2 s down per arm'],
  rx: ['3', '6-10 per arm', 'Controlled, about 2 s up and 2 s down', '1-2 times a week', 'Add reps, then weight'],
  phases: [['setup', 'Palms toward you, chin height', 0, 0.7, 'inhale', 0.25, 'Sit tall with your back on the pad, feet flat. Both dumbbells at chin height, palms facing you, elbows in front.'],
    ['pressR', 'Right arm: turn and press', 0.7, 2.3, 'exhale', 1, 'Breathe out, open the right elbow and turn the palm forward as you press up; the left dumbbell stays at the chin.'],
    ['topR', 'Right arm overhead', 2.3, 2.6, 'hold', 0.8, 'Right arm nearly straight overhead, palm forward; back stays on the pad.'],
    ['lowerR', 'Right arm down', 2.6, 4.6, 'inhale', 0.7, 'Lower and turn the right palm back toward you, elbow in front.'],
    ['pressL', 'Left arm: turn and press', 4.6, 6.2, 'exhale', 1, 'Now the left: open, turn and press while the right holds at the chin.'],
    ['topL', 'Left arm overhead', 6.2, 6.5, 'hold', 0.8, 'Left arm nearly straight overhead, palm forward.'],
    ['lowerL', 'Left arm down', 6.5, 8.5, 'inhale', 0.7, 'Lower and turn the left palm back toward you.'],
    ['reset', 'Both at the chin', 8.5, 9.1, 'hold', 0.25, 'Brief pause with both dumbbells at the chin and repeat.']],
  mistakes: [['Letting the waiting arm drop', 'Keep the waiting dumbbell at chin height, palm toward you.'],
    ['Arching off the pad', 'Keep the ribs down and the back on the pad; lighten the load.'], ['Rotating first, then pressing', 'Blend the turn and the press into one smooth arc.']],
  kin: [['Shoulder elevation', 'Upper arm in front at about chest height to about 160-170 degrees overhead (clinical opinion)'],
    ['Elbow flexion', 'Deeply bent at the start to nearly straight at the top (clinical opinion)'],
    ['Forearm rotation', 'Palm toward the face at the start, palm forward at the top (clinical opinion)'],
    ['Opposite arm', 'Holds still at chin height (clinical opinion)']],
  sources: ['campos2020', 'saeterbakken2012', 'saeterbakken2013'],
  safety: { cautions: ['A pinching feeling in the front or top of the shoulder during the turn is a reason to stop.', 'No study measured the Arnold press directly; the muscle roles are inferred from shoulder press EMG and anatomy.'],
    modify: ['Shoulder pain in the opening turn: press with the palms facing in.'], regressions: ['Seated Arnold press (both arms together).', 'Seated dumbbell shoulder press.'], progressions: ['Standing alternating Arnold press.', 'Slower lowering.'] },
  camera: 'threeQuarter', planted: ['leg_r', 'leg_l'],
  guides: [{ id: 'dbPath', kind: 'path', joint: 'wrist_r', from: 0.7, to: 2.3, label: 'Open, turn and press' }],
});
const base = F.seated({ angle: 85 });
const D2R = Math.PI / 180, ss = B.ss;
function targets(f, Sh) {
  const plane = (85 - 55 * ss(f / 0.8)) * D2R, elev = (55 + (158 - 55) * f) * D2R;
  const dir = [Math.sin(elev) * Math.sin(plane), -Math.cos(elev), Math.sin(elev) * Math.cos(plane)];
  const e = V.add(Sh, V.scale(dir, L.UA)), wLow = V.add(e, [0, L.FA, 0]);
  const reach = L.reach(12), wTop = V.add(Sh, [3, Math.sqrt(reach * reach - 9 - 4), 2]);
  const k = ss((f - 0.45) / 0.55), wrist = V.add(V.scale(wLow, 1 - k), V.scale(wTop, k));
  const th = Math.PI * ss(f / 0.8);
  return { wrist, hint: dir, palm: [-Math.cos(th), 0, -Math.sin(th)] };
}
const keysF = { start: 0, a20: 0.2, a40: 0.4, a60: 0.6, a80: 0.8, top: 1 };
const list = Object.entries(keysF).map(([n, f]) => [n, (W, Sh) => { const t = targets(f, Sh); return { wrist: t.wrist, hint: t.hint, palm: t.palm, wristFlex: -5 }; }, { protract: r1(6 - 3 * f), elevate: r1(12 * f * f) }]);
const { P, maxErr } = B.armSeq(base.pose, list, { plane: 85, elev: 55, axial: 0, flex: 125, pron: 5 });
P.topHold = clone(P.top); P.topHold.ch.elbow_r.flex = r1(P.top.ch.elbow_r.flex + 2);
const poses = { both: B.bi(base.pose, P.start) };
const KK = ['a20', 'a40', 'a60', 'a80', 'top', 'topHold'];
for (const k of KK) { poses[`R_${k}`] = B.alt(base.pose, P[k], P.start); poses[`L_${k}`] = B.alt(base.pose, P.start, P[k]); }
const T = B.phaseT(meta);
const rep1 = (sd, s, h, l) => [...B.run(['a20', 'a40', 'a60', 'a80', 'top'].map((k) => `${sd}_${k}`), T[s].start, T[s].end), [T[h].end, `${sd}_topHold`],
  ...B.run(['a80', 'a60', 'a40', 'a20'].map((k) => `${sd}_${k}`).concat(['both']), T[l].start, T[l].end)];
const keyframes = B.kf([[0, 'both'], [0.7, 'both'], ...rep1('R', 'pressR', 'topR', 'lowerR'), ...rep1('L', 'pressL', 'topL', 'lowerL'), [meta.timeline.duration, 'both']]);
const Wb = L.fk(poses.both, base.contacts), Wt = L.fk(poses.R_top, base.contacts);
B.finish(meta, base, poses, keyframes, {
  props: [base.bench.prop, ...F.DUMBBELLS], pad: base.bench, box: { center: base.bench.prop.center, size: base.bench.prop.size }, measure: 'rootTravel', measurePad: 1, info: { maxErr },
  kin: (set) => {
    set('Shoulder elevation', 'setup', `≈${Math.round(S.humElev(Wb))}° (upper arm vs trunk)`); set('Shoulder elevation', 'peak', `≈${Math.round(S.humElev(Wt))}° (pressing arm)`);
    set('Elbow flexion', 'setup', `≈${Math.round(S.elbowAng(Wb))}°`); set('Elbow flexion', 'peak', `≈${Math.round(S.elbowAng(Wt))}° (nearly straight)`);
    set('Forearm rotation', 'setup', 'palms toward the face'); set('Forearm rotation', 'peak', 'pressing palm forward');
    set('Opposite arm', 'setup', 'both dumbbells at chin height'); set('Opposite arm', 'peak', `holds at the chin (elbow ≈${Math.round(S.elbowAng(Wt, 'l'))}°)`);
  },
});
