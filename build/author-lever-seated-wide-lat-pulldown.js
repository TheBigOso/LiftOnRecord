// Machine Seated Wide Lat Pulldown: seated in a
// plate-loaded pulldown (prop kind 'lever_machine', type pulldown: arms hanging from a pivot high behind the athlete),
// thighs under the roller pad, feet flat. Palms forward on horizontal handles set wide (hands about 1.5 shoulder widths
// apart): from the arms long overhead in a wide V, the handles ride the lever arc down and slightly back to beside the
// shoulders, elbows driving down and out to the sides, then rise again. Bilateral, right arm solved on the arc and mirrored.
// Family build/families/gear-g3m.js (arcPress); meta from build/families/b8-06.js.
const L = require('./lib');
const { V, r1 } = L;
const H = require('./families/hips');
const G3 = require('./families/gear-g3m');
const F = require('./families/b8-06');
const meta = F.meta({
  id: 'lever-seated-wide-lat-pulldown', name: 'Machine Seated Wide Lat Pulldown', base: 'lever-front-pulldown', url: F.gv('videos', 19616, 'lever-seated-wide-lat-pulldown-male'),
  aliases: ['Wide-grip machine pulldown', 'Plate-loaded wide pulldown', 'Seated wide lever pulldown'],
  cues: ['Sit with the thighs under the roller and the feet flat; reach up and take the wide handles, palms forward, arms long in a wide V.', 'Breathe out and pull the handles down and slightly back, elbows driving down and out to the sides.', 'Squeeze the shoulder blades down with the hands beside the shoulders and the chest up.', null, null],
  kin: [['Elbow flexion', 'From nearly straight overhead to well bent beside the shoulders (clinical opinion)'], ['Shoulder', 'From the arms overhead to the upper arms down and out to the sides (clinical opinion)'], ['Grip', 'Pronated and wide: about 1.5 shoulder widths (clinical opinion)'], ['Lever', 'The handles ride an arc down and slightly back from a pivot behind the head (clinical opinion)'], ['Pulldown EMG', 'Front pulldowns load the latissimus dorsi more than behind-the-neck pulldowns; grip width changed lat activity only a little (Signorile 2002)', ['signorile2002']], ['Tempo', 'About 1.3 s down and 2 s up (clinical opinion)']],
});
const R = G3.arcPress(meta, {
  type: 'pulldown', seq: true, NK: 12, params: { stack: null },
  arc: (W0, S) => ({ G0: [r1(S[0] + 3), r1(S[1] + 6), r1(S[2] + 30)], G1: [r1(S[0] + 12), r1(S[1] + 44), r1(S[2] + 30)], radius: 100, side: 1 }),
  extra: (W0) => { const top = Math.max(W0.knee_r.p[1], W0.hip_r.p[1]) + 8.5; return { pads: [{ c: [r1(W0.knee_r.p[0] - 10), r1(top + 5.5), 0], size: [44, 11], kind: 'roller', post: true }] }; },
  palm: () => [1, 0, 0], wPalm: 0.4, g0: { plane: 10, elev: 80, axial: -70, pron: 80, flex: 110 }, g1: { plane: 20, elev: 155, axial: 0, pron: 80, flex: 15 },
  elbow0: (W0, S) => V.add(S, V.scale(V.norm([0.05, -0.55, 0.83]), L.UA)),
  elbow1: (W0, S, Fr, G0, G1) => V.add(S, V.scale(V.norm(V.sub(G1, S)), L.UA)),
  partSkip: { seat: /^(hand|thumb|forearm)_/, pad0: /^(hand|thumb|forearm)_/ },
});
G3.kinPress(R, { grip: `Palms forward on horizontal handles, ${r1(2 * R.arc.G0[2])} cm apart`, top: 'with the arms long overhead', bottom: 'with the hands beside the shoulders', rows: { Shoulder: [`Arms overhead in a wide V (elevation ${G3.deg(R.poses.top.ch.shoulder_r.elev)})`, `Upper arms down and out to the sides (${G3.deg(R.poses.bottom.ch.shoulder_r.elev)})`] }, tempo: ['Pause 0.5 s with the arms long', '1.3 s down, 0.4 s squeeze, 2 s up'] });
console.log(G3.summary('Machine Seated Wide Lat Pulldown', R));
