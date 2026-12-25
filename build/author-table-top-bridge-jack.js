// Table Top Bridge Jack:
// reverse tabletop (knees bent about 90 degrees, hands on the floor behind the shoulders with the fingers toward the
// feet, hips lifted until the trunk is about level). Holding the hips up, hop both feet out wide and back in, like a
// jumping jack for the legs. Hands planted throughout; the feet are planted on each landing (leg contacts at the narrow
// or wide ankle points) and released for the short hop (weight 0, channels lifted 5 cm). Built with b8-57 tableTop.
const B = require('./families/b8-57');
const { L, H, r1, deg, keys } = B;

const meta = B.bm({
  id: 'table-top-bridge-jack', name: 'Table Top Bridge Jack', url: '',
  aliases: ['Reverse tabletop jacks', 'Crab jacks', 'Tabletop leg jacks'], secondary: ['Thighs (hamstrings, adductors)', 'Shoulders (rear deltoids)', 'Arms (triceps)', 'Core'],
  difficulty: 'Intermediate', mechanics: 'Isometric hip extension with plyometric hip abduction and adduction', plane: 'Frontal', camera: 'threeQuarter', props: [B.MAT(-5, 190, 110)],
  muscles: { target: ['glute_max*', 'glute_med*'], synergist: ['hamstrings*', 'adductors*', 'calves*'], stabilizer: ['triceps*', 'post_deltoid*', 'rhomboids_midtrap*', 'core', 'quads*', 'spinal_extensors*'] },
  notes: { 'glute_max*': 'Hold the hips up through the jacks (clinical opinion; bridge patterns load the gluteus maximus, Neto 2020).', 'glute_med*': 'Push the legs out on each hop (clinical opinion).', 'hamstrings*': 'Help hold hip extension with the knees bent (Lehecka 2017).', 'adductors*': 'Bring the feet back in (clinical opinion).', 'calves*': 'Push off for each hop (clinical opinion).', 'triceps*': 'Keep the elbows straight (clinical opinion).', 'post_deltoid*': 'Hold the arms back behind the body (clinical opinion).', 'rhomboids_midtrap*': 'Keep the chest open (clinical opinion).', core: 'Keeps the hips level as the feet land (clinical opinion).', 'quads*': 'Absorb the landings (clinical opinion).', 'spinal_extensors*': 'Hold the trunk level (clinical opinion).' },
  breathing: ['Breathe steadily and rhythmically.', 'About 0.5 s per hop'],
  rx: ['2-3', '20-30 s', 'Quick, light hops', '2-3 times a week', 'Longer sets, faster hops'],
  phases: [['setup', 'Tabletop', 0, 0.8, 'natural', 0.5, 'Sit with knees bent and feet together, hands behind you with fingers toward the feet; lift the hips until the trunk is level.'],
    ['out1', 'Jump out', 0.8, 1.3, 'exhale', 1, 'Hop both feet out wide; hips stay up.'],
    ['in1', 'Jump in', 1.3, 1.8, 'inhale', 1, 'Hop them back together.'],
    ['out2', 'Jump out', 1.8, 2.3, 'exhale', 1, 'Out again, land softly.'],
    ['in2', 'Jump in', 2.3, 2.8, 'inhale', 1, 'And in, shoulders over the hands.'],
    ['hold', 'Hold', 2.8, 3.4, 'natural', 0.6, 'Hold the tabletop and breathe.']],
  mistakes: [['Hips sagging on each landing', 'Squeeze the glutes and keep the trunk level.'], ['Landing hard', 'Land softly on the whole foot.'], ['Shrugging', 'Press the floor away and open the chest.']],
  kin: [['Hip height', 'Trunk and thighs about level throughout (clinical opinion)'], ['Foot width', 'Feet together to about shoulder width or wider (clinical opinion)'], ['Knee flexion', 'About 90 degrees (clinical opinion)'], ['Tempo', 'About 0.5 s per hop (clinical opinion)']],
  sources: ['lehecka2017', 'neto2020'],
  safety: { cautions: ['Wrist discomfort: turn the fingers slightly out, or use fists.'], modify: ['Step the feet out and in instead of hopping.'], regressions: ['Table top bridge hold.'], progressions: ['Faster hops, longer sets.'] },
  planted: ['arm_r', 'arm_l'],
});

const T = B.tableTop({ trunk: 0, footZ: 9 });
const TR = -1, WIDEZ = 30;
const narrow = T.FT, wide = { r: [T.FT.r[0], L.ANKLE_H, WIDEZ], l: [T.FT.r[0], L.ANKLE_H, -WIDEZ] };
const air = (a, b) => { const m = (s) => [r1((a[s][0] + b[s][0]) / 2), r1(L.ANKLE_H + 5), r1((a[s][2] + b[s][2]) / 2)]; return { r: m('r'), l: m('l') }; };
const poses = { nar: T.at(TR), wide: T.at(TR, { ft: wide }), airO: T.at(TR - 0.5, { ft: air(narrow, wide), legW: 0 }), narH: T.at(TR - 0.5) };
const seq = [['nar', 0], ['nar', 0.8]];
for (let i = 0; i < 2; i++) { const t0 = 0.8 + i * 1.0; seq.push(['airO', t0 + 0.2], ['wide', t0 + 0.4], ['wide', t0 + 0.5], ['airO', t0 + 0.7], ['nar', t0 + 0.9], ['nar', t0 + 1.0]); }
seq.push(['narH', 3.1], ['nar', 3.4]);
const Wn = L.fk(poses.nar, T.contacts), Ww = L.fk(poses.wide, T.contacts);
B.run(meta, T.contacts, poses, keys(seq), {
  kin: {
    'Hip height': [`Pelvis ${r1(Wn.pelvis.p[1])} cm up; hips ${deg(poses.nar.ch.hip_r.flex)} flexed`, `Pelvis ${r1(Ww.pelvis.p[1])} cm up with the feet wide (held)`],
    'Foot width': [`Ankles ${2 * T.FT.r[2]} cm apart`, `Ankles ${2 * WIDEZ} cm apart; feet 5 cm off the floor in each hop`],
    'Knee flexion': [deg(H.kneeOf(Wn, 'r')), deg(H.kneeOf(Ww, 'r'))],
    'Tempo': ['Tabletop 0.8 s', 'About 0.5 s per hop, two jacks'],
  },
  measure: 'hipFlexion', pad: 3,
});
