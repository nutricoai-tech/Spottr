import type { PrimaryGoal, PrescribedExercise, TrainingProgram } from '../types/index.js';

export type BaseLift = 'squat' | 'bench' | 'deadlift' | 'ohp';

export interface TemplateExercise {
  exerciseId: string;
  sets: number;
  repMin: number;
  repMax: number;
  rir: number;
  restSec: number;
  /** Fixed starting load in kg, or a percentage of the athlete's estimated 1RM on a base lift. */
  load: number | { lift: BaseLift; pct: number };
  rule?: PrescribedExercise['progressionRule'];
  noteEn?: string;
}

export interface TemplateDay {
  key: string;
  titleEn: string;
  focus: string[];
  dayIndex: number;
  exercises: TemplateExercise[];
}

export interface ProgramTemplate {
  id: string;
  nameEn: string;
  tagline: string;
  splitType: string;
  phase: TrainingProgram['phase'];
  level: 'beginner' | 'intermediate' | 'advanced';
  goals: PrimaryGoal[];
  daysPerWeek: number;
  sessionMin: number;
  blockLengthWeeks: number;
  lineageEn: string;
  descriptionEn: string;
  progressionEn: string;
  highlights: string[];
  accent: 'lime' | 'blue' | 'emerald' | 'amber' | 'coral' | 'cyan';
  days: TemplateDay[];
}

const pct = (lift: BaseLift, p: number) => ({ lift, pct: p });

/**
 * Curated library of established, publicly documented training structures.
 * Each template follows the set/rep/frequency structure of its lineage; loads are
 * individualized from the athlete's lifts and then auto-progressed by the deterministic engine.
 */
export const PROGRAM_LIBRARY: ProgramTemplate[] = [
  {
    id: 'tpl-5x5-linear',
    nameEn: 'Foundation 5×5 Linear Strength',
    tagline: 'The classic beginner strength builder',
    splitType: 'linear_5x5',
    phase: 'strength',
    level: 'beginner',
    goals: ['general_fitness', 'powerlifting', 'recomposition'],
    daysPerWeek: 3,
    sessionMin: 50,
    blockLengthWeeks: 12,
    lineageEn: 'Classic 5×5 A/B linear progression (Reg Park → StrongLifts / Starting Strength lineage)',
    descriptionEn:
      'Alternate Workout A and B three times per week. Five heavy sets of five on the big barbell lifts build a strength base faster than anything else for new lifters.',
    progressionEn: 'Add 2.5 kg to every lift each session you complete all 5×5. Miss 3 sessions in a row → deload 10%.',
    highlights: ['3 days / week', '~50 min', 'Barbell-focused', 'Fastest beginner gains'],
    accent: 'emerald',
    days: [
      {
        key: 'A',
        titleEn: 'Workout A — Squat · Bench · Row',
        focus: ['quads', 'chest', 'back'],
        dayIndex: 0,
        exercises: [
          { exerciseId: 'ex-back-squat', sets: 5, repMin: 5, repMax: 5, rir: 2, restSec: 180, load: pct('squat', 0.7), rule: 'linear_strength' },
          { exerciseId: 'ex-barbell-bench', sets: 5, repMin: 5, repMax: 5, rir: 2, restSec: 180, load: pct('bench', 0.7), rule: 'linear_strength' },
          { exerciseId: 'ex-barbell-row', sets: 5, repMin: 5, repMax: 5, rir: 2, restSec: 150, load: pct('bench', 0.6), rule: 'linear_strength' },
        ],
      },
      {
        key: 'B',
        titleEn: 'Workout B — Squat · Press · Deadlift',
        focus: ['quads', 'shoulders', 'hamstrings'],
        dayIndex: 2,
        exercises: [
          { exerciseId: 'ex-back-squat', sets: 5, repMin: 5, repMax: 5, rir: 2, restSec: 180, load: pct('squat', 0.7), rule: 'linear_strength' },
          { exerciseId: 'ex-ohp', sets: 5, repMin: 5, repMax: 5, rir: 2, restSec: 150, load: pct('ohp', 0.7), rule: 'linear_strength' },
          { exerciseId: 'ex-deadlift', sets: 1, repMin: 5, repMax: 5, rir: 2, restSec: 240, load: pct('deadlift', 0.75), rule: 'linear_strength' },
        ],
      },
      {
        key: 'A2',
        titleEn: 'Workout A — Squat · Bench · Row',
        focus: ['quads', 'chest', 'back'],
        dayIndex: 4,
        exercises: [
          { exerciseId: 'ex-back-squat', sets: 5, repMin: 5, repMax: 5, rir: 2, restSec: 180, load: pct('squat', 0.72), rule: 'linear_strength' },
          { exerciseId: 'ex-barbell-bench', sets: 5, repMin: 5, repMax: 5, rir: 2, restSec: 180, load: pct('bench', 0.72), rule: 'linear_strength' },
          { exerciseId: 'ex-barbell-row', sets: 5, repMin: 5, repMax: 5, rir: 2, restSec: 150, load: pct('bench', 0.62), rule: 'linear_strength' },
        ],
      },
    ],
  },
  {
    id: 'tpl-ppl-6',
    nameEn: 'Push / Pull / Legs Hypertrophy',
    tagline: 'The gold-standard bodybuilding split',
    splitType: 'ppl_hypertrophy',
    phase: 'accumulation',
    level: 'intermediate',
    goals: ['bodybuilding', 'recomposition'],
    daysPerWeek: 6,
    sessionMin: 65,
    blockLengthWeeks: 6,
    lineageEn: 'PPL ×2 frequency split; weekly volume of 12–20 hard sets per muscle aligned with Schoenfeld et al. hypertrophy dose-response research',
    descriptionEn:
      'Each muscle is trained twice per week. Day A emphasises heavier compounds, Day B emphasises stretch-focused isolation. Run 3 days (PPL ×1) or 6 days (PPL ×2).',
    progressionEn: 'Double progression: hit the top of the rep range on all sets at target RIR → add the smallest load increment.',
    highlights: ['3 or 6 days / week', '~65 min', '2× weekly frequency', '12–20 sets per muscle'],
    accent: 'lime',
    days: [
      {
        key: 'push-a',
        titleEn: 'Push A — Chest, Shoulders & Triceps',
        focus: ['chest', 'shoulders', 'triceps'],
        dayIndex: 0,
        exercises: [
          { exerciseId: 'ex-db-incline-press', sets: 4, repMin: 8, repMax: 12, rir: 2, restSec: 150, load: 30 },
          { exerciseId: 'ex-barbell-bench', sets: 3, repMin: 6, repMax: 10, rir: 2, restSec: 150, load: pct('bench', 0.72) },
          { exerciseId: 'ex-cable-fly', sets: 3, repMin: 12, repMax: 15, rir: 1, restSec: 75, load: 15 },
          { exerciseId: 'ex-db-lateral-raise', sets: 4, repMin: 12, repMax: 20, rir: 1, restSec: 60, load: 10 },
          { exerciseId: 'ex-tricep-pushdown', sets: 3, repMin: 10, repMax: 15, rir: 1, restSec: 60, load: 30 },
        ],
      },
      {
        key: 'pull-a',
        titleEn: 'Pull A — Back, Rear Delts & Biceps',
        focus: ['back', 'rear_delts', 'biceps'],
        dayIndex: 1,
        exercises: [
          { exerciseId: 'ex-pullup', sets: 4, repMin: 6, repMax: 10, rir: 2, restSec: 150, load: 0 },
          { exerciseId: 'ex-barbell-row', sets: 3, repMin: 8, repMax: 10, rir: 2, restSec: 120, load: pct('bench', 0.65) },
          { exerciseId: 'ex-cable-row', sets: 3, repMin: 10, repMax: 12, rir: 1, restSec: 90, load: 55 },
          { exerciseId: 'ex-face-pull', sets: 3, repMin: 15, repMax: 20, rir: 1, restSec: 60, load: 20 },
          { exerciseId: 'ex-bicep-curl', sets: 3, repMin: 10, repMax: 15, rir: 1, restSec: 60, load: 12 },
        ],
      },
      {
        key: 'legs-a',
        titleEn: 'Legs A — Quads, Hamstrings & Calves',
        focus: ['quads', 'hamstrings', 'calves'],
        dayIndex: 2,
        exercises: [
          { exerciseId: 'ex-back-squat', sets: 4, repMin: 6, repMax: 10, rir: 2, restSec: 180, load: pct('squat', 0.7) },
          { exerciseId: 'ex-rdl-db', sets: 3, repMin: 8, repMax: 12, rir: 2, restSec: 120, load: 30 },
          { exerciseId: 'ex-leg-extension', sets: 3, repMin: 12, repMax: 15, rir: 1, restSec: 75, load: 45 },
          { exerciseId: 'ex-leg-curl', sets: 3, repMin: 10, repMax: 15, rir: 1, restSec: 75, load: 40 },
          { exerciseId: 'ex-calf-raise', sets: 4, repMin: 10, repMax: 15, rir: 1, restSec: 60, load: 60 },
        ],
      },
      {
        key: 'push-b',
        titleEn: 'Push B — Shoulder-Led Press & Stretch',
        focus: ['shoulders', 'chest', 'triceps'],
        dayIndex: 3,
        exercises: [
          { exerciseId: 'ex-ohp', sets: 4, repMin: 6, repMax: 10, rir: 2, restSec: 150, load: pct('ohp', 0.7) },
          { exerciseId: 'ex-machine-chest-press', sets: 3, repMin: 10, repMax: 12, rir: 1, restSec: 90, load: 60 },
          { exerciseId: 'ex-incline-barbell-bench', sets: 3, repMin: 8, repMax: 12, rir: 2, restSec: 120, load: pct('bench', 0.6) },
          { exerciseId: 'ex-db-lateral-raise', sets: 4, repMin: 12, repMax: 20, rir: 1, restSec: 60, load: 10 },
          { exerciseId: 'ex-skull-crusher', sets: 3, repMin: 10, repMax: 12, rir: 1, restSec: 75, load: 25 },
        ],
      },
      {
        key: 'pull-b',
        titleEn: 'Pull B — Lat Width & Arm Volume',
        focus: ['back', 'biceps'],
        dayIndex: 4,
        exercises: [
          { exerciseId: 'ex-lat-pulldown', sets: 4, repMin: 8, repMax: 12, rir: 1, restSec: 120, load: 60 },
          { exerciseId: 'ex-db-row', sets: 3, repMin: 10, repMax: 12, rir: 1, restSec: 90, load: 30 },
          { exerciseId: 'ex-face-pull', sets: 3, repMin: 15, repMax: 20, rir: 1, restSec: 60, load: 20 },
          { exerciseId: 'ex-hammer-curl', sets: 3, repMin: 10, repMax: 12, rir: 1, restSec: 60, load: 14 },
          { exerciseId: 'ex-bicep-curl', sets: 2, repMin: 12, repMax: 15, rir: 0, restSec: 60, load: 10 },
        ],
      },
      {
        key: 'legs-b',
        titleEn: 'Legs B — Posterior Chain & Glutes',
        focus: ['hamstrings', 'glutes', 'quads'],
        dayIndex: 5,
        exercises: [
          { exerciseId: 'ex-deadlift', sets: 3, repMin: 5, repMax: 8, rir: 2, restSec: 210, load: pct('deadlift', 0.7) },
          { exerciseId: 'ex-leg-press', sets: 3, repMin: 10, repMax: 15, rir: 1, restSec: 120, load: 140 },
          { exerciseId: 'ex-hip-thrust', sets: 3, repMin: 8, repMax: 12, rir: 1, restSec: 90, load: 80 },
          { exerciseId: 'ex-bulgarian-split-squat', sets: 3, repMin: 8, repMax: 12, rir: 1, restSec: 90, load: 16 },
          { exerciseId: 'ex-calf-raise', sets: 4, repMin: 10, repMax: 15, rir: 1, restSec: 60, load: 60 },
        ],
      },
    ],
  },
  {
    id: 'tpl-phul',
    nameEn: 'PHUL — Power Hypertrophy Upper Lower',
    tagline: 'Get strong and big at the same time',
    splitType: 'powerbuilding_ul',
    phase: 'accumulation',
    level: 'intermediate',
    goals: ['powerbuilding'],
    daysPerWeek: 4,
    sessionMin: 70,
    blockLengthWeeks: 8,
    lineageEn: 'PHUL 4-day upper/lower structure (Brandon Campbell): 2 power days (3–5 reps) + 2 hypertrophy days (8–12 reps)',
    descriptionEn:
      'Two heavy power days build top-end strength on the main lifts. Two hypertrophy days add the volume that grows muscle. Each muscle hit twice per week.',
    progressionEn: 'Power days: add 2.5 kg when all sets hit 5 reps. Hypertrophy days: double progression in the 8–12 range.',
    highlights: ['4 days / week', '~70 min', 'Strength + size', 'Upper/Lower ×2'],
    accent: 'blue',
    days: [
      {
        key: 'upper-power',
        titleEn: 'Upper Power',
        focus: ['chest', 'back', 'shoulders'],
        dayIndex: 0,
        exercises: [
          { exerciseId: 'ex-barbell-bench', sets: 4, repMin: 3, repMax: 5, rir: 2, restSec: 180, load: pct('bench', 0.82), rule: 'linear_strength' },
          { exerciseId: 'ex-barbell-row', sets: 4, repMin: 3, repMax: 5, rir: 2, restSec: 180, load: pct('bench', 0.75), rule: 'linear_strength' },
          { exerciseId: 'ex-ohp', sets: 3, repMin: 5, repMax: 8, rir: 2, restSec: 150, load: pct('ohp', 0.75) },
          { exerciseId: 'ex-lat-pulldown', sets: 3, repMin: 6, repMax: 10, rir: 2, restSec: 120, load: 65 },
          { exerciseId: 'ex-bicep-curl', sets: 2, repMin: 6, repMax: 10, rir: 1, restSec: 75, load: 14 },
          { exerciseId: 'ex-skull-crusher', sets: 2, repMin: 6, repMax: 10, rir: 1, restSec: 75, load: 25 },
        ],
      },
      {
        key: 'lower-power',
        titleEn: 'Lower Power',
        focus: ['quads', 'hamstrings', 'calves'],
        dayIndex: 1,
        exercises: [
          { exerciseId: 'ex-back-squat', sets: 4, repMin: 3, repMax: 5, rir: 2, restSec: 210, load: pct('squat', 0.82), rule: 'linear_strength' },
          { exerciseId: 'ex-deadlift', sets: 3, repMin: 3, repMax: 5, rir: 2, restSec: 240, load: pct('deadlift', 0.8), rule: 'linear_strength' },
          { exerciseId: 'ex-leg-press', sets: 3, repMin: 10, repMax: 15, rir: 2, restSec: 120, load: 160 },
          { exerciseId: 'ex-leg-curl', sets: 3, repMin: 6, repMax: 10, rir: 1, restSec: 90, load: 45 },
          { exerciseId: 'ex-calf-raise', sets: 4, repMin: 6, repMax: 10, rir: 1, restSec: 60, load: 70 },
        ],
      },
      {
        key: 'upper-hyp',
        titleEn: 'Upper Hypertrophy',
        focus: ['chest', 'back', 'arms'],
        dayIndex: 3,
        exercises: [
          { exerciseId: 'ex-incline-barbell-bench', sets: 4, repMin: 8, repMax: 12, rir: 1, restSec: 120, load: pct('bench', 0.62) },
          { exerciseId: 'ex-cable-fly', sets: 3, repMin: 8, repMax: 12, rir: 1, restSec: 75, load: 15 },
          { exerciseId: 'ex-cable-row', sets: 4, repMin: 8, repMax: 12, rir: 1, restSec: 90, load: 55 },
          { exerciseId: 'ex-db-row', sets: 3, repMin: 8, repMax: 12, rir: 1, restSec: 90, load: 30 },
          { exerciseId: 'ex-db-lateral-raise', sets: 3, repMin: 10, repMax: 15, rir: 1, restSec: 60, load: 10 },
          { exerciseId: 'ex-hammer-curl', sets: 3, repMin: 8, repMax: 12, rir: 1, restSec: 60, load: 14 },
          { exerciseId: 'ex-tricep-pushdown', sets: 3, repMin: 8, repMax: 12, rir: 1, restSec: 60, load: 32 },
        ],
      },
      {
        key: 'lower-hyp',
        titleEn: 'Lower Hypertrophy',
        focus: ['quads', 'glutes', 'hamstrings'],
        dayIndex: 4,
        exercises: [
          { exerciseId: 'ex-front-squat', sets: 4, repMin: 8, repMax: 12, rir: 2, restSec: 150, load: pct('squat', 0.55) },
          { exerciseId: 'ex-bulgarian-split-squat', sets: 3, repMin: 8, repMax: 12, rir: 1, restSec: 90, load: 18 },
          { exerciseId: 'ex-leg-extension', sets: 3, repMin: 10, repMax: 15, rir: 1, restSec: 75, load: 45 },
          { exerciseId: 'ex-leg-curl', sets: 3, repMin: 10, repMax: 15, rir: 1, restSec: 75, load: 40 },
          { exerciseId: 'ex-calf-raise', sets: 3, repMin: 8, repMax: 12, rir: 1, restSec: 60, load: 60 },
        ],
      },
    ],
  },
  {
    id: 'tpl-531-bbb',
    nameEn: '5/3/1 Boring But Big',
    tagline: 'The most proven intermediate strength system',
    splitType: 'powerlifting_sbd',
    phase: 'strength',
    level: 'intermediate',
    goals: ['powerlifting', 'powerbuilding'],
    daysPerWeek: 4,
    sessionMin: 60,
    blockLengthWeeks: 4,
    lineageEn: "Jim Wendler's 5/3/1 wave loading off a 90% Training Max, with the 'Boring But Big' 5×10 supplemental template",
    descriptionEn:
      'One main lift per day using the 5/3/1 monthly wave (5s, 3s, 5/3/1, deload), followed by 5×10 of the same lift at 50–60% for size. Slow, relentless, proven.',
    progressionEn: 'After each 4-week cycle: +2.5 kg Training Max on bench & press, +5 kg on squat & deadlift.',
    highlights: ['4 days / week', '~60 min', 'One main lift per day', 'Monthly wave cycles'],
    accent: 'coral',
    days: [
      {
        key: 'squat',
        titleEn: 'Day 1 — Squat 5/3/1 + BBB',
        focus: ['quads', 'glutes', 'hamstrings'],
        dayIndex: 0,
        exercises: [
          { exerciseId: 'ex-back-squat', sets: 3, repMin: 5, repMax: 5, rir: 1, restSec: 210, load: pct('squat', 0.765), rule: 'linear_strength', noteEn: 'Wk1: 65/75/85% TM ×5, last set AMRAP' },
          { exerciseId: 'ex-back-squat', sets: 5, repMin: 10, repMax: 10, rir: 3, restSec: 120, load: pct('squat', 0.45), noteEn: 'BBB 5×10 @ 50% TM' },
          { exerciseId: 'ex-leg-curl', sets: 3, repMin: 10, repMax: 15, rir: 2, restSec: 75, load: 40 },
          { exerciseId: 'ex-plank', sets: 3, repMin: 30, repMax: 60, rir: 2, restSec: 60, load: 0, noteEn: 'Seconds per set' },
        ],
      },
      {
        key: 'bench',
        titleEn: 'Day 2 — Bench 5/3/1 + BBB',
        focus: ['chest', 'triceps', 'back'],
        dayIndex: 1,
        exercises: [
          { exerciseId: 'ex-barbell-bench', sets: 3, repMin: 5, repMax: 5, rir: 1, restSec: 180, load: pct('bench', 0.765), rule: 'linear_strength', noteEn: 'Wk1: 65/75/85% TM ×5, last set AMRAP' },
          { exerciseId: 'ex-barbell-bench', sets: 5, repMin: 10, repMax: 10, rir: 3, restSec: 120, load: pct('bench', 0.45), noteEn: 'BBB 5×10 @ 50% TM' },
          { exerciseId: 'ex-db-row', sets: 5, repMin: 10, repMax: 10, rir: 2, restSec: 75, load: 30 },
        ],
      },
      {
        key: 'deadlift',
        titleEn: 'Day 3 — Deadlift 5/3/1 + BBB',
        focus: ['hamstrings', 'back', 'glutes'],
        dayIndex: 3,
        exercises: [
          { exerciseId: 'ex-deadlift', sets: 3, repMin: 5, repMax: 5, rir: 1, restSec: 240, load: pct('deadlift', 0.765), rule: 'linear_strength', noteEn: 'Wk1: 65/75/85% TM ×5, last set AMRAP' },
          { exerciseId: 'ex-deadlift', sets: 5, repMin: 10, repMax: 10, rir: 3, restSec: 150, load: pct('deadlift', 0.45), noteEn: 'BBB 5×10 @ 50% TM' },
          { exerciseId: 'ex-hip-thrust', sets: 3, repMin: 10, repMax: 12, rir: 2, restSec: 90, load: 80 },
        ],
      },
      {
        key: 'press',
        titleEn: 'Day 4 — Overhead Press 5/3/1 + BBB',
        focus: ['shoulders', 'triceps', 'back'],
        dayIndex: 4,
        exercises: [
          { exerciseId: 'ex-ohp', sets: 3, repMin: 5, repMax: 5, rir: 1, restSec: 180, load: pct('ohp', 0.765), rule: 'linear_strength', noteEn: 'Wk1: 65/75/85% TM ×5, last set AMRAP' },
          { exerciseId: 'ex-ohp', sets: 5, repMin: 10, repMax: 10, rir: 3, restSec: 120, load: pct('ohp', 0.45), noteEn: 'BBB 5×10 @ 50% TM' },
          { exerciseId: 'ex-pullup', sets: 5, repMin: 6, repMax: 10, rir: 2, restSec: 90, load: 0 },
        ],
      },
    ],
  },
  {
    id: 'tpl-upper-lower',
    nameEn: 'Upper / Lower 4-Day Hypertrophy',
    tagline: 'Balanced size for busy schedules',
    splitType: 'upper_lower_hypertrophy',
    phase: 'accumulation',
    level: 'intermediate',
    goals: ['bodybuilding', 'recomposition', 'general_fitness'],
    daysPerWeek: 4,
    sessionMin: 60,
    blockLengthWeeks: 6,
    lineageEn: 'Classic 4-day upper/lower split with 2× weekly frequency — the most-studied frequency for natural hypertrophy',
    descriptionEn:
      'Four sessions, every muscle twice a week, with enough recovery for people working full-time. Compound first, then targeted isolation.',
    progressionEn: 'Double progression with RIR 1–2. Week 6 is an automatic deload.',
    highlights: ['4 days / week', '~60 min', 'Work-life friendly', '2× frequency'],
    accent: 'cyan',
    days: [
      {
        key: 'upper-1',
        titleEn: 'Upper 1 — Horizontal Focus',
        focus: ['chest', 'back', 'arms'],
        dayIndex: 0,
        exercises: [
          { exerciseId: 'ex-barbell-bench', sets: 4, repMin: 6, repMax: 8, rir: 2, restSec: 150, load: pct('bench', 0.75) },
          { exerciseId: 'ex-cable-row', sets: 4, repMin: 8, repMax: 12, rir: 1, restSec: 120, load: 55 },
          { exerciseId: 'ex-db-incline-press', sets: 3, repMin: 10, repMax: 12, rir: 1, restSec: 90, load: 26 },
          { exerciseId: 'ex-face-pull', sets: 3, repMin: 15, repMax: 20, rir: 1, restSec: 60, load: 20 },
          { exerciseId: 'ex-bicep-curl', sets: 3, repMin: 10, repMax: 12, rir: 1, restSec: 60, load: 12 },
        ],
      },
      {
        key: 'lower-1',
        titleEn: 'Lower 1 — Squat Focus',
        focus: ['quads', 'hamstrings', 'calves'],
        dayIndex: 1,
        exercises: [
          { exerciseId: 'ex-back-squat', sets: 4, repMin: 6, repMax: 8, rir: 2, restSec: 180, load: pct('squat', 0.72) },
          { exerciseId: 'ex-rdl-db', sets: 3, repMin: 8, repMax: 12, rir: 2, restSec: 120, load: 30 },
          { exerciseId: 'ex-leg-extension', sets: 3, repMin: 12, repMax: 15, rir: 1, restSec: 75, load: 45 },
          { exerciseId: 'ex-calf-raise', sets: 4, repMin: 10, repMax: 15, rir: 1, restSec: 60, load: 60 },
        ],
      },
      {
        key: 'upper-2',
        titleEn: 'Upper 2 — Vertical Focus',
        focus: ['shoulders', 'back', 'arms'],
        dayIndex: 3,
        exercises: [
          { exerciseId: 'ex-ohp', sets: 4, repMin: 6, repMax: 8, rir: 2, restSec: 150, load: pct('ohp', 0.72) },
          { exerciseId: 'ex-lat-pulldown', sets: 4, repMin: 8, repMax: 12, rir: 1, restSec: 120, load: 60 },
          { exerciseId: 'ex-cable-fly', sets: 3, repMin: 12, repMax: 15, rir: 1, restSec: 75, load: 15 },
          { exerciseId: 'ex-db-lateral-raise', sets: 4, repMin: 12, repMax: 20, rir: 1, restSec: 60, load: 10 },
          { exerciseId: 'ex-tricep-pushdown', sets: 3, repMin: 10, repMax: 15, rir: 1, restSec: 60, load: 30 },
        ],
      },
      {
        key: 'lower-2',
        titleEn: 'Lower 2 — Hinge Focus',
        focus: ['hamstrings', 'glutes', 'quads'],
        dayIndex: 4,
        exercises: [
          { exerciseId: 'ex-deadlift', sets: 3, repMin: 5, repMax: 6, rir: 2, restSec: 210, load: pct('deadlift', 0.75) },
          { exerciseId: 'ex-leg-press', sets: 3, repMin: 10, repMax: 15, rir: 1, restSec: 120, load: 140 },
          { exerciseId: 'ex-leg-curl', sets: 3, repMin: 10, repMax: 15, rir: 1, restSec: 75, load: 40 },
          { exerciseId: 'ex-hip-thrust', sets: 3, repMin: 8, repMax: 12, rir: 1, restSec: 90, load: 70 },
        ],
      },
    ],
  },
  {
    id: 'tpl-fullbody-recomp',
    nameEn: 'Full-Body 3-Day Fat Loss & Recomp',
    tagline: 'Keep every gram of muscle while you lean out',
    splitType: 'full_body_strength_retention',
    phase: 'accumulation',
    level: 'beginner',
    goals: ['fat_loss', 'recomposition', 'general_fitness'],
    daysPerWeek: 3,
    sessionMin: 50,
    blockLengthWeeks: 8,
    lineageEn: 'Full-body A/B/C 3×/week structure — the ACSM-recommended frequency for muscle retention during a calorie deficit',
    descriptionEn:
      'Three full-body sessions cover every muscle with high-ROI compounds and manageable fatigue, so recovery holds up while you eat in a deficit.',
    progressionEn: 'Keep loads heavy (RIR 2). In a deficit, maintaining strength is the win — rep PRs are a bonus.',
    highlights: ['3 days / week', '~50 min', 'Deficit-friendly', 'Muscle retention'],
    accent: 'amber',
    days: [
      {
        key: 'fb-a',
        titleEn: 'Full Body A — Squat & Press',
        focus: ['quads', 'chest', 'back'],
        dayIndex: 0,
        exercises: [
          { exerciseId: 'ex-goblet-squat', sets: 3, repMin: 8, repMax: 12, rir: 2, restSec: 120, load: 28 },
          { exerciseId: 'ex-db-incline-press', sets: 3, repMin: 8, repMax: 12, rir: 2, restSec: 120, load: 24 },
          { exerciseId: 'ex-lat-pulldown', sets: 3, repMin: 10, repMax: 12, rir: 2, restSec: 90, load: 50 },
          { exerciseId: 'ex-db-lateral-raise', sets: 3, repMin: 12, repMax: 15, rir: 2, restSec: 60, load: 8 },
          { exerciseId: 'ex-plank', sets: 3, repMin: 30, repMax: 45, rir: 2, restSec: 45, load: 0, noteEn: 'Seconds per set' },
        ],
      },
      {
        key: 'fb-b',
        titleEn: 'Full Body B — Hinge & Pull',
        focus: ['hamstrings', 'back', 'shoulders'],
        dayIndex: 2,
        exercises: [
          { exerciseId: 'ex-rdl-db', sets: 3, repMin: 8, repMax: 12, rir: 2, restSec: 120, load: 26 },
          { exerciseId: 'ex-cable-row', sets: 3, repMin: 10, repMax: 12, rir: 2, restSec: 90, load: 48 },
          { exerciseId: 'ex-machine-chest-press', sets: 3, repMin: 10, repMax: 12, rir: 2, restSec: 90, load: 50 },
          { exerciseId: 'ex-face-pull', sets: 3, repMin: 15, repMax: 20, rir: 2, restSec: 60, load: 18 },
          { exerciseId: 'ex-hammer-curl', sets: 2, repMin: 10, repMax: 12, rir: 2, restSec: 60, load: 12 },
        ],
      },
      {
        key: 'fb-c',
        titleEn: 'Full Body C — Athletic Strength',
        focus: ['quads', 'glutes', 'chest'],
        dayIndex: 4,
        exercises: [
          { exerciseId: 'ex-bulgarian-split-squat', sets: 3, repMin: 8, repMax: 10, rir: 2, restSec: 120, load: 16 },
          { exerciseId: 'ex-barbell-bench', sets: 3, repMin: 6, repMax: 10, rir: 2, restSec: 120, load: pct('bench', 0.7) },
          { exerciseId: 'ex-db-row', sets: 3, repMin: 10, repMax: 12, rir: 2, restSec: 90, load: 24 },
          { exerciseId: 'ex-hip-thrust', sets: 3, repMin: 10, repMax: 12, rir: 2, restSec: 90, load: 60 },
          { exerciseId: 'ex-tricep-pushdown', sets: 2, repMin: 12, repMax: 15, rir: 2, restSec: 60, load: 25 },
        ],
      },
    ],
  },
];

export const DEFAULT_TEMPLATE_BY_GOAL: Record<PrimaryGoal, string> = {
  bodybuilding: 'tpl-ppl-6',
  powerlifting: 'tpl-531-bbb',
  powerbuilding: 'tpl-phul',
  fat_loss: 'tpl-fullbody-recomp',
  recomposition: 'tpl-fullbody-recomp',
  general_fitness: 'tpl-5x5-linear',
};
