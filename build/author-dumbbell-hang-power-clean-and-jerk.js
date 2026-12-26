// Dumbbell Hang Power Clean and Jerk. Stand with a dumbbell in each hand, hinge to the hang, power clean them to the shoulders (quarter-squat catch), stand, then push jerk them overhead (dip, drive, re-bend under straight arms), stand and lower.
// Clean keys from build/families/b4-power.js, jerk keys as author-dumbbell-split-jerk.js / a push jerk; built by
// build/families/b8-43-cj.js. Bilateral.
require('./families/b8-43-cj').build({ id: 'dumbbell-hang-power-clean-and-jerk', name: 'Dumbbell Hang Power Clean and Jerk', url: '', aliases: ['Dumbbell hang power clean and push jerk', 'DB hang power clean to jerk'], start: 'hang', jerk: 'push' });
