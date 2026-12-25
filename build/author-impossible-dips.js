// Impossible dips: an advanced
// parallel-bar move. From straight-arm support on a dip station, hands planted on the bars, lower by bending the elbows
// straight back until the forearms lie along the tops of the bars (elbows down to the bars behind the hands, upper arms
// nearly vertical, body leaning forward), then press back up to straight arms without lifting the hands. The hands stay
// planted; the shoulders travel back and down over the elbows. Built by b8-60 barDip (shoulder path from above the hands
// to above the elbows on the bars, elbow target on the bar at the bottom). Bilateral.
const { derive, barDip, dg } = require('./families/b8-60');
const L = require('./lib');
const { V, r1 } = L;
const FORE = 25.7;
const meta = derive('deep-dip', {
  id: 'impossible-dips', name: 'Impossible dips', url: '',
  aliases: ['Impossible dip', 'Forearm-to-bar dip', 'Elbow-down parallel bar dip', 'Russian-style bar dip to forearms'],
  bodyPart: 'Upper arms (triceps)', secondaryBodyParts: ['Waist (abdominals)', 'Chest', 'Front shoulders'],
  equipment: ['Dip station (parallel bars)', 'Body weight'], difficulty: 'Advanced', mechanics: 'Compound (elbow extension, shoulder flexion)',
  muscles: { target: ['triceps_r', 'triceps_l'], synergist: ['ant_deltoid_r', 'ant_deltoid_l', 'pec_r', 'pec_l', 'core'], stabilizer: ['lats_r', 'lats_l', 'serratus_r', 'serratus_l', 'forearm_flexors_r', 'forearm_flexors_l', 'obliques_r', 'obliques_l', 'rhomboids_midtrap_r', 'rhomboids_midtrap_l'], lengthened: [] },
  muscleNotes: { triceps_r: 'Straighten the elbows from fully bent on the bars; the prime mover (clinical opinion).', triceps_l: 'Straighten the elbows from fully bent on the bars; the prime mover (clinical opinion).', core: 'Holds the trunk rigid as the shoulders travel back and forward (clinical opinion).', ant_deltoid_r: 'Brings the upper arms forward out of the bottom (clinical opinion).', ant_deltoid_l: 'Brings the upper arms forward out of the bottom (clinical opinion).', pec_r: 'Helps press the body up (clinical opinion).', pec_l: 'Helps press the body up (clinical opinion).', lats_r: 'Control the shoulders on the way down (clinical opinion).', lats_l: 'Control the shoulders on the way down (clinical opinion).', forearm_flexors_r: 'Grip the bars as the wrists turn (clinical opinion).', forearm_flexors_l: 'Grip the bars as the wrists turn (clinical opinion).' },
  breathing: { pattern: 'Breathe in on the way down, breathe out as you press up.', cadence: 'About 2-3 s down, 1-2 s up' },
  rx: { sets: '3-5', reps: '2-6', tempo: '3-1-2-0', rest: '2-3 min', load: 'Bodyweight', progression: 'Negatives only, then partial presses from the forearms, then full reps' },
  cues: [['setup', 'Support on straight arms, shoulders down, knees bent, body tight.'], ['lower', 'Bend the elbows straight back and lower until the forearms lie along the bars.'], ['bottom', 'Elbows on the bars behind the hands, upper arms nearly vertical, chest forward.'], ['press', 'Drive the hands into the bars and press back to straight arms in one smooth movement.'], ['reset', 'Lock out, shoulders down; reset before the next rep.']],
  mistakes: [['Elbows flaring out', 'Keep the elbows tracking straight back along the bars.'], ['Collapsing onto the forearms', 'Lower slowly and keep tension; touch the bars lightly.'], ['Kicking the legs to get up', 'Keep the legs still; use a band or negatives until you can press.'], ['Attempting without solid deep dips', 'Build to 15-20 strict dips and comfortable deep dips first.']],
  kin: [['Elbow flexion', 'Straight at the top to about 90 degrees or more with the forearms on the bars (clinical opinion)'], ['Trunk lean', 'Leans forward as the shoulders drop behind the hands (clinical opinion)'], ['Forearms', 'Forearms come down along the tops of the bars at the bottom (clinical opinion)'], ['Body travel', 'Shoulders drop about a forearm length back and an upper-arm length down (clinical opinion)']],
  safety: { cautions: ['Very high elbow and shoulder load: only for advanced trainees with healthy joints (clinical opinion).', 'Stop at any elbow or wrist pain.'], modify: ['Partial range, stopping short of the bars.'], regressions: ['Deep dip.', 'Eccentric impossible dip.', 'Band-assisted impossible dip.'], progressions: ['Slower tempo.', 'Weighted impossible dip.'] },
}, (m) => { const a = m.activation; for (const k of Object.keys(a)) a[k] = a[k].map(([t, v]) => [t, +Math.min(1, v * 1.15).toFixed(2)]); });
const E_BOT = (H) => [r1(H[0] - FORE * 0.96), r1(H[1] - 3), H[2]];
const { ex } = barDip(meta, {
  barH: 132, hip: 20, knee: 90, abd: 3, pole: 0.2, handTurn: 80, n: 8,
  path: (u, c) => { const top = c.topDy ?? 50, dy1 = 22; return { dx: u === 0 ? 2 : 2 + (-20 - 2) * u, dy: u === 0 ? 'reach' : top + (dy1 - top) * u, lean: 6 + (30 - 6) * u, sc: { protract: -4 + 8 * u, elevate: -6 + 4 * u } }; },
  elbow: (u, H) => (u >= 0.99 ? E_BOT(H) : null),
  kin: (set, { Wt, Wb, travel, trunkLean, info: inf, HAND }) => {
    set('Elbow flexion', 'setup', `${dg(inf.elbow[0])} (straight)`); set('Elbow flexion', 'peak', `${dg(inf.elbow[1])} with the forearms on the bars`);
    set('Trunk lean', 'setup', `${dg(trunkLean(Wt))} forward of vertical`); set('Trunk lean', 'peak', `${dg(trunkLean(Wb))} at the bottom`);
    const fa = Math.atan2(Wb.wrist_r.p[1] - Wb.elbow_r.p[1], Wb.wrist_r.p[0] - Wb.elbow_r.p[0]) / L.R.DEG;
    set('Forearms', 'setup', 'Vertical above the hands'); set('Forearms', 'peak', `${dg(Math.abs(fa))} from level along the bar; elbow ${r1(Wb.elbow_r.p[1] - HAND.r[1])} cm from the wrist height`);
    set('Body travel', 'setup', `Shoulders ${Math.round(Wt.shoulder_r.p[1] - HAND.r[1])} cm above the wrists`); set('Body travel', 'peak', `Shoulders ${Math.round(Wb.shoulder_r.p[1] - HAND.r[1])} cm above the wrists and ${Math.round(HAND.r[0] - Wb.shoulder_r.p[0])} cm behind them; hips travel ${Math.round(travel)} cm`);
  },
});
const Wb = L.fk(ex.poses.bottom, ex.contacts);
console.log('  bottom elbow', Wb.elbow_r.p.map(r1), 'wrist', Wb.wrist_r.p.map(r1), 'shoulder', Wb.shoulder_r.p.map(r1));
module.exports = { ex };
