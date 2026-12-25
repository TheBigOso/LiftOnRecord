// Cable Squatting Curl: holding a squat facing a low pulley,
// feet wide and turned out (planted leg contacts), knees bent about 65 degrees (a half squat), back flat and leaning about 35 degrees
// forward. A straight bar (cable 'bar', 50 cm) held underhand about 30 cm wide; the upper arms hang straight down between
// the knees and stay still while the elbows bend from nearly straight (bar just clear of the legs) to about 130 degrees
// and lower. The squat is held isometrically. Bilateral (right arm solved, left mirrored). Family build/families/b8-08.js
// (barCurlKeys) on b5-cablearms.js and b7-06.js.
const L = require('./lib');
const { r1, clone } = L;
const F = require('./families/b3-shoulders');
const EQ = require('./families/equip');
const K = require('./families/b7-06');
const P = require('./families/b8-08');

const ID = 'cable-squatting-curl';
const meta = P.meta({
  id: ID, aliases: ['Squat-hold cable curl', 'Low-pulley squatting biceps curl', 'Cable curl in a squat'],
  bodyPart: 'Upper Arms', secondary: ['Thighs (isometric squat hold)', 'Forearms', 'Core'], equipment: ['Cable machine (low pulley)', 'Straight bar attachment'],
  mechanics: 'Isolation (elbow) with an isometric squat', plane: 'Sagittal', difficulty: 'Intermediate',
  muscles: { target: ['biceps*'], synergist: ['forearm_flexors*'], stabilizer: ['quads*', 'glute_max*', 'spinal_extensors*', 'core', 'ant_deltoid*'] },
  notes: { biceps: 'Main mover: bends the elbows; with the upper arms hanging straight down the trunk lean does not let the shoulders cheat (Oliveira 2009 on shoulder position in curls).', forearm_flexors: 'Grip the bar.', quads: 'Hold the squat isometrically.', glute_max: 'Holds the hips in the squat.', spinal_extensors: 'Keep the back flat in the forward lean.', core: 'Braces the trunk.', ant_deltoid: 'Holds the upper arms still.' },
  breathing: ['Breathe out as you curl, breathe in as you lower; keep the brace for the squat.', 'About 1.2 s up, short squeeze, about 2.4 s down'],
  rx: ['2-3', '8-12', '1.2-0.3-2.4-0.5 (up-squeeze-down-pause, seconds)', '1-2 times a week', 'Add reps, then load; stand up between sets'],
  phases: [
    ['setup', 'Squat hold, arms down', 0.5, 'Face a low pulley and sit into a half squat, feet wide and turned out, back flat, chest leaning forward. Hold the bar underhand, upper arms hanging straight down between the knees.'],
    ['curl', 'Curl up', 1.2, 'Breathe out and curl the bar up toward the face; the upper arms stay hanging and the squat stays still.'],
    ['top', 'Squeeze', 0.3, 'Brief squeeze at the top.'],
    ['lower', 'Lower slowly', 2.4, 'Lower under control until the arms are nearly straight, without rising out of the squat.'],
    ['reset', 'Pause', 0.5, 'Short pause with the cable taut, then curl again.'],
  ],
  mistakes: [['Rising out of the squat as the bar comes up', 'Hold the hips and knees still.'], ['Rounding the back', 'Chest up, back flat; squat less deep if needed.'], ['Swinging the elbows forward', 'Let the upper arms hang still.']],
  kin: [['Elbow flexion', 'From nearly straight to about 130-140 degrees (clinical opinion)'], ['Upper arm', 'Hanging straight down, still (clinical opinion); shoulder position changes biceps activity (Oliveira 2009)', ['oliveira2009']], ['Knee flexion', 'Held in a half squat, about 60-90 degrees (clinical opinion)'], ['Trunk', 'Flat back, leaning about 30-40 degrees forward (clinical opinion)'], ['Tempo', 'About 1.2 s up and 2.4 s down (clinical opinion)']],
  sources: ['oliveira2009', 'marcolin2018'],
  safety: { cautions: ['Knee or hip discomfort in the squat: hold a higher squat.', 'Stand up between sets; holding a deep squat for long can make you light-headed on rising.'], modify: ['Higher squat or sit on a low box.'], regressions: ['Lighter stack.', 'Standing cable curl.'], progressions: ['Deeper squat hold.', 'Slower 3 s lowering.'] },
  measure: ['kneeFlexion', 55, 75], cameraOver: { threeQuarter: { yaw: 60, pitch: 14, label: '3/4' } },
});

const st = F.standing({ stance: 28, knee: 64, lean: 35, toe: 20 });
const base = clone(st.pose);
base.ch.sc_r = { protract: 0, elevate: -2 }; base.ch.sc_l = clone(base.ch.sc_r);
const HALF = 25;
const { keys, bottom, err } = P.barCurlKeys(base, st.contacts, { uaFwd: -35, pitch: -35, gz: 15, half: HALF, top: 130, minFlex: 22, maxFlex: 80, n: 12 });
const Wb = L.fk(keys[0], st.contacts), Wt = L.fk(keys[keys.length - 1], st.contacts), bb = EQ.barAt(Wb);
const ANCHOR = [r1(bb.c[0] + 60), 14, 0];
const ex = K.assemble(meta, st.contacts, keys, [K.tower(ANCHOR, [12, 0]), K.bar(ANCHOR, 2 * HALF)]);
const rep = K.check(ID, ex, { minLine: 1, width: true, items: [K.barClear(2 * HALF)] });
K.fill(ex, {
  'Elbow flexion': [`${P.deg(K.elbowAng(Wb))} (bar just clear of the legs)`, P.deg(K.elbowAng(Wt))], 'Upper arm': ['Hanging straight down between the knees', 'Unchanged'], 'Knee flexion': [P.deg(rep.kneeR[0]), 'Unchanged (squat held)'],
  Trunk: [K.leanText(Wb), 'Unchanged'], Tempo: K.tempoText(meta),
});
console.log(K.summary('Cable Squatting Curl', ex, rep), '\n  bottom', bottom, JSON.stringify(err).slice(0, 300));
