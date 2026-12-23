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
 * AthleOS Flagship 5-Program Training Suite:
 * 1. Hybrid Bodybuilding & Running (7-Day)
 * 2. AthleOS Powerbuilding 5× Full-Body (5-Day, 10-Week Block)
 * 3. AthleOS Pro LPP 6-Day Hypertrophy (6-Day, 8-Week Block)
 * 4. AthleOS Upper / Lower 4-Day Aesthetic & Glute Split (4-Day, 8-Week Block)
 * 5. AthleOS Foundation 3-Day Strength & Recomp (3-Day, 8-Week Block)
 */
export const PROGRAM_LIBRARY: ProgramTemplate[] = [
  {
    id: 'tpl-hybrid-bb-run',
    nameEn: 'Hybrid Bodybuilding & Running',
    tagline: 'Build dense muscle while getting faster every week',
    splitType: 'hybrid_bb_run',
    phase: 'accumulation',
    level: 'intermediate',
    goals: ['bodybuilding', 'recomposition', 'fat_loss', 'general_fitness'],
    daysPerWeek: 7,
    sessionMin: 60,
    blockLengthWeeks: 8,
    lineageEn: 'AthleOS Concurrent Hybrid Architecture: 4 high-stimulus Full-Body hypertrophy days alternated with 2 Speed Runs and 1 Zone-2 Long Run',
    descriptionEn:
      'Engineered for hybrid athletes who want a muscular, aesthetic physique without sacrificing running speed or aerobic endurance. High-stimulus lifting days are paired with structured speed and endurance sessions to minimize interference.',
    progressionEn:
      'Lifting days use double progression (hit top of rep range cleanly → add smallest load increment). Running days progress pace or total distance by 5–10% every 2 weeks.',
    highlights: ['7 days / week', '4 Full-Body + 3 Runs', 'Zero-junk-volume lifts', 'Speed + Zone-2 base'],
    accent: 'cyan',
    days: [
      {
        key: 'day-1',
        titleEn: 'Day 1 — Full Body A (Lats · Chest · Quads · Delts)',
        focus: ['lats', 'chest', 'quads', 'shoulders'],
        dayIndex: 0,
        exercises: [
          { exerciseId: 'ex-single-arm-iliac-pulldown', sets: 3, repMin: 8, repMax: 12, rir: 1, restSec: 90, load: 30, noteEn: '2–3 working sets · Drive elbow toward hip' },
          { exerciseId: 'ex-db-incline-press', sets: 3, repMin: 8, repMax: 12, rir: 1, restSec: 120, load: 28, noteEn: '2–3 working sets · Deep chest stretch' },
          { exerciseId: 'ex-adductor-machine', sets: 3, repMin: 8, repMax: 12, rir: 1, restSec: 90, load: 45, noteEn: '2–3 working sets · Controlled eccentric' },
          { exerciseId: 'ex-leg-press', sets: 3, repMin: 8, repMax: 12, rir: 1, restSec: 150, load: 160, noteEn: '2–3 working sets · Full knee flexion' },
          { exerciseId: 'ex-db-lateral-raise', sets: 3, repMin: 8, repMax: 12, rir: 1, restSec: 60, load: 12, noteEn: '2–3 working sets · Lead with elbows' },
          { exerciseId: 'ex-face-pull', sets: 3, repMin: 8, repMax: 12, rir: 1, restSec: 60, load: 22, noteEn: '2–3 working sets · External rotation at top' },
        ],
      },
      {
        key: 'day-2',
        titleEn: 'Day 2 — Speed Run (Intervals / Tempo)',
        focus: ['cardio', 'quads', 'calves'],
        dayIndex: 1,
        exercises: [
          { exerciseId: 'ex-speed-run', sets: 6, repMin: 1, repMax: 1, rir: 2, restSec: 90, load: 0, noteEn: '6 × 400m fast intervals (or 20m tempo) + 10m warm-up/cooldown' },
        ],
      },
      {
        key: 'day-3',
        titleEn: 'Day 3 — Full Body B (Delts · Hamstrings · Back · Arms)',
        focus: ['shoulders', 'hamstrings', 'back', 'triceps', 'biceps'],
        dayIndex: 2,
        exercises: [
          { exerciseId: 'ex-seated-db-shoulder-press', sets: 3, repMin: 8, repMax: 12, rir: 1, restSec: 120, load: 24, noteEn: '2–3 working sets · Controlled bottom pause' },
          { exerciseId: 'ex-rdl-db', sets: 2, repMin: 6, repMax: 8, rir: 1, restSec: 150, load: 34, noteEn: '2 heavy working sets · Push hips far back' },
          { exerciseId: 'ex-narrow-machine-row', sets: 3, repMin: 8, repMax: 12, rir: 1, restSec: 90, load: 55, noteEn: '2–3 working sets · Chest glued to pad' },
          { exerciseId: 'ex-hammer-preacher-curl', sets: 3, repMin: 8, repMax: 12, rir: 1, restSec: 75, load: 14, noteEn: '2–3 working sets · Full bottom stretch' },
          { exerciseId: 'ex-cable-lateral-raise', sets: 3, repMin: 8, repMax: 12, rir: 1, restSec: 60, load: 10, noteEn: '2–3 working sets · Constant cable tension' },
          { exerciseId: 'ex-tricep-pushdown', sets: 3, repMin: 8, repMax: 12, rir: 1, restSec: 75, load: 30, noteEn: '2–3 working sets · Full lockout squeeze' },
          { exerciseId: 'ex-cross-body-tricep-cable', sets: 3, repMin: 8, repMax: 12, rir: 1, restSec: 60, load: 12.5, noteEn: '2–3 working sets · Elbow pinned in place' },
        ],
      },
      {
        key: 'day-4',
        titleEn: 'Day 4 — Speed Run (Threshold / Strides)',
        focus: ['cardio', 'hamstrings', 'calves'],
        dayIndex: 3,
        exercises: [
          { exerciseId: 'ex-speed-run', sets: 4, repMin: 1, repMax: 1, rir: 2, restSec: 120, load: 0, noteEn: '4 × 800m–1km at threshold pace with 2 min easy jog recovery' },
        ],
      },
      {
        key: 'day-5',
        titleEn: 'Day 5 — Full Body C (Weighted Calisthenics · Legs · Arms)',
        focus: ['lats', 'chest', 'hamstrings', 'quads', 'biceps'],
        dayIndex: 4,
        exercises: [
          { exerciseId: 'ex-pullup', sets: 4, repMin: 6, repMax: 8, rir: 1, restSec: 150, load: 10, noteEn: 'Weighted Pull-Ups · 4 × 6–8 · Full dead-hang stretch' },
          { exerciseId: 'ex-weighted-dip', sets: 4, repMin: 6, repMax: 8, rir: 1, restSec: 150, load: 15, noteEn: 'Weighted Dips · 4 × 6–8 · 15° forward lean' },
          { exerciseId: 'ex-leg-curl', sets: 3, repMin: 8, repMax: 12, rir: 1, restSec: 90, load: 45, noteEn: 'Seated Leg Curl · 2–3 × 8–12' },
          { exerciseId: 'ex-leg-extension', sets: 3, repMin: 8, repMax: 12, rir: 1, restSec: 90, load: 55, noteEn: '2–3 working sets · Pause 1s at top' },
          { exerciseId: 'ex-trap-bar-shrug', sets: 3, repMin: 12, repMax: 12, rir: 1, restSec: 90, load: 90, noteEn: '3 × 12 · 1s peak shrug pause' },
          { exerciseId: 'ex-bayesian-curl', sets: 3, repMin: 8, repMax: 12, rir: 1, restSec: 75, load: 12.5, noteEn: '2–3 working sets · Elbow behind torso' },
        ],
      },
      {
        key: 'day-6',
        titleEn: 'Day 6 — Long Run (Zone-2 Aerobic Endurance)',
        focus: ['cardio', 'quads', 'hamstrings', 'calves'],
        dayIndex: 5,
        exercises: [
          { exerciseId: 'ex-long-run', sets: 1, repMin: 1, repMax: 1, rir: 3, restSec: 60, load: 0, noteEn: '45–75 min conversational Zone-2 pace (65–75% max HR)' },
        ],
      },
      {
        key: 'day-7',
        titleEn: 'Day 7 — Full Body D (Squat · Posterior · Upper Sculpt)',
        focus: ['quads', 'hamstrings', 'chest', 'lats', 'calves'],
        dayIndex: 6,
        exercises: [
          { exerciseId: 'ex-heel-elevated-squat', sets: 3, repMin: 6, repMax: 8, rir: 1, restSec: 180, load: pct('squat', 0.72), noteEn: 'Heel-elevated high-bar · Upright torso, deep knee bend' },
          { exerciseId: 'ex-lying-leg-curl', sets: 3, repMin: 8, repMax: 12, rir: 1, restSec: 90, load: 40, noteEn: '2–3 working sets · Hips pinned down' },
          { exerciseId: 'ex-cable-fly', sets: 3, repMin: 8, repMax: 12, rir: 1, restSec: 75, load: 17.5, noteEn: '2–3 working sets · Deep chest stretch' },
          { exerciseId: 'ex-neutral-lat-pulldown', sets: 3, repMin: 8, repMax: 12, rir: 1, restSec: 90, load: 55, noteEn: '2–3 working sets · Pull elbows straight down' },
          { exerciseId: 'ex-reverse-fly', sets: 3, repMin: 8, repMax: 12, rir: 1, restSec: 60, load: 35, noteEn: '2–3 working sets · Sweep wide for rear delts' },
          { exerciseId: 'ex-calf-raise', sets: 3, repMin: 12, repMax: 15, rir: 0, restSec: 60, load: 60, noteEn: '2–3 × 12–15 · 2s stretch at bottom' },
        ],
      },
    ],
  },
  {
    id: 'tpl-powerbuilding-5x',
    nameEn: 'AthleOS Powerbuilding 5× Full-Body',
    tagline: 'Max out Squat, Bench & Deadlift while packing on size',
    splitType: 'powerbuilding_5x',
    phase: 'strength',
    level: 'intermediate',
    goals: ['powerbuilding', 'powerlifting', 'bodybuilding'],
    daysPerWeek: 5,
    sessionMin: 65,
    blockLengthWeeks: 10,
    lineageEn: 'High-frequency 5-day Full-Body Powerbuilding block: %1RM top singles & back-offs on SBD paired with RPE-guided hypertrophy accessories',
    descriptionEn:
      'Train 5 days per week with high-frequency skill mastery on Squat, Bench Press, and Deadlift alongside targeted bodybuilding accessories for lats, delts, arms, glutes, and calves. Culminates in a Week-10 strength test.',
    progressionEn:
      'Main barbell lifts wave %1RM and RPE across the 10-week block (top single @ 85–90% + back-off sets). Hypertrophy accessories progress via double progression at RPE 8–9.',
    highlights: ['5 days / week', '10-week SBD peak', 'Top singles + back-offs', 'Full physique accessories'],
    accent: 'lime',
    days: [
      {
        key: 'fb-1',
        titleEn: 'Full Body 1 — Back Squat · OHP · Good Morning · Row',
        focus: ['quads', 'shoulders', 'hamstrings', 'back'],
        dayIndex: 0,
        exercises: [
          { exerciseId: 'ex-back-squat', sets: 1, repMin: 1, repMax: 1, rir: 3, restSec: 240, load: pct('squat', 0.86), rule: 'linear_strength', noteEn: 'Top Single @ 85–87.5% · Focus on technique & explosive power' },
          { exerciseId: 'ex-back-squat', sets: 3, repMin: 5, repMax: 5, rir: 2, restSec: 210, load: pct('squat', 0.76), rule: 'linear_strength', noteEn: 'Back-off sets @ 75–77.5% · Upper back tight to the bar' },
          { exerciseId: 'ex-ohp', sets: 2, repMin: 8, repMax: 8, rir: 4, restSec: 150, load: pct('ohp', 0.7), noteEn: 'Intentionally light @ 70% for shoulder stability — big bench tomorrow' },
          { exerciseId: 'ex-pin-good-morning', sets: 2, repMin: 8, repMax: 10, rir: 4, restSec: 150, load: pct('squat', 0.45), noteEn: 'Pin Good Morning or 45° Back Extension · Vertical shins' },
          { exerciseId: 'ex-narrow-machine-row', sets: 4, repMin: 8, repMax: 10, rir: 1, restSec: 90, load: 60, noteEn: 'Chest-Supported Row · Minimize cheating' },
        ],
      },
      {
        key: 'fb-2',
        titleEn: 'Full Body 2 — Strict Bench · Leg Curl · Curls & Core',
        focus: ['chest', 'hamstrings', 'biceps', 'rear_delts', 'calves', 'core'],
        dayIndex: 1,
        exercises: [
          { exerciseId: 'ex-barbell-bench', sets: 1, repMin: 1, repMax: 1, rir: 2, restSec: 240, load: pct('bench', 0.885), rule: 'linear_strength', noteEn: 'Strict 1s paused Top Single @ 87.5–90%' },
          { exerciseId: 'ex-barbell-bench', sets: 3, repMin: 3, repMax: 3, rir: 2, restSec: 210, load: pct('bench', 0.825), rule: 'linear_strength', noteEn: 'Back-off sets @ 82.5% · Quick chest pause, explode up' },
          { exerciseId: 'ex-leg-curl', sets: 3, repMin: 10, repMax: 12, rir: 2, restSec: 90, load: 45, noteEn: 'Seated Leg Curl · Hard hamstring squeeze' },
          { exerciseId: 'ex-strict-curl', sets: 4, repMin: 6, repMax: 8, rir: 0, restSec: 90, load: 30, noteEn: 'Barbell/EZ-Bar Strict Curl · Elbows pinned at sides' },
          { exerciseId: 'ex-face-pull', sets: 3, repMin: 15, repMax: 20, rir: 1, restSec: 90, load: 20, noteEn: 'Seated Face Pull · Focus on rear-delt contraction' },
          { exerciseId: 'ex-calf-raise', sets: 3, repMin: 10, repMax: 12, rir: 0, restSec: 90, load: 65, noteEn: 'Standing Calf Raise · Push close to failure' },
          { exerciseId: 'ex-hanging-leg-raise', sets: 3, repMin: 6, repMax: 8, rir: 2, restSec: 90, load: 0, noteEn: 'Controlled knees-to-chest or straight-leg raises' },
        ],
      },
      {
        key: 'fb-3',
        titleEn: 'Full Body 3 — Anderson Squat · Close-Grip Bench · Lats',
        focus: ['quads', 'chest', 'lats', 'triceps'],
        dayIndex: 2,
        exercises: [
          { exerciseId: 'ex-anderson-squat', sets: 3, repMin: 8, repMax: 8, rir: 4, restSec: 180, load: pct('squat', 0.65), noteEn: 'Pin squat starting from dead stop just above parallel' },
          { exerciseId: 'ex-close-grip-bench', sets: 3, repMin: 8, repMax: 8, rir: 4, restSec: 180, load: pct('bench', 0.68), noteEn: 'Shoulder-width grip · Elbows tucked closer to sides' },
          { exerciseId: 'ex-neutral-lat-pulldown', sets: 4, repMin: 6, repMax: 8, rir: 1, restSec: 150, load: 60, noteEn: 'Pull elbows down against your sides' },
          { exerciseId: 'ex-db-skull-crusher', sets: 3, repMin: 8, repMax: 10, rir: 0, restSec: 90, load: 14, noteEn: 'Arc dumbbells behind head · Constant tension on triceps' },
        ],
      },
      {
        key: 'fb-4',
        titleEn: 'Full Body 4 — Deadlift · Pause Deadlift · Delts & Arms',
        focus: ['hamstrings', 'back', 'shoulders', 'lats', 'biceps'],
        dayIndex: 4,
        exercises: [
          { exerciseId: 'ex-deadlift', sets: 1, repMin: 4, repMax: 4, rir: 1, restSec: 240, load: pct('deadlift', 0.85), rule: 'linear_strength', noteEn: 'Top set @ 85% · Brace lats and pull slack out of bar' },
          { exerciseId: 'ex-pause-deadlift', sets: 2, repMin: 4, repMax: 4, rir: 3, restSec: 180, load: pct('deadlift', 0.675), noteEn: '1s pause right after plates leave the floor @ 67.5%' },
          { exerciseId: 'ex-db-lateral-raise', sets: 4, repMin: 15, repMax: 20, rir: 1, restSec: 90, load: 10 },
          { exerciseId: 'ex-band-pull-apart', sets: 4, repMin: 15, repMax: 20, rir: 1, restSec: 90, load: 0, noteEn: 'Rear-delt mind-muscle squeeze' },
          { exerciseId: 'ex-cable-pullover', sets: 3, repMin: 15, repMax: 20, rir: 3, restSec: 90, load: 22.5, noteEn: 'Constant lat tension · Big overhead stretch' },
          { exerciseId: 'ex-hammer-curl', sets: 4, repMin: 8, repMax: 10, rir: 1, restSec: 90, load: 16 },
        ],
      },
      {
        key: 'fb-5',
        titleEn: 'Full Body 5 — Squat · Bench · Helms Row · Hip Abduction',
        focus: ['quads', 'chest', 'back', 'glutes'],
        dayIndex: 5,
        exercises: [
          { exerciseId: 'ex-back-squat', sets: 4, repMin: 6, repMax: 6, rir: 2, restSec: 210, load: pct('squat', 0.7), rule: 'linear_strength' },
          { exerciseId: 'ex-barbell-bench', sets: 4, repMin: 6, repMax: 6, rir: 2, restSec: 210, load: pct('bench', 0.725), rule: 'linear_strength' },
          { exerciseId: 'ex-helms-row', sets: 3, repMin: 10, repMax: 12, rir: 2, restSec: 150, load: 24, noteEn: 'Chest-supported DB row · Minimize cheating' },
          { exerciseId: 'ex-hip-abduction', sets: 3, repMin: 12, repMax: 15, rir: 2, restSec: 90, load: 45, noteEn: '1s squeeze at peak contraction' },
        ],
      },
    ],
  },
  {
    id: 'tpl-pro-lpp-6',
    nameEn: 'AthleOS Pro LPP 6-Day Hypertrophy',
    tagline: 'High-volume Legs / Push / Pull ×2 for maximum muscle growth',
    splitType: 'lpp_6day',
    phase: 'accumulation',
    level: 'advanced',
    goals: ['bodybuilding', 'recomposition'],
    daysPerWeek: 6,
    sessionMin: 70,
    blockLengthWeeks: 8,
    lineageEn: 'Intermediate/Advanced Legs · Push · Pull ×2 split — 14–20 hard weekly sets per muscle group with strength & stretch-focused pairings',
    descriptionEn:
      'Every muscle group is hit twice per week across 6 focused sessions: Days 1–3 prioritize heavy mechanical tension on core compounds, while Days 4–6 target full-stretch hypertrophy, cable isolation, and weak-point growth.',
    progressionEn:
      'Double progression on hypertrophy movements (RPE 7–9) + progressive %1RM overload on Squat, Deadlift, Bench, and Overhead Press.',
    highlights: ['6 days / week', 'Legs / Push / Pull ×2', '14–20 sets / muscle', 'Full aesthetics & arms'],
    accent: 'blue',
    days: [
      {
        key: 'legs-1',
        titleEn: 'Day 1 — Legs #1 (Squat · Deadlift · Hip Thrust · Quads/Hams)',
        focus: ['quads', 'hamstrings', 'glutes', 'calves'],
        dayIndex: 0,
        exercises: [
          { exerciseId: 'ex-back-squat', sets: 4, repMin: 5, repMax: 5, rir: 3, restSec: 210, load: pct('squat', 0.7), rule: 'linear_strength', noteEn: '70% 1RM · 15° toe flare, drive knees out laterally' },
          { exerciseId: 'ex-deadlift', sets: 2, repMin: 8, repMax: 8, rir: 3, restSec: 210, load: pct('deadlift', 0.65), noteEn: '65% 1RM · Brace lats, pull slack out of bar' },
          { exerciseId: 'ex-hip-thrust', sets: 3, repMin: 10, repMax: 12, rir: 4, restSec: 150, load: 90, noteEn: 'Tuck chin & rib cage down, move strictly at hips' },
          { exerciseId: 'ex-walking-lunge', sets: 2, repMin: 20, repMax: 20, rir: 3, restSec: 90, load: 14, noteEn: '20 reps each leg · Medium strides' },
          { exerciseId: 'ex-leg-extension', sets: 3, repMin: 15, repMax: 15, rir: 3, restSec: 30, load: 55, noteEn: 'A1 Superset with Seated Leg Curl · Squeeze quads' },
          { exerciseId: 'ex-leg-curl', sets: 3, repMin: 15, repMax: 15, rir: 3, restSec: 90, load: 45, noteEn: 'A2 Superset · Squeeze hamstrings' },
          { exerciseId: 'ex-calf-raise', sets: 3, repMin: 10, repMax: 10, rir: 3, restSec: 90, load: 65, noteEn: 'Full bottom stretch, no bouncing' },
        ],
      },
      {
        key: 'push-1',
        titleEn: 'Day 2 — Push #1 (Bench · DB OHP · Weighted Dip · Cable Flye)',
        focus: ['chest', 'shoulders', 'triceps', 'core'],
        dayIndex: 1,
        exercises: [
          { exerciseId: 'ex-barbell-bench', sets: 3, repMin: 4, repMax: 4, rir: 2, restSec: 150, load: pct('bench', 0.75), rule: 'linear_strength', noteEn: '75% 1RM · 45° elbow tuck, tight shoulder blades' },
          { exerciseId: 'ex-seated-db-shoulder-press', sets: 3, repMin: 8, repMax: 10, rir: 3, restSec: 150, load: 24, noteEn: 'Full ROM, upright torso' },
          { exerciseId: 'ex-weighted-dip', sets: 3, repMin: 6, repMax: 10, rir: 3, restSec: 90, load: 12.5, noteEn: '15° forward lean, 45° elbow tuck' },
          { exerciseId: 'ex-cable-fly', sets: 3, repMin: 12, repMax: 15, rir: 2, restSec: 90, load: 15, noteEn: 'Low-to-high cable flye · Pull elbows up & in' },
          { exerciseId: 'ex-db-skull-crusher', sets: 3, repMin: 12, repMax: 12, rir: 2, restSec: 90, load: 12, noteEn: 'Isolateral DB skull crusher · Elbows inline with head' },
          { exerciseId: 'ex-db-lateral-raise', sets: 3, repMin: 15, repMax: 15, rir: 2, restSec: 90, load: 10 },
          { exerciseId: 'ex-ab-wheel-rollout', sets: 3, repMin: 6, repMax: 6, rir: 3, restSec: 90, load: 0, noteEn: 'Posterior pelvic tilt · Squeeze glutes' },
        ],
      },
      {
        key: 'pull-1',
        titleEn: 'Day 3 — Pull #1 (Pull-Up · Pendlay Row · High Row · Arms)',
        focus: ['lats', 'back', 'rear_delts', 'biceps'],
        dayIndex: 2,
        exercises: [
          { exerciseId: 'ex-1arm-lat-pull-in', sets: 2, repMin: 15, repMax: 20, rir: 5, restSec: 90, load: 20, noteEn: 'Light lat activation · Drive elbow down and in' },
          { exerciseId: 'ex-pullup', sets: 4, repMin: 6, repMax: 8, rir: 3, restSec: 150, load: 0, noteEn: 'Pull elbows down & in, minimize swinging' },
          { exerciseId: 'ex-pendlay-row', sets: 3, repMin: 8, repMax: 10, rir: 3, restSec: 150, load: pct('bench', 0.65), noteEn: 'Dead stop each rep · Pull to lower chest' },
          { exerciseId: 'ex-machine-high-row', sets: 3, repMin: 10, repMax: 12, rir: 2, restSec: 90, load: 55, noteEn: 'Focus on squeezing lats' },
          { exerciseId: 'ex-face-pull', sets: 3, repMin: 20, repMax: 20, rir: 2, restSec: 90, load: 18, noteEn: 'Seated face pull · Pull elbows up & out' },
          { exerciseId: 'ex-reverse-ez-curl', sets: 3, repMin: 20, repMax: 20, rir: 1, restSec: 30, load: 20, noteEn: 'A1 Superset · Arc bar out, squeeze forearms' },
          { exerciseId: 'ex-supinated-ez-curl', sets: 3, repMin: 15, repMax: 15, rir: 1, restSec: 90, load: 22.5, noteEn: 'A2 Superset · Arc bar out, squeeze biceps' },
          { exerciseId: 'ex-db-preacher-curl', sets: 3, repMin: 12, repMax: 12, rir: 3, restSec: 90, load: 12 },
        ],
      },
      {
        key: 'legs-2',
        titleEn: 'Day 4 — Legs #2 (Deadlift · Front Squat · Unilateral Legs)',
        focus: ['hamstrings', 'quads', 'glutes', 'calves'],
        dayIndex: 3,
        exercises: [
          { exerciseId: 'ex-deadlift', sets: 4, repMin: 4, repMax: 4, rir: 2, restSec: 210, load: pct('deadlift', 0.725), rule: 'linear_strength', noteEn: '72.5% 1RM · Brace lats, pull slack out of bar' },
          { exerciseId: 'ex-front-squat', sets: 3, repMin: 6, repMax: 8, rir: 3, restSec: 150, load: pct('squat', 0.6), noteEn: '60% 1RM · 15° toe flare, upright torso' },
          { exerciseId: 'ex-cable-pull-through', sets: 3, repMin: 20, repMax: 20, rir: 2, restSec: 90, load: 25, noteEn: 'Hinge hips back, squeeze glutes at lockout' },
          { exerciseId: 'ex-single-leg-press', sets: 3, repMin: 10, repMax: 12, rir: 3, restSec: 90, load: 80, noteEn: 'High foot placement · Start with weaker leg' },
          { exerciseId: 'ex-single-leg-extension', sets: 3, repMin: 15, repMax: 15, rir: 3, restSec: 90, load: 25, noteEn: 'Start with weaker leg · Hard quad squeeze' },
          { exerciseId: 'ex-swiss-ball-leg-curl', sets: 3, repMin: 12, repMax: 12, rir: 3, restSec: 90, load: 0, noteEn: 'Keep hips off ground · Start with weaker leg' },
          { exerciseId: 'ex-calf-raise', sets: 3, repMin: 15, repMax: 15, rir: 3, restSec: 90, load: 60 },
        ],
      },
      {
        key: 'push-2',
        titleEn: 'Day 5 — Push #2 (Close-Grip · Military Press · Incline · Pec Deck)',
        focus: ['chest', 'shoulders', 'triceps', 'core'],
        dayIndex: 4,
        exercises: [
          { exerciseId: 'ex-close-grip-bench', sets: 3, repMin: 6, repMax: 6, rir: 3, restSec: 150, load: pct('bench', 0.7), noteEn: '70% 1RM · Shoulder-width grip, elbows tucked' },
          { exerciseId: 'ex-ohp', sets: 3, repMin: 5, repMax: 5, rir: 2, restSec: 150, load: pct('ohp', 0.8), rule: 'linear_strength', noteEn: 'Military Press @ 80% 1RM · Squeeze glutes' },
          { exerciseId: 'ex-db-incline-press', sets: 3, repMin: 10, repMax: 12, rir: 3, restSec: 90, load: 26 },
          { exerciseId: 'ex-pec-deck', sets: 3, repMin: 15, repMax: 15, rir: 3, restSec: 90, load: 45, noteEn: 'Bring inner elbows together' },
          { exerciseId: 'ex-cable-lateral-raise', sets: 3, repMin: 8, repMax: 8, rir: 2, restSec: 90, load: 12.5 },
          { exerciseId: 'ex-cable-tricep-kickback', sets: 3, repMin: 20, repMax: 20, rir: 2, restSec: 90, load: 10, noteEn: 'Stand upright, elbow pinned behind torso' },
          { exerciseId: 'ex-bicycle-crunch', sets: 3, repMin: 12, repMax: 12, rir: 3, restSec: 90, load: 0, noteEn: 'Controlled spinal flexion' },
        ],
      },
      {
        key: 'pull-2',
        titleEn: 'Day 6 — Pull #2 (Neutral Pulldown · Row Superset · Pullover · Arms)',
        focus: ['lats', 'back', 'rear_delts', 'biceps'],
        dayIndex: 5,
        exercises: [
          { exerciseId: 'ex-neutral-lat-pulldown', sets: 3, repMin: 10, repMax: 12, rir: 2, restSec: 150, load: 57.5 },
          { exerciseId: 'ex-cable-elbows-out-row', sets: 3, repMin: 10, repMax: 10, rir: 2, restSec: 30, load: 45, noteEn: 'A1 Superset · Pull with elbows up and out' },
          { exerciseId: 'ex-cable-row', sets: 3, repMin: 10, repMax: 10, rir: 2, restSec: 150, load: 55, noteEn: 'A2 Superset · Pull with elbows down and in' },
          { exerciseId: 'ex-cable-pullover', sets: 3, repMin: 15, repMax: 15, rir: 3, restSec: 90, load: 22.5, noteEn: 'Kneeling straight-arm cable pull-over' },
          { exerciseId: 'ex-snatch-grip-shrug', sets: 3, repMin: 15, repMax: 15, rir: 2, restSec: 90, load: 80, noteEn: '1.5× shoulder-width grip · Shrug to ears' },
          { exerciseId: 'ex-reverse-fly', sets: 3, repMin: 20, repMax: 20, rir: 2, restSec: 60, load: 20, noteEn: 'Cable reverse flye · Sweep laterally' },
          { exerciseId: 'ex-single-arm-cable-curl', sets: 3, repMin: 12, repMax: 12, rir: 3, restSec: 90, load: 12.5, noteEn: 'Elbow pinned behind torso' },
          { exerciseId: 'ex-hammer-curl', sets: 3, repMin: 8, repMax: 8, rir: 3, restSec: 90, load: 16 },
        ],
      },
    ],
  },
  {
    id: 'tpl-upper-lower-4',
    nameEn: 'AthleOS Upper / Lower 4-Day Aesthetic',
    tagline: 'The #1 balanced 4-day split for muscle, glutes & recovery',
    splitType: 'upper_lower_4',
    phase: 'accumulation',
    level: 'intermediate',
    goals: ['bodybuilding', 'powerbuilding', 'recomposition', 'fat_loss'],
    daysPerWeek: 4,
    sessionMin: 55,
    blockLengthWeeks: 8,
    lineageEn: 'Evidence-based 4-Day Upper / Lower ×2 split — ideal stimulus-to-recovery ratio for busy professionals, glute/physique sculpt & Ramadan adaptation',
    descriptionEn:
      'Hits every muscle group twice per week in just 4 focused ~55-minute sessions. Pairs Upper Strength & Hypertrophy with Quad/Glute Power and Posterior Chain Sculpt — leaving 3 full recovery days each week.',
    progressionEn:
      'Double progression across all movements: hit the top rep target on every set at 1–2 RIR → add the smallest weight increment next session.',
    highlights: ['4 days / week', '~55 min / session', 'Glute & V-taper focus', '3 recovery days / wk'],
    accent: 'amber',
    days: [
      {
        key: 'upper-a',
        titleEn: 'Day 1 — Upper A (Strength & V-Taper)',
        focus: ['chest', 'back', 'shoulders', 'arms'],
        dayIndex: 0,
        exercises: [
          { exerciseId: 'ex-barbell-bench', sets: 4, repMin: 6, repMax: 8, rir: 2, restSec: 150, load: pct('bench', 0.75) },
          { exerciseId: 'ex-narrow-machine-row', sets: 4, repMin: 8, repMax: 10, rir: 1, restSec: 120, load: 55 },
          { exerciseId: 'ex-seated-db-shoulder-press', sets: 3, repMin: 8, repMax: 10, rir: 2, restSec: 120, load: 22 },
          { exerciseId: 'ex-neutral-lat-pulldown', sets: 3, repMin: 10, repMax: 12, rir: 1, restSec: 90, load: 52.5 },
          { exerciseId: 'ex-db-lateral-raise', sets: 3, repMin: 12, repMax: 15, rir: 1, restSec: 60, load: 10 },
          { exerciseId: 'ex-tricep-pushdown', sets: 3, repMin: 10, repMax: 12, rir: 1, restSec: 75, load: 27.5 },
        ],
      },
      {
        key: 'lower-a',
        titleEn: 'Day 2 — Lower A (Quads · Glutes · Core)',
        focus: ['quads', 'glutes', 'hamstrings', 'core'],
        dayIndex: 1,
        exercises: [
          { exerciseId: 'ex-back-squat', sets: 4, repMin: 6, repMax: 8, rir: 2, restSec: 180, load: pct('squat', 0.72) },
          { exerciseId: 'ex-hip-thrust', sets: 4, repMin: 8, repMax: 12, rir: 1, restSec: 120, load: 90 },
          { exerciseId: 'ex-bulgarian-split-squat', sets: 3, repMin: 8, repMax: 10, rir: 2, restSec: 120, load: 16 },
          { exerciseId: 'ex-leg-curl', sets: 3, repMin: 10, repMax: 12, rir: 1, restSec: 90, load: 45 },
          { exerciseId: 'ex-calf-raise', sets: 3, repMin: 12, repMax: 15, rir: 1, restSec: 60, load: 60 },
          { exerciseId: 'ex-hanging-leg-raise', sets: 3, repMin: 8, repMax: 12, rir: 2, restSec: 60, load: 0 },
        ],
      },
      {
        key: 'upper-b',
        titleEn: 'Day 3 — Upper B (Hypertrophy · Delts & Arms)',
        focus: ['chest', 'lats', 'shoulders', 'biceps', 'triceps'],
        dayIndex: 3,
        exercises: [
          { exerciseId: 'ex-db-incline-press', sets: 4, repMin: 8, repMax: 12, rir: 1, restSec: 120, load: 26 },
          { exerciseId: 'ex-single-arm-iliac-pulldown', sets: 3, repMin: 10, repMax: 12, rir: 1, restSec: 90, load: 27.5 },
          { exerciseId: 'ex-cable-fly', sets: 3, repMin: 12, repMax: 15, rir: 1, restSec: 75, load: 15 },
          { exerciseId: 'ex-face-pull', sets: 3, repMin: 15, repMax: 20, rir: 1, restSec: 60, load: 20 },
          { exerciseId: 'ex-bayesian-curl', sets: 3, repMin: 10, repMax: 12, rir: 1, restSec: 75, load: 12.5 },
          { exerciseId: 'ex-cross-body-tricep-cable', sets: 3, repMin: 10, repMax: 12, rir: 1, restSec: 75, load: 12.5 },
        ],
      },
      {
        key: 'lower-b',
        titleEn: 'Day 4 — Lower B (Posterior Chain & Glute Sculpt)',
        focus: ['hamstrings', 'glutes', 'quads', 'calves'],
        dayIndex: 4,
        exercises: [
          { exerciseId: 'ex-rdl-db', sets: 4, repMin: 8, repMax: 10, rir: 1, restSec: 150, load: 32 },
          { exerciseId: 'ex-leg-press', sets: 4, repMin: 10, repMax: 12, rir: 1, restSec: 120, load: 160 },
          { exerciseId: 'ex-walking-lunge', sets: 3, repMin: 10, repMax: 12, rir: 2, restSec: 90, load: 16 },
          { exerciseId: 'ex-hip-abduction', sets: 3, repMin: 12, repMax: 15, rir: 1, restSec: 60, load: 45 },
          { exerciseId: 'ex-leg-extension', sets: 3, repMin: 12, repMax: 15, rir: 1, restSec: 75, load: 55 },
          { exerciseId: 'ex-calf-raise', sets: 3, repMin: 12, repMax: 15, rir: 1, restSec: 60, load: 60 },
        ],
      },
    ],
  },
  {
    id: 'tpl-foundation-3',
    nameEn: 'AthleOS Foundation 3-Day Strength & Recomp',
    tagline: 'Best starter & fat-loss program for 3 days/week',
    splitType: 'full_body_3',
    phase: 'accumulation',
    level: 'beginner',
    goals: ['general_fitness', 'fat_loss', 'recomposition', 'powerlifting'],
    daysPerWeek: 3,
    sessionMin: 45,
    blockLengthWeeks: 8,
    lineageEn: '3-Day Full-Body A/B/C linear + double progression — designed for beginners, busy executives, and body recomposition',
    descriptionEn:
      'Only 3 sessions per week, ~45 minutes each. Masters every fundamental movement pattern (squat, hinge, push, pull, carry/core) so beginners build rapid strength and fat-loss clients keep 100% of their lean muscle.',
    progressionEn:
      'Complete all prescribed sets & reps with crisp form → add +2.5 kg on lower-body compounds or +1–2.5 kg on upper-body lifts next week.',
    highlights: ['3 days / week', '~45 min express', 'Beginner-friendly', 'Fat-loss & recomp ROI'],
    accent: 'emerald',
    days: [
      {
        key: 'fb-a',
        titleEn: 'Full Body A — Squat · Press · Vertical Pull',
        focus: ['quads', 'chest', 'lats', 'shoulders'],
        dayIndex: 0,
        exercises: [
          { exerciseId: 'ex-goblet-squat', sets: 3, repMin: 8, repMax: 12, rir: 2, restSec: 120, load: 24, noteEn: 'Swap to Barbell Back Squat once comfortable' },
          { exerciseId: 'ex-db-incline-press', sets: 3, repMin: 8, repMax: 12, rir: 2, restSec: 120, load: 20 },
          { exerciseId: 'ex-neutral-lat-pulldown', sets: 3, repMin: 10, repMax: 12, rir: 2, restSec: 90, load: 45 },
          { exerciseId: 'ex-db-lateral-raise', sets: 3, repMin: 12, repMax: 15, rir: 2, restSec: 60, load: 8 },
          { exerciseId: 'ex-plank', sets: 3, repMin: 30, repMax: 45, rir: 2, restSec: 60, load: 0, noteEn: '30–45 seconds strict brace' },
        ],
      },
      {
        key: 'fb-b',
        titleEn: 'Full Body B — Hinge · Horizontal Row · Chest',
        focus: ['hamstrings', 'back', 'chest', 'biceps'],
        dayIndex: 2,
        exercises: [
          { exerciseId: 'ex-rdl-db', sets: 3, repMin: 8, repMax: 12, rir: 2, restSec: 120, load: 24 },
          { exerciseId: 'ex-narrow-machine-row', sets: 3, repMin: 10, repMax: 12, rir: 2, restSec: 90, load: 45 },
          { exerciseId: 'ex-machine-chest-press', sets: 3, repMin: 10, repMax: 12, rir: 2, restSec: 90, load: 45 },
          { exerciseId: 'ex-face-pull', sets: 3, repMin: 15, repMax: 20, rir: 2, restSec: 60, load: 15 },
          { exerciseId: 'ex-hammer-curl', sets: 2, repMin: 10, repMax: 12, rir: 2, restSec: 60, load: 10 },
        ],
      },
      {
        key: 'fb-c',
        titleEn: 'Full Body C — Legs · Glutes · Bench & Arms',
        focus: ['quads', 'glutes', 'chest', 'triceps'],
        dayIndex: 4,
        exercises: [
          { exerciseId: 'ex-leg-press', sets: 3, repMin: 10, repMax: 12, rir: 2, restSec: 120, load: 120 },
          { exerciseId: 'ex-barbell-bench', sets: 3, repMin: 6, repMax: 10, rir: 2, restSec: 120, load: pct('bench', 0.68) },
          { exerciseId: 'ex-db-row', sets: 3, repMin: 10, repMax: 12, rir: 2, restSec: 90, load: 20 },
          { exerciseId: 'ex-hip-thrust', sets: 3, repMin: 10, repMax: 12, rir: 2, restSec: 90, load: 60 },
          { exerciseId: 'ex-tricep-pushdown', sets: 2, repMin: 12, repMax: 15, rir: 2, restSec: 60, load: 22.5 },
        ],
      },
    ],
  },
];

export const DEFAULT_TEMPLATE_BY_GOAL: Record<PrimaryGoal, string> = {
  bodybuilding: 'tpl-pro-lpp-6',
  powerlifting: 'tpl-powerbuilding-5x',
  powerbuilding: 'tpl-powerbuilding-5x',
  fat_loss: 'tpl-foundation-3',
  recomposition: 'tpl-upper-lower-4',
  general_fitness: 'tpl-hybrid-bb-run',
};
