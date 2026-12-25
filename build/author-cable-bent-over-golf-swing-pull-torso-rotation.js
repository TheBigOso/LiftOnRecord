// Cable Bent Over Golf Swing Pull Torso Rotation.
// Standing side-on to a cable tower with the pulley
// low on the athlete's right (authored right; the player mirrors), feet wider than the hips, knees bent and hips hinged
// so the flat back is about 45 degrees forward (planted leg contacts). Both hands on one D-handle, arms long, low
// outside the right shin. Keeping the hinge, the pelvis (root yaw over the planted feet) and the ribs (spine rotation)
// turn left together and the long arms swing the handle across and up to about the left hip, like a golf swing; then the
// cable brings the athlete back under control. Pose logic from author-band-twist-down-up.js (b7-07.js chopModule).
const X = require('./families/b7-07');
const meta = require('./meta/cable-bent-over-golf-swing-pull-torso-rotation.json');
const E = (k, d) => +(process.env[k] ?? d);
X.chopModule(meta, {
  K: { yaw: [E('Y0', 26), E('Y1', -20)], rot: [E('R0', 44), E('R1', -32)], knee: [28, 22], pitch: [E('P0', -46), E('P1', -40)] }, anchor: [E('AX', 45), 10, E('AZ', 65)], arm: [54, 52], end: { elev: E('EL', 22), side: E('SD', -10) },
  rows: (set, { g0, gN, W0, WN }) => {
    const G = require('./families/b6-10');
    set('Trunk angle', 'setup', `Hinged ${X.d0(G.trunkFromVertical(W0))} forward of vertical, back flat`); set('Trunk angle', 'peak', `${X.d0(G.trunkFromVertical(WN))} forward (hinge kept)`);
    set('Hand path', 'setup', `Hands low outside the right shin at ${Math.round(g0[1])} cm; pulley 10 cm up, 65 cm to the side and 45 cm forward`); set('Hand path', 'peak', `Across to ${Math.round(gN[1])} cm, ${Math.round(-gN[2])} cm left of the midline (about the left hip)`);
    set('Tempo', 'setup', 'Address 0.6 s'); set('Tempo', 'peak', '1 s swing, 0.3 s pause, 1.5 s back, 0.5 s pause');
  },
});
