// Barbell Pin Squat:
// high-bar back squat inside a power rack with the safety pins set at the bottom position (about
// parallel). Bar on the upper traps, hands about 80 cm apart, feet a little wider than the hips, toes out. 2 s down until
// the bar settles on the pins, a dead stop of about 1 s with the bar resting on them (brace held, no bounce), then drive
// up from the dead stop. Cloned from author-barbell-full-squat.js (squat family, barbell.js arms, bar fixed in the spine_t6
// frame) with a parallel bottom; the power rack's safety pins sit exactly under the bar at the bottom. Bilateral.
const L = require('./lib');
const { V, Q, r1, clone } = L;
const F = require('./families/squat');
const BB = require('./families/barbell');
const EQ = require('./families/equip');
const H = require('./families/hips');
const M8 = require('./families/b8-15');
const meta = M8.derive({
  id: 'barbell-pin-squat', base: 'barbell-full-squat', name: 'Barbell Pin Squat', url: M8.gv(21374, 'barbell-pin-squat'), retime: [0.8, 2.8, 3.9, 5.1, 6.0],
  aliases: ['Pin squat', 'Dead-stop squat from safety pins', 'Back squat to pins'],
  equipment: ['Barbell', 'Power rack with safety pins'],
  phaseLabels: [null, 'Lower to the pins', 'Dead stop on the pins', 'Drive up from the pins', null],
  cues: ['Set the safety pins at your bottom position (about parallel). Bar on the upper traps, hands just outside the shoulders, elbows down; feet a little wider than the hips, toes out.', 'Big breath, brace, then sit down between the heels under control until the bar settles on the pins.', 'Dead stop: let the bar rest on the pins for a moment without relaxing the brace or the back.', 'Drive the floor away from the dead stop, chest and hips rising together; breathe out past the hardest part.', null],
  mistakes: [['Crashing the bar onto the pins', 'Lower under control; the bar touches down, it does not drop.'], ['Relaxing the trunk on the pins', 'Keep the brace and the upper back tight; only the bar rests.'], ['Hips shooting up first out of the bottom', 'Push the chest up into the bar as the legs drive.'], ['Knees caving in', 'Push the knees out over the toes.']],
  kin: { 'Knee flexion': { norm: 'Pins at about parallel: about 100-115 degrees of knee flexion at the dead stop (clinical opinion)' }, Tempo: { norm: 'Controlled descent, about 1 s dead stop on the pins, explosive start (clinical opinion)' } },
  safety: { cautions: ['Set the pins so the bar touches them at your bottom position; they also catch a missed rep.', 'Keep the bar on the muscle of the upper back, never on the bones of the neck.', 'Stop if sharp pain, numbness, tingling or giving-way occurs.', 'Muscle glow colours and activation curves are illustrative, not measured EMG.'], progressions: ['Lower pins (deeper start).', 'Anderson squat (start each rep from the pins).'] },
  checks: { measure: { name: 'kneeFlexion', min: 100, max: 120 } },
});

const STANCE = 22, TOE = 28, GW = 80;            // ankle centres 44 cm apart; grip width (handle centres) 80 cm
const BAR_T6 = [-5.2, 14.4, 0];                   // bar centre in the spine_t6 frame: on top of the upper traps, below C7
const ELBOW_T6 = [-8, -20, 10];                   // elbows down, a little back and out (spine_t6 frame direction)
const SC = { protract: -8, elevate: 4 };          // shoulder blades squeezed back: the shelf for the bar
let gripWorst = 0;
const barOn = (W) => V.add(W.spine_t6.p, Q.rot(W.spine_t6.q, BAR_T6));
const armsFn = (p) => {
  p.ch.sc_r = clone(SC); p.ch.sc_l = clone(SC);
  const W = L.fk(p), c = barOn(W), grips = EQ.barGrips(c, BB.AX, GW), fwd = Q.rot(W.spine_t6.q, [1, 0, 0]);
  const E = V.add(W.shoulder_r.p, V.scale(V.norm(Q.rot(W.spine_t6.q, ELBOW_T6)), L.UA));
  const q = BB.armsOnBar(p, grips.r, { palm: fwd, thumb: [0, 0, -1], elbow: E, elbowW: 0.3, dirW: 1.5, guesses: [[-20, 20, -120, 135, 0], [-30, 40, -100, 130, 60], [0, 50, -110, 120, 0], [-40, 50, -60, 130, 0]] });
  gripWorst = Math.max(gripWorst, BB.gripErr(L.fk(q), grips)); delete q.__cost;
  return q;
};
const { ex, report: r, contacts, poses } = F.author({
  stance: STANCE, toe: TOE, kneeTop: 3, kneeBottom: +(process.env.KB ?? 108), pitchBottom: -30, backBottom: -30, footX: -12, kneeOut: 1.5,
  spine: { l5: 12, t12: 4, t6: 0 }, arms: 'none', armsFn, lead: 1.5, settle: 0.3,
  depths: { stand: 0, l25: 0.25, l50: 0.5, l75: 0.75, bottom: 1, rise50: 0.5 },
  keyframes: [{ t: 0, pose: 'stand' }, { t: 0.8, pose: 'stand' }, { t: 1.3, pose: 'l25' }, { t: 1.8, pose: 'l50' }, { t: 2.3, pose: 'l75' }, { t: 2.8, pose: 'bottom' },
    { t: 3.9, pose: 'bottom' }, { t: 4.5, pose: 'rise50' }, { t: 5.1, pose: 'stand' }, { t: 6, pose: 'stand' }],
}, meta);

// props: the barbell on the back; the rack stands just behind the lifter (J-hooks facing forward, toward the lifter, 6 cm
// below the bar's standing height), clear of the hips at the bottom and out of the way of the 3/4 and side views
const Wt = L.fk(poses.stand, contacts), Wb = L.fk(poses.bottom, contacts), bt = EQ.barAt(Wt, BB.GRIP), bb = EQ.barAt(Wb, BB.GRIP);
// power rack around the lifter (as in author-barbell-rack-pull.js): safety pins under the bar at the bottom (pin top = bar
// bottom), J-hooks just below the bar's standing height
const SAFE_Y = r1(bb.c[1] - EQ.BAR.shaftR - 2), RACK_X = r1(bb.c[0] - 25), HOOK_Y = Math.round(bt.c[1] - 6);
const rack = EQ.rack({ x: RACK_X, depth: 120, height: 230, width: 120, hookY: HOOK_Y, safetyY: SAFE_Y }).prop;
ex.props = [BB.barbellProp(), rack];

// whole-loop checks: grip width, plates off the floor, bar clear of the body (the traps / upper back where it rests and the
// neck behind which it sits are skipped), feet planted
const SKIP = /^(hand|thumb|forearm)_|^traps_|^chest$|^neck$/;
const sw = BB.sweep(ex, { skip: SKIP, fixed: ['ankle_r', 'ankle_l', 'toe_r', 'toe_l'], probe: (W, pz, t, o) => { const b = EQ.barAt(W, BB.GRIP).c; o.pinGap = Math.min(o.pinGap ?? 1e9, b[1] - EQ.BAR.shaftR - (SAFE_Y + 2)); } });
M8.fit(ex, 'kneeFlexion', 3);
const rest = BB.sweep(ex, {}).barBody; // with nothing skipped: how the bar meets the traps (about 0 = resting on them)
const set = H.setKin(ex), d = (v) => `≈${Math.round(v)}°`;
set('Stance width', 'setup', `${2 * STANCE} cm between the ankle centres (≈${(2 * STANCE / F.SHOULDER_W).toFixed(1)}x the rig's ${Math.round(F.SHOULDER_W)} cm shoulder width), toes out ${TOE}°`); set('Stance width', 'peak', 'Unchanged (feet planted)');
set('Knee flexion', 'setup', d(F.kneeOf(Wt, 'r'))); set('Knee flexion', 'peak', `${d(r.knee[1])}; hip joints ${r1(Wb.knee_r.p[1] - Wb.hip_r.p[1])} cm below the knee joints`);
set('Hip flexion', 'setup', d(r.hipTop)); set('Hip flexion', 'peak', `${d(r.hipBottom)} (joint channel, as in the HUD)`);
set('Trunk inclination', 'setup', d(r.trunkTop)); set('Trunk inclination', 'peak', `${d(r.trunkBottom)} forward of vertical`);
set('Bar position', 'setup', `High bar: on the upper traps just below C7, ${GW} cm grip (handle centres)`); set('Bar position', 'peak', `Bar ${r1(bt.c[0] - (-12 + 6))} cm over / behind mid-foot at the top, ${r1(bb.c[0] - (-12 + 6))} cm at the bottom (bar + body centre of mass ${r1(BB.comWithBar(Wt)[0] + 6)} → ${r1(BB.comWithBar(Wb)[0] + 6)} cm from mid-foot)`);
set('Tempo', 'setup', 'Stand 0.8 s'); set('Tempo', 'peak', `2.0 s down, 1.1 s dead stop on the pins (pin top ${r1(SAFE_Y + 2)} cm), 1.2 s up, 0.9 s reset`);
delete r.Wb; delete r.Wt;
console.log(`Barbell Pin Squat: wrote ${L.write(ex)}\n  ${JSON.stringify(r)}\n  sweep ${JSON.stringify(sw)} trapsRest ${rest} gripErr ${gripWorst.toFixed(2)} rack x ${RACK_X} hookY ${HOOK_Y} safety ${SAFE_Y}`);
if (sw.pinGap < -0.2) { console.error('FAIL: bar through the pins'); process.exitCode = 1; }
if (sw.widthRange > 1.0 || gripWorst > 0.5) { console.error('FAIL: hands do not stay on the bar at a constant grip width'); process.exitCode = 1; }
if (sw.barFloor < 0 || sw.barBody < 0 || rest < -1.5) { console.error('FAIL: bar or plates through the floor or the body'); process.exitCode = 1; }
if (sw.slide > 0.05 || sw.drift > 0.05) { console.error('FAIL: planted feet move'); process.exitCode = 1; }
if (r.hipBottom > 139.5) { console.error('FAIL: hip flexion at the rig limit'); process.exitCode = 1; }
