import type { ProgramDay } from '@athleos/shared';

export interface PhaseDrill {
  id: string;
  name: string;
  prescription: string;
  cue: string;
}

export interface CardioOption {
  id: string;
  name: string;
  durationMin: number;
  intensity: string;
  settings: string;
  estKcal: number;
  benefit: string;
}

export interface WorkoutAZPlan {
  focusType: 'upper' | 'lower' | 'full';
  warmupMin: number;
  warmupDrills: PhaseDrill[];
  mobilityMin: number;
  mobilityDrills: PhaseDrill[];
  cardioOptions: CardioOption[];
  cooldownMin: number;
  cooldownStretches: PhaseDrill[];
}

export function buildWorkoutAZPlan(day: ProgramDay): WorkoutAZPlan {
  const title = day.titleEn.toLowerCase();
  const muscles = day.muscleFocus.map((m) => m.toLowerCase()).join(' ');
  const isLower = /lower|leg|squat|deadlift|quad|hamstring|glute/.test(title + ' ' + muscles) && !/full/.test(title);
  const isUpper = !isLower && /upper|push|pull|chest|back|shoulder|bench|arm/.test(title + ' ' + muscles);
  const focusType: 'upper' | 'lower' | 'full' = isLower ? 'lower' : isUpper ? 'upper' : 'full';

  const warmupDrills: PhaseDrill[] =
    focusType === 'lower'
      ? [
          { id: 'wu-1', name: 'Brisk Incline Walk or Bike', prescription: '3 min · Easy pace', cue: 'Raise core temperature and lubricate knee/hip joints.' },
          { id: 'wu-2', name: '90/90 Hip Switches', prescription: '2 × 8 / side', cue: 'Keep chest tall while rotating both hips through full range.' },
          { id: 'wu-3', name: 'Leg Swings (Front + Side)', prescription: '2 × 12 / leg', cue: 'Controlled momentum to wake up hamstrings and adductors.' },
          { id: 'wu-4', name: 'Glute Bridges + Deep Squat Pry', prescription: '2 × 10 reps', cue: 'Squeeze glutes at top, then sink into a deep goblet pry.' },
          { id: 'wu-5', name: 'Ramp-Up Sets on 1st Compound Lift', prescription: 'Bar × 8 → 50% × 5 → 75% × 3', cue: 'Groove bar path without fatiguing working sets.' },
        ]
      : focusType === 'upper'
        ? [
            { id: 'wu-1', name: 'Arm Circles + Cross-Body Swings', prescription: '2 min · Controlled', cue: 'Gradually widen circles to warm rotator cuffs.' },
            { id: 'wu-2', name: 'Band Pull-Aparts', prescription: '2 × 15 reps', cue: 'Pull band to upper chest and squeeze shoulder blades back.' },
            { id: 'wu-3', name: 'Scapular Wall Slides', prescription: '2 × 10 reps', cue: 'Keep lower back, elbows, and wrists glued to the wall.' },
            { id: 'wu-4', name: 'Thoracic Open-Book Rotations', prescription: '2 × 8 / side', cue: 'Exhale as your top shoulder opens toward the floor.' },
            { id: 'wu-5', name: 'Ramp-Up Sets on 1st Compound Lift', prescription: 'Bar × 10 → 50% × 6 → 75% × 3', cue: 'Prime central nervous system before heavy working sets.' },
          ]
        : [
            { id: 'wu-1', name: 'Light Row / Bike Warm-Up', prescription: '3 min · Zone 1', cue: 'Get blood flowing to upper and lower body together.' },
            { id: 'wu-2', name: "World's Greatest Stretch", prescription: '2 × 5 / side', cue: 'Lunge, drop elbow to instep, then rotate chest to ceiling.' },
            { id: 'wu-3', name: 'Band Pull-Aparts + Bodyweight Squats', prescription: '2 × 12 each', cue: 'Activate upper back, glutes, and quads simultaneously.' },
            { id: 'wu-4', name: 'Ramp-Up Sets on Opening Lift', prescription: '50% × 6 → 75% × 3', cue: 'Dial in bracing and crisp bar speed.' },
          ];

  const mobilityDrills: PhaseDrill[] =
    focusType === 'lower'
      ? [
          { id: 'mob-1', name: 'Knee-to-Wall Ankle Dorsiflexion', prescription: '2 × 10 / side', cue: 'Drive knee past toes while keeping heel flat for deeper squats.' },
          { id: 'mob-2', name: 'Couch Stretch (Hip Flexor Release)', prescription: '45 sec / side', cue: 'Tuck pelvis under and squeeze glute to open tight hips.' },
          { id: 'mob-3', name: 'Active Hamstring Nerve Flossing', prescription: '2 × 10 / leg', cue: 'Extend knee smoothly, point/flex ankle gently.' },
        ]
      : [
          { id: 'mob-1', name: 'Foam Roller Thoracic Extensions', prescription: '2 × 8 reps', cue: 'Extend upper back over roller while keeping ribs tucked.' },
          { id: 'mob-2', name: 'Dead Hang (Lat & Shoulder Decompression)', prescription: '2 × 30 sec', cue: 'Relax shoulders up by ears and breathe slowly.' },
          { id: 'mob-3', name: 'External Rotation Band Drill', prescription: '2 × 12 / arm', cue: 'Pin elbow to ribs and rotate forearm out cleanly.' },
        ];

  const cardioOptions: CardioOption[] = [
    {
      id: 'cardio-z2',
      name: 'Zone 2 Incline Treadmill Walk',
      durationMin: 15,
      intensity: 'Zone 2 · 125–140 BPM',
      settings: '10–12% Incline · 4.6–5.0 km/h · No holding rails',
      estKcal: 165,
      benefit: 'Burns pure fat & clears lactic acid without hurting muscle recovery.',
    },
    {
      id: 'cardio-stair',
      name: 'StairMaster Fat-Burner Climb',
      durationMin: 12,
      intensity: 'Zone 2–3 · 135–150 BPM',
      settings: 'Level 6–8 steady climb · Upright posture',
      estKcal: 155,
      benefit: 'High calorie burn + extra glute & calf conditioning.',
    },
    {
      id: 'cardio-hiit',
      name: 'Assault Bike / Row HIIT Finisher',
      durationMin: 10,
      intensity: 'HIIT · 20s Sprint / 40s Easy',
      settings: '10 rounds · Max effort on sprint, nasal breathing on recovery',
      estKcal: 145,
      benefit: 'Skyrockets VO2 max and post-workout EPOC burn in 10 minutes.',
    },
  ];

  const cooldownStretches: PhaseDrill[] =
    focusType === 'lower'
      ? [
          { id: 'cd-1', name: 'Seated Hamstring Fold', prescription: '45 sec · Slow nasal breathing', cue: 'Hinge from hips with a flat back — zero bouncing.' },
          { id: 'cd-2', name: 'Pigeon Pose (Glute & Piriformis)', prescription: '45 sec / side', cue: 'Sink hips gently and exhale tension out of glutes.' },
          { id: 'cd-3', name: 'Standing Quad + Calf Wall Stretch', prescription: '35 sec / side', cue: 'Keep knees close and push back heel into floor.' },
          { id: 'cd-4', name: 'Box Breathing Recovery (4-4-4-4)', prescription: '60 sec', cue: 'Switches nervous system from fight-or-flight into muscle growth.' },
        ]
      : [
          { id: 'cd-1', name: 'Doorway / Rack Pec Stretch', prescription: '45 sec / side', cue: 'Place forearm at 90° and gently lean forward to open chest.' },
          { id: 'cd-2', name: "Child's Pose Lat Stretch", prescription: '45 sec · Reach left & right', cue: 'Walk hands to each side to lengthen lats and lower back.' },
          { id: 'cd-3', name: 'Cross-Body Rear Delt + Tricep Stretch', prescription: '35 sec / side', cue: 'Drop shoulder away from ear while holding gently.' },
          { id: 'cd-4', name: 'Box Breathing Recovery (4-4-4-4)', prescription: '60 sec', cue: 'Drops heart rate and kicks off recovery immediately.' },
        ];

  return {
    focusType,
    warmupMin: 6,
    warmupDrills,
    mobilityMin: 5,
    mobilityDrills,
    cardioOptions,
    cooldownMin: 6,
    cooldownStretches,
  };
}
