// Dumbbell Incline Front Raise with Chest Support:
// chest-down on a 45-degree incline bench, feet planted behind. One arm at a time: the right straight arm rises forward
// from hanging until in line with the body, palm down; pause; lower slowly. The left arm hangs still (the two-arm version
// is a separate module). Authored right (the player mirrors). Family b8-19 inclineFrontRaise.
const X = require('./families/b8-19');
const m = X.meta(Object.assign(X.FRONT_RAISE({ one: true }), {
  id: 'dumbbell-incline-front-raise-with-chest-support', name: 'Dumbbell Incline Front Raise with Chest Support', url: '',
  aliases: ['Chest-supported single-arm dumbbell front raise', 'One-arm prone incline front raise', 'Incline bench front raise, chest down, one arm'],
}));
X.inclineFrontRaise(m, { sides: ['r'], out: +(process.env.OUT ?? 14) });
