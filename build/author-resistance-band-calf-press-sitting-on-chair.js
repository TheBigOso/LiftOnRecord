// Resistance Band Calf Press Sitting on Chair.
// Seated tall on a chair (seat and back drawn as boxes), the
// left foot flat on the floor (planted leg contact); the right leg out in front, knee almost straight, heel just off the
// floor, its channels driven directly (leg contact weight 0). A band is looped round the ball of the right foot
// (anchorJoint toe_r) and both hands hold its ends at the lap (two strands from the foot). The ankle goes from toes pulled
// up (dorsiflexion) to pointed (plantar flexion) against the band, then back. Authored right.
const L = require('./lib');
const { V, r1, clone } = L;
const H = require('./families/hips');
const EQ = require('./families/equip');
const B5 = require('./families/b5-bandpush');
const S2 = require('./families/b4-shoulders2');
const X = require('./families/b7-07');
const meta = require('./meta/resistance-band-calf-press-sitting-on-chair.json');
const E = (k, d) => +(process.env[k] ?? d);
const DORSI = [12, -40], HIP = E('HIP', 66), KNEE = E('KNEE', 14), SEAT_H = 45;
const be = S2.benchEnd({ stance: 16, toe: 8, front: 6, seatH: SEAT_H });
const P0 = clone(be.pose);
P0.ik.leg_r.weight = 0;
P0.ch.hip_r = { flex: HIP, abd: 4, rot: -4 }; P0.ch.knee_r = { flex: KNEE };
P0.ch.head_c1 = { rot: 0, flex: 8 };
const ease = (u) => u * u * (3 - 2 * u);
const bodyAt = (f) => { const p = clone(P0); p.ch.ankle_r = { dorsi: r1(DORSI[0] + (DORSI[1] - DORSI[0]) * ease(f)) }; return p; };
const W0 = L.fk(P0, be.contacts), hipX = (W0.hip_r.p[0] + W0.hip_l.p[0]) / 2;
const HAND = [r1(hipX + 30), r1(SEAT_H + 26), 11];
const spec = () => ({ at: () => ({ wrist: HAND, palm: [0, -0.3, -1], wPalm: 2, guess: { plane: 60, elev: 30, axial: 20, flex: 70, pron: 60 } }) });
X.build(meta, {
  bodyAt, contacts: be.contacts, FS: [0, 0.25, 0.5, 0.75, 1], spec, mode: 'mirror', planted: ['leg_l'], minLine: 0.3, skip: /^(hand|thumb|forearm|foot_r|toe_r)/,
  props: () => {
    const front = r1(hipX + 3), back = -24;
    return [{ id: 'seat', kind: 'box', center: [r1((front + back) / 2), 0, 0], size: [r1(front - back), SEAT_H, 40] }, { id: 'chair_back', kind: 'box', center: [back - 1.5, SEAT_H, 0], size: [3, 44, 40] },
      B5.bandTwoHand({ anchorJoint: 'toe_r', color: B5.COLOR.medium })];
  },
  extraCheck: (ex, { keys, contacts }) => {
    // the extended leg: lowest point just above the floor at both ends; thigh clear of the seat's front edge
    const seat = ex.props[0], fx = seat.center[0] + seat.size[0] / 2;
    let low = 1e9, edge = 1e9;
    H.loopReport(ex, { probe: (W) => { for (const id of ['foot_r', 'calf_r', 'shank_r']) low = Math.min(low, H.bottomOf(W, id)); edge = Math.min(edge, EQ.pointShape(W, [fx, SEAT_H, 10.4], 'thigh_r')); } });
    console.log(`  right leg lowest ${r1(low)} cm, seat edge to thigh ${r1(edge)} cm`);
    if (low < 0 || low > 6) { console.error(`FAIL leg height ${low}`); process.exitCode = 1; }
  },
  rows: (set, { W0: A, WN: B, rep }) => {
    set('Ankle', 'setup', `Toes pulled up (dorsiflexion ${DORSI[0]} degrees)`); set('Ankle', 'peak', `Pointed (plantar flexion ${-DORSI[1]} degrees)`);
    set('Knee', 'setup', `Almost straight (${Math.round(H.kneeOf(A, 'r'))} degrees), hip ${HIP} degrees`); set('Knee', 'peak', 'Unchanged');
    set('Hands', 'setup', `Holding the band ends at the lap, ${HAND[1]} cm up`); set('Hands', 'peak', 'Unchanged');
    set('Band', 'setup', `Round the ball of the right foot; strands ${rep.strand[0]} cm`); set('Band', 'peak', `Strands ${rep.strand[1]} cm with the foot pointed`);
    set('Tempo', 'setup', 'Pause 0.6 s'); set('Tempo', 'peak', '1 s press, 0.5 s hold, 1.8 s back');
  },
});
