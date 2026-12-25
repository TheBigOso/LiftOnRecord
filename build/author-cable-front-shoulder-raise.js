// Cable Front Shoulder Raise: standing tall facing a low
// pulley, feet hip width (planted leg contacts), knees soft. A straight bar (cable 'bar', 50 cm) held overhand, hands
// about shoulder width, rests in front of the thighs. With the elbows soft and fixed both arms rise straight forward in
// the sagittal plane to shoulder height and lower under control; the cable runs forward and down to the pulley in front
// of the shins. Both arms move in their own sagittal plane, so the grip width stays constant. Bilateral (right arm solved
// on grip targets, left mirrored). Family build/families/b8-08.js on b7-06.js.
const L = require('./lib');
const F = require('./families/b3-shoulders');
const EQ = require('./families/equip');
const K = require('./families/b7-06');
const P = require('./families/b8-08');

const ID = 'cable-front-shoulder-raise';
const meta = P.meta({
  id: ID, aliases: ['Cable bar front raise', 'Two-arm cable front raise', 'Low-pulley straight-bar front raise'],
  bodyPart: 'Shoulders', secondary: ['Upper chest', 'Serratus anterior', 'Trapezius'], equipment: ['Cable machine (low pulley)', 'Straight bar attachment'],
  mechanics: 'Isolation (shoulder)', plane: 'Sagittal',
  muscles: { target: ['ant_deltoid*'], synergist: ['pec*', 'lat_deltoid*', 'serratus*'], stabilizer: ['core', 'spinal_extensors*', 'forearm_flexors*', 'upper_traps*'] },
  notes: { ant_deltoid: 'Prime mover: flexes the shoulders to raise the bar; the front raise drives the anterior deltoid hardest of the raises (Campos 2020).', pec: 'The clavicular head helps lift the arms.', lat_deltoid: 'Assists near shoulder height.', serratus: 'Starts rotating the shoulder blades upward.', core: 'Keeps the ribs down; no leaning back.', spinal_extensors: 'Keep the trunk tall against the forward pull.', forearm_flexors: 'Grip the bar.', upper_traps: 'Steady the shoulder blades; do not shrug.' },
  breathing: ['Breathe out as you raise, breathe in as you lower.', 'About 1.5 s up, short pause, 2 s down'],
  rx: ['2-4', '10-15', '1.5-0.4-2-0.5 (up-pause-down-pause, seconds)', '1-2 times a week', 'Add reps, then load; light loads'],
  phases: [
    ['setup', 'Bar at the thighs', 0.5, 'Stand facing a low pulley, feet hip width, knees soft. Hold the bar overhand, hands about shoulder width, arms long in front of the thighs.'],
    ['raise', 'Raise forward', 1.5, 'Breathe out and raise the bar with straight arms to shoulder height.'],
    ['top', 'Shoulder height', 0.4, 'Brief pause with the arms level and the shoulders down.'],
    ['lower', 'Lower', 2.0, 'Lower slowly along the same arc to the thighs.'],
    ['reset', 'Pause, cable taut', 0.5, 'Short pause, then raise again.'],
  ],
  mistakes: [['Leaning back to swing the bar up', 'Brace the trunk; lighten the stack.'], ['Shrugging at the top', 'Stop at shoulder height with the shoulders down.'], ['Bending the elbows as the bar rises', 'Keep the same soft elbows.']],
  kin: [['Shoulder flexion', 'From beside the thighs to about 90 degrees (clinical opinion); the anterior deltoid leads the front raise (Campos 2020)', ['campos2020']], ['Elbow flexion', 'Soft, about 8-15 degrees, fixed (clinical opinion)'], ['Grip', 'Overhand, about shoulder width, constant'], ['Trunk', 'Upright, no lean back (clinical opinion)'], ['Tempo', 'Controlled, slower down (clinical opinion)']],
  sources: ['campos2020', 'coratella2020'],
  safety: { cautions: ['Shoulder pinching: shorten the range and lighten the load.'], modify: ['Use a rope for a neutral grip if the shoulders are irritable.'], regressions: ['Lighter stack.', 'Dumbbell front raise.'], progressions: ['Slower 3 s lowering.', 'Pause 2 s at shoulder height.'] },
  measure: ['kneeFlexion', 2, 14], cameraOver: { threeQuarter: { yaw: 50, pitch: 10, label: '3/4' } },
});

const st = F.standing({ stance: 12, knee: 6 });
const S = L.fk(st.pose, st.contacts).shoulder_r.p, HALF = 20, RCH = L.reach(10);
const dz = HALF - S[2], RS = Math.sqrt(RCH * RCH - dz * dz), TH = (k) => (18 + 74 * k) * Math.PI / 180;
const { keys, err } = K.solveKeys({
  base: st.pose, contacts: st.contacts, N: 8, guess: { plane: 85, elev: 18, axial: 0, pron: 90, flex: 10 },
  gripAt: (f, k) => [S[0] + RS * Math.sin(TH(k)), S[1] - RS * Math.cos(TH(k)), HALF], palmAt: (f, k) => [-Math.cos(TH(k)), -Math.sin(TH(k)), 0], axis: [0, 0, 1], flexAt: () => 10,
  trunkAt: (f, k) => { const p = L.clone(st.pose); p.ch.sc_r = { protract: 3, elevate: Math.round(3 * k) }; p.ch.sc_l = L.clone(p.ch.sc_r); return p; },
});
const ANCHOR = [95, 10, 0];
const ex = K.assemble(meta, st.contacts, keys, [K.tower(ANCHOR, [12, 0]), K.bar(ANCHOR, 50)], { linear: true });
const rep = K.check(ID, ex, { minLine: 1, width: true, items: [K.barClear(50)] });
const Wb = L.fk(keys[0], st.contacts), Wt = L.fk(keys[keys.length - 1], st.contacts);
K.fill(ex, {
  'Shoulder flexion': [`${K.deg(K.humElev(Wb))} (bar at the thighs)`, `${K.deg(K.humElev(Wt))} (arms at shoulder height)`], 'Elbow flexion': [K.deg(K.elbowAng(Wb)), K.deg(K.elbowAng(Wt))],
  Grip: [`Overhand, ${Math.round(EQ.barAt(Wb).width)} cm between the hands`, `Unchanged (${rep.width.join('-')} cm)`], Trunk: [K.leanText(Wb), K.leanText(Wt)], Tempo: K.tempoText(meta),
});
console.log(K.summary('Cable Front Shoulder Raise', ex, rep), '\n  err', JSON.stringify(err));
