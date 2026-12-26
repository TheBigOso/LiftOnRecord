// Cable Seated Overhead Curl: seated on a box facing a high
// pulley (lat-pulldown style), feet flat (planted leg contacts), trunk upright. A straight bar (cable 'bar', 50 cm) held
// underhand about 40 cm wide with the upper arms raised up and forward (about 140 degrees from the sides of the trunk)
// and held still. The elbows bend from nearly straight to about 115 degrees, bringing the bar toward the forehead, then
// straighten under control. Bilateral (right arm solved with the elbow pinned, left mirrored). Family
// build/families/b8-08.js (barCurlKeys) on b5-cablearms.js and b7-06.js.
const L = require('./lib');
const { r1 } = L;
const B = require('./families/b5-cablepull');
const EQ = require('./families/equip');
const K = require('./families/b7-06');
const P = require('./families/b8-08');

const ID = 'cable-seated-overhead-curl';
const meta = P.meta({
  id: ID, aliases: ['Seated high-pulley bar curl', 'Seated overhead cable biceps curl', 'Lat-station overhead curl'],
  bodyPart: 'Upper Arms', secondary: ['Shoulders (isometric)', 'Forearms'], equipment: ['Cable machine (high pulley)', 'Straight bar attachment', 'Box or bench seat'],
  mechanics: 'Isolation (elbow)', plane: 'Sagittal', difficulty: 'Intermediate',
  muscles: { target: ['biceps*'], synergist: ['forearm_flexors*'], stabilizer: ['lats*', 'ant_deltoid*', 'upper_traps*', 'serratus*', 'core'] },
  notes: { biceps: 'Main mover: bends the elbows with the shoulders flexed overhead, where the long head is shortened; shoulder position changes biceps activity in curls (Oliveira 2009).', forearm_flexors: 'Grip the bar.', lats: 'Resist the cable pulling the arms up and keep the elbows from drifting.', ant_deltoid: 'Holds the arms raised.', upper_traps: 'Steady the raised shoulder blades.', serratus: 'Holds the shoulder blades rotated up.', core: 'Keeps the trunk upright on the seat.' },
  breathing: ['Breathe out as you curl, breathe in as the arms straighten.', 'About 1.2 s in, short squeeze, about 2 s out'],
  rx: ['2-3', '10-15', '1.2-0.4-2-0.5 (curl-squeeze-extend-pause, seconds)', '1-2 times a week', 'Add reps, then load; light loads'],
  phases: [
    ['setup', 'Arms up', 0.5, 'Sit facing a high pulley, feet flat, trunk upright. Hold the bar underhand about shoulder width, arms raised up and forward, elbows nearly straight.'],
    ['curl', 'Curl to the forehead', 1.2, 'Breathe out and bend the elbows to bring the bar toward the forehead; the upper arms stay still.'],
    ['top', 'Squeeze', 0.4, 'Brief squeeze with the bar just in front of the forehead.'],
    ['lower', 'Straighten', 2.0, 'Straighten the elbows under control until the arms are nearly straight.'],
    ['reset', 'Pause', 0.5, 'Short pause with the cable taut, then curl again.'],
  ],
  mistakes: [['Pulling the elbows down (turning it into a pulldown)', 'Keep the upper arms still; only the forearms move.'], ['Leaning back to help the curl', 'Sit tall and brace.'], ['Shrugging up toward the ears', 'Let the arms reach but keep the neck long.']],
  kin: [['Elbow flexion', 'From nearly straight to about 110-120 degrees (clinical opinion)'], ['Shoulder flexion', 'About 135-145 degrees from the trunk, held; shoulder position changes biceps activity (Oliveira 2009)', ['oliveira2009']], ['Grip', 'Underhand, about shoulder width'], ['Trunk', 'Upright on the seat (clinical opinion)'], ['Tempo', 'About 1.2 s in and 2 s out (clinical opinion)']],
  sources: ['oliveira2009', 'marcolin2018'],
  safety: { cautions: ['Shoulder discomfort overhead: lower the arm angle or switch to a standing curl.'], modify: ['Kneel under the pulley if no seat is available.'], regressions: ['Lighter stack.', 'Seated cable curl from a low pulley.'], progressions: ['Pause 1-2 s at the top.', 'Slower 3 s return.'] },
  measure: ['trunkFlexion', 0, 10], cameraOver: { threeQuarter: { yaw: 50, pitch: 10, label: '3/4' } },
});

const base = B.seatedBox({ feet: 'floor', stance: 16, seatH: 46 });
const pose = B.leanTo(base, 0);
const HALF = 25;
const { keys, bottom, err } = P.barCurlKeys(pose, base.contacts, { uaFwd: 140, gz: 20, half: HALF, top: 115, minFlex: 10, maxFlex: 10, n: 8, guess: { plane: 85, elev: 140, axial: 0, pron: 0, flex: 60 } });
const Wb = L.fk(keys[0], base.contacts), Wt = L.fk(keys[keys.length - 1], base.contacts), bb = EQ.barAt(Wb);
const ANCHOR = [r1(bb.c[0] + 45), 250, 0];
const ex = K.assemble(meta, base.contacts, keys, [base.seat, EQ.cableTower(ANCHOR, { offset: [20, 0], height: 258 }), K.bar(ANCHOR, 2 * HALF)]);
const rep = K.check(ID, ex, { minLine: 1, width: true, items: [K.barClear(2 * HALF)] });
K.fill(ex, {
  'Elbow flexion': [`${P.deg(K.elbowAng(Wb))} (arms long)`, `${P.deg(K.elbowAng(Wt))} (bar at the forehead)`], 'Shoulder flexion': [`${P.deg(B.armTrunk(Wb))} from the trunk`, 'Unchanged'],
  Grip: [`Underhand, ${Math.round(bb.width)} cm between the hands`, `Unchanged (${rep.width.join('-')} cm)`], Trunk: [K.leanText(Wb), 'Unchanged'], Tempo: K.tempoText(meta),
});
console.log(K.summary('Cable Seated Overhead Curl', ex, rep), '\n  bottom', bottom, JSON.stringify(err).slice(0, 400));
