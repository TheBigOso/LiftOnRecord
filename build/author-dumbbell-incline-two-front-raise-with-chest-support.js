// Dumbbell Incline Two Front Raise with Chest Support:
// chest-down on a 45-degree incline bench, feet planted behind, a dumbbell in each hand hanging beside the pad, palms
// back. Both straight arms rise forward together until in line with the body, palms down; pause; lower slowly.
// Bilateral. Chest-on-pad set-up from b7-14 prone45; arms from b7-14 chain (family b8-19 inclineFrontRaise).
const X = require('./families/b8-19');
const m = X.meta(Object.assign(X.FRONT_RAISE({ one: false }), {
  id: 'dumbbell-incline-two-front-raise-with-chest-support', name: 'Dumbbell Incline Two Front Raise with Chest Support', url: '',
  aliases: ['Chest-supported dumbbell front raise (both arms)', 'Prone incline front raise', 'Incline bench two-arm front raise, chest down'],
}));
X.inclineFrontRaise(m, { sides: ['r', 'l'], out: +(process.env.OUT ?? 14) });
