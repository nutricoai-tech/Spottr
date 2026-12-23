import { SEED_EXERCISES } from '../data/exercises.js';
import { DEFAULT_TEMPLATE_BY_GOAL, PROGRAM_LIBRARY, type ProgramTemplate } from '../data/programs.js';
import type {
  AthleteProfile,
  Exercise,
  GymProfile,
  PrescribedExercise,
  ProgramDay,
  TrainingProgram,
  WorkoutSet,
} from '../types/index.js';

/**
 * Documented e1RM formula: Epley Formula = weight * (1 + reps / 30).
 * For 1 rep, e1RM equals weight directly (confirmed 1RM).
 */
export function calculateEstimated1Rm(weightKg: number, reps: number): number {
  if (weightKg <= 0 || reps <= 0) return 0;
  if (reps === 1) return Number(weightKg.toFixed(1));
  return Number((weightKg * (1 + reps / 30)).toFixed(1));
}

/**
 * Convert RIR (Reps in Reserve, 0..10) to RPE (1..10) and vice versa.
 */
export function rirToRpe(rir: number): number {
  return Math.max(1, Math.min(10, Number((10 - rir).toFixed(1))));
}

export function rpeToRir(rpe: number): number {
  return Math.max(0, Math.min(10, Math.round(10 - rpe)));
}

export interface PrDetectionResult {
  isPr: boolean;
  prType: 'confirmed_weight' | 'estimated_1rm' | 'rep_pr' | null;
  estimated1RmKg: number;
}

export function detectPersonalRecord(
  currentSet: { weightKg: number; reps: number; setType: WorkoutSet['setType'] },
  historicalWorkingSets: Array<{ weightKg: number; reps: number }>,
): PrDetectionResult {
  const estimated1RmKg = calculateEstimated1Rm(currentSet.weightKg, currentSet.reps);
  if (currentSet.setType === 'warmup' || currentSet.weightKg <= 0 || currentSet.reps <= 0) {
    return { isPr: false, prType: null, estimated1RmKg };
  }
  if (historicalWorkingSets.length === 0) {
    return {
      isPr: true,
      prType: currentSet.reps === 1 ? 'confirmed_weight' : 'estimated_1rm',
      estimated1RmKg,
    };
  }

  const maxConfirmedWeight = Math.max(...historicalWorkingSets.map((s) => s.weightKg));
  const maxE1Rm = Math.max(...historicalWorkingSets.map((s) => calculateEstimated1Rm(s.weightKg, s.reps)));
  const maxRepsAtWeight = Math.max(
    0,
    ...historicalWorkingSets.filter((s) => s.weightKg >= currentSet.weightKg).map((s) => s.reps),
  );

  if (currentSet.weightKg > maxConfirmedWeight) {
    return { isPr: true, prType: 'confirmed_weight', estimated1RmKg };
  }
  if (estimated1RmKg > maxE1Rm) {
    return { isPr: true, prType: 'estimated_1rm', estimated1RmKg };
  }
  if (currentSet.reps > maxRepsAtWeight && maxRepsAtWeight > 0) {
    return { isPr: true, prType: 'rep_pr', estimated1RmKg };
  }
  return { isPr: false, prType: null, estimated1RmKg };
}

export interface DoubleProgressionInput {
  exercise: Exercise;
  repMin: number;
  repMax: number;
  targetRir: number;
  completedWorkingSets: Array<{ weightKg: number; reps: number; rir: number | null }>;
  readinessScore?: number;
}

export interface DoubleProgressionOutput {
  action: 'increase_weight' | 'increase_reps' | 'hold_weight' | 'reduce_load';
  nextWeightKg: number;
  nextTargetReps: number;
  reasonEn: string;
  reasonAr: string;
}

export function evaluateDoubleProgression(input: DoubleProgressionInput): DoubleProgressionOutput {
  const sets = input.completedWorkingSets;
  if (sets.length === 0) {
    return {
      action: 'hold_weight',
      nextWeightKg: 20,
      nextTargetReps: input.repMin,
      reasonEn: 'No working sets recorded yet — start with conservative load.',
      reasonAr: 'لا توجد جولات أساسية مسجلة بعد — ابدأ بوزن محافظ.',
    };
  }

  const currentWeight = sets[0].weightKg;
  const readiness = input.readinessScore ?? 80;

  if (readiness < 45) {
    const reduced = Number(Math.max(0, currentWeight * 0.9).toFixed(1));
    return {
      action: 'reduce_load',
      nextWeightKg: reduced,
      nextTargetReps: input.repMin,
      reasonEn: 'Low readiness detected — deload 10% to protect recovery.',
      reasonAr: 'استشفاء منخفض — تم تقليل الوزن ١٠٪ لحماية الاستشفاء.',
    };
  }

  const allHitRepMax = sets.every((s) => s.reps >= input.repMax);
  const allMetRir = sets.every((s) => s.rir === null || s.rir >= Math.max(0, input.targetRir - 1));
  const failedRepMin = sets.some((s) => s.reps < input.repMin);

  if (allHitRepMax && allMetRir) {
    const nextWeight = Number((currentWeight + input.exercise.incrementKg).toFixed(2));
    return {
      action: 'increase_weight',
      nextWeightKg: nextWeight,
      nextTargetReps: input.repMin,
      reasonEn: `All sets hit ${input.repMax} reps within target RIR. Increase by +${input.exercise.incrementKg} kg and reset target to ${input.repMin} reps.`,
      reasonAr: `أكملت جميع الجولات بـ ${input.repMax} تكرارات ضمن الجهد المستهدف. ارفع الوزن بمقدار +${input.exercise.incrementKg} كجم وابدأ من ${input.repMin} تكرارات.`,
    };
  }

  if (failedRepMin) {
    return {
      action: 'hold_weight',
      nextWeightKg: currentWeight,
      nextTargetReps: input.repMin,
      reasonEn: `Some sets fell below ${input.repMin} reps — keep ${currentWeight} kg and stabilize form.`,
      reasonAr: `بعض الجولات كانت أقل من ${input.repMin} تكرارات — حافظ على ${currentWeight} كجم وثبّت الأداء.`,
    };
  }

  const avgReps = Math.round(sets.reduce((acc, s) => acc + s.reps, 0) / sets.length);
  return {
    action: 'increase_reps',
    nextWeightKg: currentWeight,
    nextTargetReps: Math.min(input.repMax, avgReps + 1),
    reasonEn: `Keep ${currentWeight} kg and push toward ${Math.min(input.repMax, avgReps + 1)} reps before increasing load.`,
    reasonAr: `حافظ على ${currentWeight} كجم واستهدف ${Math.min(input.repMax, avgReps + 1)} تكرارات قبل زيادة الوزن.`,
  };
}

export interface DeloadEvaluationInput {
  recentSessionE1Rms: number[]; // chronologically oldest -> newest
  currentWeek: number;
  blockLengthWeeks: number;
  avgSubjectiveFatigue: number; // 1..5 (5 = exhausted)
}

export function evaluateDeloadTrigger(input: DeloadEvaluationInput): {
  deloadRecommended: boolean;
  volumeMultiplier: number;
  reasonEn: string;
  reasonAr: string;
} {
  if (input.currentWeek >= input.blockLengthWeeks) {
    return {
      deloadRecommended: true,
      volumeMultiplier: 0.6,
      reasonEn: `Completed week ${input.currentWeek} of ${input.blockLengthWeeks} — scheduled deload (-40% volume) to dissipate fatigue.`,
      reasonAr: `أكملت الأسبوع ${input.currentWeek} من ${input.blockLengthWeeks} — أسبوع تفريغ مجدول (-٤٠٪ حجم) للتخلص من الإجهاد التراكمي.`,
    };
  }

  if (input.recentSessionE1Rms.length >= 3) {
    const peak = Math.max(...input.recentSessionE1Rms.slice(0, -2));
    const lastTwo = input.recentSessionE1Rms.slice(-2);
    const consecutiveDrop = peak > 0 && lastTwo.every((v) => v <= peak * 0.9);
    if (consecutiveDrop && input.avgSubjectiveFatigue >= 4) {
      return {
        deloadRecommended: true,
        volumeMultiplier: 0.65,
        reasonEn: 'Two consecutive sessions dropped ≥10% in e1RM alongside high fatigue — deload week proposed.',
        reasonAr: 'انخفض الأداء التقديري ≥١٠٪ في جلستين متتاليتين مع إرهاق مرتفع — يُقترح أسبوع تفريغ.',
      };
    }
  }

  return {
    deloadRecommended: false,
    volumeMultiplier: 1.0,
    reasonEn: 'Performance and fatigue trends are healthy — continue normal progression.',
    reasonAr: 'اتجاهات الأداء والاستشفاء ممتازة — استمر بالتدرج الطبيعي.',
  };
}

export function applyVolumeScaling(
  exercises: PrescribedExercise[],
  options: { readinessScale?: number; ramadanWeekOne?: boolean },
): PrescribedExercise[] {
  const readinessScale = options.readinessScale ?? 1.0;
  const ramadanScale = options.ramadanWeekOne ? 0.85 : 1.0;
  const combinedScale = readinessScale * ramadanScale;

  if (combinedScale >= 0.99) return exercises;

  return exercises.map((ex) => ({
    ...ex,
    workingSets: Math.max(2, Math.round(ex.workingSets * combinedScale)),
  }));
}

export function shortenWorkout(
  day: ProgramDay,
  availableMinutes: number,
  exercisesCatalog: Exercise[] = SEED_EXERCISES,
): ProgramDay {
  const targetExercises = availableMinutes <= 25 ? 3 : availableMinutes <= 35 ? 4 : day.exercises.length;
  const kept = day.exercises.slice(0, targetExercises).map((ex, idx) => ({
    ...ex,
    order: idx + 1,
    workingSets: availableMinutes <= 30 ? Math.max(2, ex.workingSets - 1) : ex.workingSets,
    restSec: Math.min(ex.restSec, availableMinutes <= 30 ? 90 : 120),
    notesEn: `Shortened for ${availableMinutes}m — compound priority preserved.`,
    notesAr: `تم الاختصار لـ ${availableMinutes} دقيقة مع الحفاظ على التمارين الأساسية.`,
  }));

  const muscles = Array.from(
    new Set(
      kept
        .map((k) => exercisesCatalog.find((e) => e.id === k.exerciseId)?.primaryMuscle)
        .filter((m): m is string => Boolean(m)),
    ),
  );

  return {
    ...day,
    targetDurationMin: availableMinutes,
    muscleFocus: muscles.length ? muscles : day.muscleFocus,
    exercises: kept,
  };
}

function hasEquipment(availableEquipment: string[], equipment: string): boolean {
  if (equipment === 'bodyweight' || availableEquipment.length === 0) return true;
  const norm = (s: string) => s.toLowerCase().replace(/s$/, '');
  const target = norm(equipment);
  return availableEquipment.some((e) => norm(e) === target);
}

export function findBiomechanicalSubstitute(
  exerciseId: string,
  availableEquipment: string[],
  injuries: string[],
  catalog: Exercise[] = SEED_EXERCISES,
): Exercise | null {
  const original = catalog.find((e) => e.id === exerciseId);
  if (!original) return null;

  const isSafe = (ex: Exercise) =>
    ex.id !== exerciseId &&
    hasEquipment(availableEquipment, ex.equipment) &&
    !ex.contraindications.some((c) => injuries.includes(c));

  for (const subId of original.substitutes) {
    const found = catalog.find((e) => e.id === subId);
    if (found && isSafe(found)) return found;
  }

  return catalog.find((e) => e.primaryMuscle === original.primaryMuscle && isSafe(e)) ?? null;
}

function pickSafeExercise(
  preferredIds: string[],
  availableEquipment: string[],
  injuries: string[],
  catalog: Exercise[],
): Exercise {
  for (const id of preferredIds) {
    const ex = catalog.find((e) => e.id === id);
    if (
      ex &&
      hasEquipment(availableEquipment, ex.equipment) &&
      !ex.contraindications.some((c) => injuries.includes(c))
    ) {
      return ex;
    }
  }
  return catalog.find((e) => !e.contraindications.some((c) => injuries.includes(c))) ?? catalog[0];
}

/**
 * Generates genuinely distinct periodized programs per PrimaryGoal
 * (bodybuilding vs powerlifting vs powerbuilding vs fat_loss vs recomposition vs general_fitness).
 */
export function generateTrainingProgram(
  profile: AthleteProfile,
  gymProfile: GymProfile,
  options: { ramadanMode?: boolean; readinessScale?: number } = {},
  catalog: Exercise[] = SEED_EXERCISES,
): TrainingProgram {
  const eq = gymProfile.availableEquipment;
  const inj = profile.injuries;
  const benchBase = profile.knownLiftsKg?.bench ?? (profile.experienceLevel === 'beginner' ? 40 : 75);
  const squatBase = profile.knownLiftsKg?.squat ?? (profile.experienceLevel === 'beginner' ? 50 : 100);
  const dlBase = profile.knownLiftsKg?.deadlift ?? (profile.experienceLevel === 'beginner' ? 60 : 120);

  const mkEx = (
    preferredIds: string[],
    order: number,
    workingSets: number,
    repMin: number,
    repMax: number,
    targetRir: number,
    restSec: number,
    weightKg: number,
    rule: PrescribedExercise['progressionRule'] = 'double_progression',
  ): PrescribedExercise => {
    const ex = pickSafeExercise(preferredIds, eq, inj, catalog);
    return {
      exerciseId: ex.id,
      order,
      warmupSets: order === 1 ? 2 : 1,
      workingSets,
      repMin,
      repMax,
      targetRir,
      restSec,
      suggestedWeightKg: Number(weightKg.toFixed(1)),
      progressionRule: rule,
    };
  };

  let splitType = 'upper_lower';
  let nameEn = 'Adaptive Upper / Lower';
  let nameAr = 'برنامج علوي / سفلي متكيف';
  let phase: TrainingProgram['phase'] = 'accumulation';
  let rationaleEn = '';
  let rationaleAr = '';
  let days: ProgramDay[] = [];

  if (profile.primaryGoal === 'powerlifting') {
    splitType = 'powerlifting_sbd';
    phase = 'strength';
    nameEn = '5/3/1 Competition SBD Strength Block';
    nameAr = 'برنامج باورلفتينغ — قوة السكوات والبنش والديدلفت';
    rationaleEn = 'Evidence-based 5/3/1-inspired powerlifting protocol: heavy Squat, Bench & Deadlift primaries (3–5 reps @ RIR 2, 3–4 min rest) + targeted weak-point hypertrophy.';
    rationaleAr = 'مصمم حول السكوات والبنش والديدلفت بتكرارات قوة (٣–٥) وتحكم بجهد ٢ RIR وفترات راحة ٣–٤ دقائق.';
    days = [
      {
        id: 'day-pl-1',
        dayIndex: 1,
        titleEn: 'Primary Squat & Bench',
        titleAr: 'سكوات وبنش أساسي',
        muscleFocus: ['quads', 'chest'],
        targetDurationMin: profile.sessionDurationMin,
        exercises: [
          mkEx(['ex-back-squat', 'ex-leg-press', 'ex-goblet-squat'], 1, 4, 3, 5, 2, 210, squatBase * 0.82, 'linear_strength'),
          mkEx(['ex-barbell-bench', 'ex-db-incline-press'], 2, 4, 3, 5, 2, 180, benchBase * 0.82, 'linear_strength'),
          mkEx(['ex-db-row', 'ex-cable-row'], 3, 3, 8, 10, 2, 120, 28),
          mkEx(['ex-leg-curl', 'ex-rdl-db'], 4, 3, 8, 12, 2, 90, 45),
        ],
      },
      {
        id: 'day-pl-2',
        dayIndex: 3,
        titleEn: 'Primary Deadlift & Overhead Strength',
        titleAr: 'ديدلفت وضغط علوي',
        muscleFocus: ['hamstrings', 'back', 'shoulders'],
        targetDurationMin: profile.sessionDurationMin,
        exercises: [
          mkEx(['ex-deadlift', 'ex-rdl-db'], 1, 4, 3, 5, 2, 240, dlBase * 0.82, 'linear_strength'),
          mkEx(['ex-ohp', 'ex-db-incline-press'], 2, 4, 4, 6, 2, 150, benchBase * 0.55, 'linear_strength'),
          mkEx(['ex-lat-pulldown', 'ex-pullup'], 3, 3, 8, 10, 2, 120, 55),
          mkEx(['ex-tricep-pushdown', 'ex-pushup-weighted'], 4, 3, 10, 12, 2, 90, 30),
        ],
      },
      {
        id: 'day-pl-3',
        dayIndex: 5,
        titleEn: 'Volume Bench & Lower Hypertrophy',
        titleAr: 'بنش حجم تدريبي وأرجل مساعدة',
        muscleFocus: ['chest', 'quads', 'back'],
        targetDurationMin: profile.sessionDurationMin,
        exercises: [
          mkEx(['ex-barbell-bench', 'ex-machine-chest-press'], 1, 4, 5, 7, 2, 180, benchBase * 0.75, 'rir_autoregulated'),
          mkEx(['ex-bulgarian-split-squat', 'ex-goblet-squat'], 2, 3, 6, 8, 2, 120, 24),
          mkEx(['ex-cable-row', 'ex-db-row'], 3, 3, 8, 12, 2, 90, 50),
          mkEx(['ex-bicep-curl', 'ex-db-lateral-raise'], 4, 3, 10, 15, 2, 60, 14),
        ],
      },
    ];
  } else if (profile.primaryGoal === 'powerbuilding') {
    splitType = 'powerbuilding_ul';
    phase = 'accumulation';
    nameEn = 'PHUL 4-Day Powerbuilding (Strength + Size)';
    nameAr = 'باوربلدنغ — قوة ضخمة وبناء عضلي';
    rationaleEn = 'Trusted PHUL (Power Hypertrophy Upper Lower) protocol: starts every session with a heavy compound strength anchor (4–6 reps) followed by science-backed hypertrophy accessories (8–15 reps).';
    rationaleAr = 'تبدأ كل جلسة بتمرين مركب ثقيل للقوة (٤–٦ تكرارات) تليه تمارين مساعدة للضخامة العضلية (٨–١٥ تكراراً).';
    days = [
      {
        id: 'day-pb-1',
        dayIndex: 0,
        titleEn: 'Upper Power + Chest/Back Hypertrophy',
        titleAr: 'علوي قوة + ضخامة الصدر والظهر',
        muscleFocus: ['chest', 'back', 'shoulders'],
        targetDurationMin: profile.sessionDurationMin,
        exercises: [
          mkEx(['ex-barbell-bench', 'ex-db-incline-press'], 1, 4, 4, 6, 2, 180, benchBase * 0.8, 'double_progression'),
          mkEx(['ex-lat-pulldown', 'ex-pullup'], 2, 3, 8, 12, 2, 120, 60),
          mkEx(['ex-db-incline-press', 'ex-machine-chest-press'], 3, 3, 8, 12, 1, 90, 28),
          mkEx(['ex-db-lateral-raise', 'ex-ohp'], 4, 3, 12, 15, 1, 60, 12),
          mkEx(['ex-tricep-pushdown', 'ex-bicep-curl'], 5, 3, 10, 14, 1, 60, 32),
        ],
      },
      {
        id: 'day-pb-2',
        dayIndex: 2,
        titleEn: 'Lower Power + Quad/Hamstring Volume',
        titleAr: 'سفلي قوة + ضخامة الأرجل',
        muscleFocus: ['quads', 'hamstrings'],
        targetDurationMin: profile.sessionDurationMin,
        exercises: [
          mkEx(['ex-back-squat', 'ex-leg-press', 'ex-goblet-squat'], 1, 4, 4, 6, 2, 180, squatBase * 0.8, 'double_progression'),
          mkEx(['ex-rdl-db', 'ex-deadlift'], 2, 3, 8, 10, 2, 120, 32),
          mkEx(['ex-leg-press', 'ex-bulgarian-split-squat'], 3, 3, 10, 12, 1, 120, 140),
          mkEx(['ex-leg-curl', 'ex-rdl-db'], 4, 3, 10, 15, 1, 75, 45),
        ],
      },
      {
        id: 'day-pb-3',
        dayIndex: 4,
        titleEn: 'Upper Hypertrophy + Weak-Point Focus',
        titleAr: 'علوي ضخامة وتركيز نقاط الضعف',
        muscleFocus: ['back', 'shoulders', 'biceps'],
        targetDurationMin: profile.sessionDurationMin,
        exercises: [
          mkEx(['ex-ohp', 'ex-db-incline-press'], 1, 3, 6, 8, 2, 150, benchBase * 0.55),
          mkEx(['ex-cable-row', 'ex-db-row'], 2, 4, 8, 12, 1, 90, 55),
          mkEx(['ex-machine-chest-press', 'ex-pushup-weighted'], 3, 3, 10, 14, 1, 90, 60),
          mkEx(['ex-bicep-curl', 'ex-db-lateral-raise'], 4, 3, 10, 15, 1, 60, 14),
        ],
      },
      {
        id: 'day-pb-4',
        dayIndex: 5,
        titleEn: 'Lower Hypertrophy + Posterior Chain',
        titleAr: 'سفلي ضخامة وسلسلة خلفية',
        muscleFocus: ['hamstrings', 'quads', 'glutes'],
        targetDurationMin: profile.sessionDurationMin,
        exercises: [
          mkEx(['ex-deadlift', 'ex-rdl-db'], 1, 3, 5, 6, 2, 180, dlBase * 0.78, 'double_progression'),
          mkEx(['ex-bulgarian-split-squat', 'ex-leg-press'], 2, 3, 8, 12, 1, 120, 22),
          mkEx(['ex-leg-curl', 'ex-rdl-db'], 3, 4, 10, 15, 1, 75, 48),
          mkEx(['ex-goblet-squat', 'ex-leg-press'], 4, 3, 12, 15, 1, 90, 34),
        ],
      },
    ];
  } else if (profile.primaryGoal === 'bodybuilding') {
    splitType = 'ppl_hypertrophy';
    phase = 'accumulation';
    nameEn = 'Science-Based Push / Pull / Legs (PPL)';
    nameAr = 'برنامج ضخامة عضلية (دفع / سحب / أرجل)';
    rationaleEn = 'Trusted hypertrophy PPL split targeting 12–16 weekly hard sets per muscle group (8–15 reps @ RIR 1–2) with optimal stretch-mediated tension and recovery spacing.';
    rationaleAr = 'يستهدف ١٢–١٦ جولة فعالة أسبوعياً لكل عضلة في نطاق ٨–١٥ تكراراً مع أولوية لنقاط الضعف.';
    days = [
      {
        id: 'day-bb-push',
        dayIndex: 0,
        titleEn: 'Push — Chest, Shoulders & Triceps',
        titleAr: 'دفع — صدر وأكتاف وترايسبس',
        muscleFocus: ['chest', 'shoulders', 'triceps'],
        targetDurationMin: profile.sessionDurationMin,
        exercises: [
          mkEx(['ex-db-incline-press', 'ex-barbell-bench', 'ex-pushup-weighted'], 1, 4, 8, 12, 1, 120, 30),
          mkEx(['ex-machine-chest-press', 'ex-barbell-bench'], 2, 3, 10, 14, 1, 90, 65),
          mkEx(['ex-db-lateral-raise', 'ex-ohp'], 3, 4, 12, 16, 1, 60, 12),
          mkEx(['ex-tricep-pushdown', 'ex-pushup-weighted'], 4, 3, 10, 15, 1, 60, 35),
        ],
      },
      {
        id: 'day-bb-pull',
        dayIndex: 2,
        titleEn: 'Pull — Back & Biceps',
        titleAr: 'سحب — ظهر وبايسبس',
        muscleFocus: ['back', 'biceps'],
        targetDurationMin: profile.sessionDurationMin,
        exercises: [
          mkEx(['ex-lat-pulldown', 'ex-pullup', 'ex-db-row'], 1, 4, 8, 12, 1, 120, 60),
          mkEx(['ex-cable-row', 'ex-db-row'], 2, 4, 10, 12, 1, 90, 55),
          mkEx(['ex-db-row', 'ex-lat-pulldown'], 3, 3, 10, 14, 1, 90, 28),
          mkEx(['ex-bicep-curl', 'ex-cable-row'], 4, 4, 10, 15, 1, 60, 14),
        ],
      },
      {
        id: 'day-bb-legs',
        dayIndex: 4,
        titleEn: 'Legs — Quads, Hamstrings & Glutes',
        titleAr: 'أرجل — أماميات وخلفيات وأرداف',
        muscleFocus: ['quads', 'hamstrings'],
        targetDurationMin: profile.sessionDurationMin,
        exercises: [
          mkEx(['ex-leg-press', 'ex-back-squat', 'ex-goblet-squat'], 1, 4, 8, 12, 1, 150, 150),
          mkEx(['ex-rdl-db', 'ex-deadlift'], 2, 4, 8, 12, 2, 120, 30),
          mkEx(['ex-bulgarian-split-squat', 'ex-goblet-squat'], 3, 3, 10, 12, 1, 90, 20),
          mkEx(['ex-leg-curl', 'ex-rdl-db'], 4, 3, 12, 15, 1, 75, 45),
        ],
      },
    ];
  } else {
    // fat_loss / recomposition / general_fitness
    splitType = 'full_body_strength_retention';
    phase = 'accumulation';
    nameEn =
      profile.primaryGoal === 'fat_loss'
        ? 'Fat-Loss Muscle Retention Split'
        : profile.primaryGoal === 'recomposition'
          ? 'Body Recomposition Full-Body Split'
          : 'Athletic Full-Body Foundation';
    nameAr =
      profile.primaryGoal === 'fat_loss'
        ? 'برنامج حرق الدهون والحفاظ على العضل'
        : profile.primaryGoal === 'recomposition'
          ? 'برنامج إعادة تشكيل الجسم (حرق وبناء)'
          : 'برنامج اللياقة والقوة الشاملة';
    rationaleEn =
      'Balances high-ROI compound lifts with manageable systemic fatigue so you retain or build lean muscle while recovering well in a deficit.';
    rationaleAr =
      'يوازن بين التمارين المركبة عالية الفائدة وإجهاد متوازن للحفاظ على الكتلة العضلية وبنائها أثناء العجز الحراري.';
    days = [
      {
        id: 'day-fb-1',
        dayIndex: 0,
        titleEn: 'Full Body A — Push & Quad Emphasis',
        titleAr: 'جسم كامل أ — تركيز الدفع والأماميات',
        muscleFocus: ['chest', 'quads', 'back'],
        targetDurationMin: profile.sessionDurationMin,
        exercises: [
          mkEx(['ex-db-incline-press', 'ex-machine-chest-press', 'ex-pushup-weighted'], 1, 3, 8, 12, 2, 120, 26),
          mkEx(['ex-goblet-squat', 'ex-leg-press', 'ex-back-squat'], 2, 3, 8, 12, 2, 120, 32),
          mkEx(['ex-lat-pulldown', 'ex-db-row'], 3, 3, 10, 12, 2, 90, 50),
          mkEx(['ex-db-lateral-raise', 'ex-tricep-pushdown'], 4, 3, 12, 15, 2, 60, 10),
        ],
      },
      {
        id: 'day-fb-2',
        dayIndex: 2,
        titleEn: 'Full Body B — Hinge & Pull Emphasis',
        titleAr: 'جسم كامل ب — تركيز السحب والخلفيات',
        muscleFocus: ['hamstrings', 'back', 'shoulders'],
        targetDurationMin: profile.sessionDurationMin,
        exercises: [
          mkEx(['ex-rdl-db', 'ex-leg-curl'], 1, 3, 8, 12, 2, 120, 26),
          mkEx(['ex-cable-row', 'ex-db-row'], 2, 3, 10, 12, 2, 90, 48),
          mkEx(['ex-machine-chest-press', 'ex-pushup-weighted'], 3, 3, 10, 14, 2, 90, 55),
          mkEx(['ex-bicep-curl', 'ex-tricep-pushdown'], 4, 3, 12, 15, 2, 60, 12),
        ],
      },
      {
        id: 'day-fb-3',
        dayIndex: 4,
        titleEn: 'Full Body C — Athletic Strength & Core',
        titleAr: 'جسم كامل ج — قوة رياضية وتوازن',
        muscleFocus: ['quads', 'chest', 'back'],
        targetDurationMin: profile.sessionDurationMin,
        exercises: [
          mkEx(['ex-bulgarian-split-squat', 'ex-goblet-squat'], 1, 3, 8, 10, 2, 120, 18),
          mkEx(['ex-barbell-bench', 'ex-db-incline-press', 'ex-pushup-weighted'], 2, 3, 6, 10, 2, 120, benchBase * 0.72),
          mkEx(['ex-db-row', 'ex-lat-pulldown'], 3, 3, 10, 12, 2, 90, 24),
          mkEx(['ex-db-lateral-raise', 'ex-bicep-curl'], 4, 3, 12, 15, 2, 60, 10),
        ],
      },
    ];
  }

  const scaledDays = days.map((d) => ({
    ...d,
    exercises: applyVolumeScaling(d.exercises, {
      readinessScale: options.readinessScale,
      ramadanWeekOne: options.ramadanMode,
    }),
  }));

  return {
    id: `prog-${profile.userId}-${profile.primaryGoal}`,
    userId: profile.userId,
    gymProfileId: gymProfile.id,
    nameEn,
    nameAr,
    goal: profile.primaryGoal,
    splitType,
    currentWeek: 1,
    blockLengthWeeks: 6,
    phase,
    rationaleEn: options.ramadanMode
      ? `${rationaleEn} Ramadan Mode active: Week-1 heavy working volume scaled by -15% to preserve strength while fasting.`
      : rationaleEn,
    rationaleAr: options.ramadanMode
      ? `${rationaleAr} وضع رمضان مفعّل: تم تخفيض حجم الجولات الأساسية بنسبة ١٥٪ في الأسبوع الأول للحفاظ على القوة أثناء الصيام.`
      : rationaleAr,
    days: scaledDays,
    createdAt: new Date().toISOString(),
  };
}

export function generateProgramFromTemplate(
  templateId: string,
  profile: AthleteProfile,
  gymProfile: GymProfile,
  options: { ramadanMode?: boolean; readinessScale?: number } = {},
  catalog: Exercise[] = SEED_EXERCISES,
): TrainingProgram {
  const tpl: ProgramTemplate =
    PROGRAM_LIBRARY.find((t) => t.id === templateId) ??
    PROGRAM_LIBRARY.find((t) => t.id === DEFAULT_TEMPLATE_BY_GOAL[profile.primaryGoal]) ??
    PROGRAM_LIBRARY[0];

  const eq = gymProfile.availableEquipment;
  const inj = profile.injuries;
  const bw = profile.currentWeightKg > 35 ? profile.currentWeightKg : 80;
  const bwFactor = Math.max(0.55, Math.min(1.35, bw / 80));
  const lvlFactor = profile.experienceLevel === 'beginner' ? 0.72 : profile.experienceLevel === 'advanced' ? 1.15 : 1;
  const lifts = {
    bench: profile.knownLiftsKg?.bench || Math.round(bw * (profile.experienceLevel === 'beginner' ? 0.55 : profile.experienceLevel === 'advanced' ? 1.25 : 0.95)),
    squat: profile.knownLiftsKg?.squat || Math.round(bw * (profile.experienceLevel === 'beginner' ? 0.75 : profile.experienceLevel === 'advanced' ? 1.65 : 1.3)),
    deadlift: profile.knownLiftsKg?.deadlift || Math.round(bw * (profile.experienceLevel === 'beginner' ? 0.95 : profile.experienceLevel === 'advanced' ? 2.0 : 1.6)),
    ohp:
      profile.knownLiftsKg?.overheadPress ||
      Math.round((profile.knownLiftsKg?.bench || bw * 0.9) * 0.62),
  };

  const days: ProgramDay[] = tpl.days.map((d) => ({
    id: `${tpl.id}-${d.key}`,
    dayIndex: d.dayIndex,
    titleEn: d.titleEn,
    titleAr: d.titleEn,
    muscleFocus: d.focus,
    targetDurationMin: tpl.sessionMin,
    exercises: applyVolumeScaling(
      d.exercises.map((te, idx) => {
        const picked = pickSafeExercise([te.exerciseId], eq, inj, catalog);
        const rawWeight =
          typeof te.load === 'number'
            ? te.load * bwFactor * lvlFactor
            : lifts[te.load.lift] * te.load.pct;
        const rounded = picked.incrementKg > 0 ? Math.round(rawWeight / picked.incrementKg) * picked.incrementKg : 0;
        return {
          exerciseId: picked.id,
          order: idx + 1,
          warmupSets: idx === 0 ? 2 : 1,
          workingSets: te.sets,
          repMin: te.repMin,
          repMax: te.repMax,
          targetRir: te.rir,
          restSec: te.restSec,
          suggestedWeightKg: Number(Math.max(0, rounded).toFixed(1)),
          progressionRule: te.rule ?? 'double_progression',
          notesEn: te.noteEn,
        };
      }),
      { readinessScale: options.readinessScale, ramadanWeekOne: options.ramadanMode },
    ),
  }));

  return {
    id: `prog-${profile.userId}-${tpl.id}`,
    userId: profile.userId,
    gymProfileId: gymProfile.id,
    nameEn: tpl.nameEn,
    nameAr: tpl.nameEn,
    goal: profile.primaryGoal,
    splitType: tpl.splitType,
    currentWeek: 1,
    blockLengthWeeks: tpl.blockLengthWeeks,
    phase: tpl.phase,
    rationaleEn: `${tpl.lineageEn}. Calibrated to your 1RMs (Squat ${lifts.squat}kg · Bench ${lifts.bench}kg · Deadlift ${lifts.deadlift}kg · OHP ${lifts.ohp}kg). ${tpl.progressionEn}`,
    rationaleAr: `${tpl.lineageEn}. ${tpl.progressionEn}`,
    days,
    createdAt: new Date().toISOString(),
  };
}

export interface ProgramRecommendation {
  template: ProgramTemplate;
  matchScore: number;
  rank: number;
  badge: 'BEST MATCH' | 'RUNNER-UP' | 'CAUTION' | null;
  reasons: string[];
  cautionEn: string | null;
}

/**
 * Scores and ranks all programs for an athlete based on their primary goal,
 * weekly schedule, experience level, body weight / relative strength, and active injuries.
 * Surfaces clear safety warnings when a split could overload or risk injury.
 */
export function recommendProgramsForAthlete(
  profile: Partial<AthleteProfile> | null | undefined,
): ProgramRecommendation[] {
  const goal = profile?.primaryGoal ?? 'powerbuilding';
  const level = profile?.experienceLevel ?? 'intermediate';
  const daysAvail = profile?.trainingDaysPerWeek ?? 4;
  const bw = profile?.currentWeightKg && profile.currentWeightKg > 35 ? profile.currentWeightKg : 80;
  const injuries = (profile?.injuries ?? []).map((i) => i.toLowerCase());
  const lifts = profile?.knownLiftsKg;
  const sbdTotal = (lifts?.squat ?? 0) + (lifts?.bench ?? 0) + (lifts?.deadlift ?? 0);
  const relStrength = sbdTotal > 0 ? sbdTotal / bw : 0;

  const scored = PROGRAM_LIBRARY.map((tpl) => {
    let score = 50;
    const reasons: string[] = [];
    let cautionEn: string | null = null;

    // 1. Goal alignment
    if (tpl.goals.includes(goal)) {
      score += 24;
      reasons.push(`Directly matches your ${goal.replace('_', ' ')} goal`);
    } else {
      score -= 8;
    }

    // 2. Schedule fit (days/week)
    const dayDiff = Math.abs(tpl.daysPerWeek - daysAvail);
    if (dayDiff === 0) {
      score += 18;
      reasons.push(`Exact fit for your ${daysAvail} days/week schedule`);
    } else if (dayDiff === 1) {
      score += 10;
      reasons.push(`Close fit for your ${daysAvail} days/week schedule (${tpl.daysPerWeek}d/wk)`);
    } else if (tpl.daysPerWeek > daysAvail + 1) {
      score -= 14;
      cautionEn = `Requires ${tpl.daysPerWeek} days/week, which exceeds your ${daysAvail}-day target and may hurt recovery.`;
    } else {
      score -= 4;
    }

    // 3. Experience & volume safety
    if (tpl.level === level) {
      score += 14;
      reasons.push(`Volume & intensity match your ${level} training level`);
    } else if (level === 'beginner' && tpl.level === 'advanced') {
      score -= 28;
      cautionEn = `Not recommended for beginners — ${tpl.daysPerWeek} high-volume days/week carries high fatigue and overuse injury risk. Start with Foundation 3-Day or Upper/Lower 4-Day.`;
    } else if (level === 'beginner' && tpl.daysPerWeek >= 5) {
      score -= 20;
      cautionEn = `High weekly frequency (${tpl.daysPerWeek} days/week) can overwhelm beginner joint recovery. Build a 3–4 day base first.`;
    } else if (level === 'advanced' && tpl.level === 'beginner') {
      score -= 10;
      reasons.push(`Lower volume — best used only as a busy-week or deload block`);
    }

    // 4. Relative strength / bodyweight calibration
    if (relStrength > 0) {
      if (relStrength >= 3.8 && (tpl.id === 'tpl-powerbuilding-5x' || tpl.id === 'tpl-pro-lpp-6')) {
        score += 8;
        reasons.push(`Your ${relStrength.toFixed(1)}× BW SBD ratio supports higher-frequency loading`);
      } else if (relStrength < 2.2 && (tpl.id === 'tpl-foundation-3' || tpl.id === 'tpl-upper-lower-4')) {
        score += 8;
        reasons.push(`Optimal progression rate for building your strength base at ${bw} kg BW`);
      }
    }

    // 5. Injury safety checks
    const hasBackInjury = injuries.some((i) => i.includes('back'));
    const hasKneeInjury = injuries.some((i) => i.includes('knee'));
    const hasShoulderInjury = injuries.some((i) => i.includes('shoulder'));

    if (hasBackInjury && (tpl.id === 'tpl-powerbuilding-5x' || tpl.id === 'tpl-pro-lpp-6')) {
      score -= 16;
      cautionEn = `Lower-back caution: this split includes heavy barbell deadlifts/squats & good mornings. AthleOS will auto-swap contraindicated lifts, or choose Upper/Lower 4-Day / Foundation 3-Day for safer axial loading.`;
    }
    if (hasKneeInjury && tpl.id === 'tpl-hybrid-bb-run') {
      score -= 18;
      cautionEn = `Knee-pain caution: 3 weekly running days plus high-bar squats can aggravate knee pain. Prefer Upper/Lower 4-Day or Foundation 3-Day until pain-free.`;
    }
    if (hasShoulderInjury && tpl.id === 'tpl-pro-lpp-6') {
      score -= 10;
      cautionEn = cautionEn ?? `Shoulder caution: high weekly pressing & dip volume — keep RIR conservative and use machine/neutral-grip swaps.`;
    }

    const clamped = Math.max(25, Math.min(99, Math.round(score)));
    if (reasons.length === 0) {
      reasons.push(`${tpl.daysPerWeek} days/week · ~${tpl.sessionMin} min/session`);
    }

    return {
      template: tpl,
      matchScore: clamped,
      rank: 0,
      badge: null as ProgramRecommendation['badge'],
      reasons,
      cautionEn,
    };
  });

  scored.sort((a, b) => b.matchScore - a.matchScore);
  return scored.map((item, idx) => ({
    ...item,
    rank: idx + 1,
    badge: item.cautionEn
      ? 'CAUTION'
      : idx === 0
      ? 'BEST MATCH'
      : idx === 1
      ? 'RUNNER-UP'
      : null,
  }));
}
