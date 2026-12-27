/**
 * Corrected exercise names (GYM-399). Ids keep the old spelling, so saved workouts, history and models still match.
 * The old spelling still finds the exercise, in search and in a workout a friend shared before the fix.
 */
export const oldSpellings: Readonly<Record<string, string>> = {
  '45-degrees-bycicle-twisting-crunch': '45 degrees Bycicle Twisting Crunch',
  'band-alternate-low-row-wtih-twist': 'Band Alternate Low Row wtih Twist',
  'barbell-side-bent-version-2': 'Barbell Side Bent (version 2)',
  'cable-cross-over-revers-fly': 'Cable Cross over Revers Fly',
  'chin-up-izometric-and-negative': 'Chin-up (izometric and negative)',
  'clamshell-sit-agains-wall': 'Clamshell Sit agains Wall',
  'dumbbell-gobelt-curtsey-lunge': 'Dumbbell Gobelt Curtsey Lunge',
  'dumbbell-goblet-split-squat-front-foot-elevanted': 'Dumbbell Goblet Split Squat Front Foot Elevanted',
  'dumbbell-learning-front-raise': 'Dumbbell Learning Front Raise',
  'dumbbell-over-bench-revers-wrist-curl': 'Dumbbell Over Bench Revers Wrist Curl',
  'dumbbell-revers-grip-biceps-curl': 'Dumbbell Revers grip Biceps Curl',
  'dumbell-bulgarian-split-squat-from-deficit': 'Dumbell Bulgarian Split Squat from Deficit',
  'dumbell-contralateral-glute-dominant-bulgarian-split-squat': 'Dumbell Contralateral Glute Dominant Bulgarian Split Squat',
  'elevanted-knee-tuck-v-tuck': 'Elevanted Knee Tuck V Tuck',
  'elevanted-pike-push-up-from-deficit-with-parallettes': 'Elevanted Pike Push-up from deficit with parallettes',
  'hawaian-squat': 'Hawaian Squat',
  'kettlebell-elevanted-goblet-squat': 'Kettlebell Elevanted Goblet Squat',
  'lever-elevanted-squat': 'Machine Elevanted Squat',
  'lever-graviton-assisted-dip': 'Machine Graviton Assisted Dip',
  'lever-stagged-stance-hip-thrust-plate-loaded': 'Machine Stagged Stance Hip Thrust (plate loaded)',
  'lever-vmx-multy-mode-rope-lat-pulldown': 'Machine VMX Multy Mode Rope Lat Pulldown',
  'lyine-prone-shoulder-extension': 'Lyine Prone Shoulder Extension',
  'resistance-band-standing-90-degrees-shoulder-extrernal-rotation': 'Resistance Band Standing 90 degrees Shoulder Extrernal Rotation',
  'resitance-band-standing-serratus-push': 'Resitance Band Standing Serratus Push',
  'seating-alternate-leg-abduction-and-extension': 'Seating Alternate Leg Abduction and Extension',
  'siting-floor-leg-raise': 'Siting Floor Leg Raise',
  'smith-rear-lunge-from-deficite': 'Smith Rear Lunge from Deficite',
  'sumo-squat-m': 'Sumo Squat m',
};

/** Exercises that are in the library twice: the hidden copy, to the one the lists show. A workout that holds the copy still opens. */
export const hiddenCopies: Readonly<Record<string, string>> = {
  'bodyweight-side-lying-shoulder-external-rotation': 'side-lying-external-rotation',
  'dumbbell-contralateral-forward-lunge': 'dumbbell-one-arm-lunge',
  'dumbbell-revers-grip-biceps-curl': 'dumbbell-reverse-grip-biceps-curl',
};
