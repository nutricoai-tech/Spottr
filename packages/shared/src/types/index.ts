export type Locale = 'en' | 'ar';
export type UnitSystem = 'metric' | 'imperial';
export type Currency = 'AED' | 'SAR' | 'KWD' | 'QAR' | 'USD';
export type UserRole = 'athlete' | 'admin';
export type SubscriptionTier = 'free' | 'pro';
export type Sex = 'male' | 'female';
export type ExperienceLevel = 'beginner' | 'novice' | 'intermediate' | 'advanced';
export type PrimaryGoal =
  | 'bodybuilding'
  | 'powerlifting'
  | 'powerbuilding'
  | 'fat_loss'
  | 'recomposition'
  | 'general_fitness';
export type ActivityLevel = 'sedentary' | 'light' | 'moderate' | 'active' | 'very_active';
export type CoachPersonality =
  | 'drill_sergeant'
  | 'high_energy'
  | 'supportive'
  | 'strict'
  | 'technical'
  | 'calm';
export type DietType = 'halal' | 'vegetarian' | 'vegan' | 'lactose_free' | 'gluten_free' | 'balanced';
export type MealSlot = 'breakfast' | 'lunch' | 'dinner' | 'snack' | 'suhoor' | 'iftar' | 'post_taraweeh';
export type ReadinessBand = 'green' | 'amber' | 'red';

export interface User {
  id: string;
  email: string;
  phone?: string;
  role: UserRole;
  locale: Locale;
  unitSystem: UnitSystem;
  timezone: string;
  currency: Currency;
  subscriptionTier: SubscriptionTier;
  ramadanModeEnabled: boolean;
  aiPrivacyOptOutTraining: boolean;
  createdAt: string;
}

export interface BodyCompositionScan {
  method: 'inbody' | 'dexa' | 'caliper';
  bodyFatPct: number;
  date: string;
}

export interface AthleteProfile {
  userId: string;
  displayName: string;
  sex: Sex;
  age: number;
  heightCm: number;
  currentWeightKg: number;
  targetWeightKg?: number;
  timeframeWeeks?: number;
  activityLevel: ActivityLevel;
  experienceLevel: ExperienceLevel;
  primaryGoal: PrimaryGoal;
  trainingDaysPerWeek: number;
  sessionDurationMin: number;
  preferredTrainingTime: 'morning' | 'afternoon' | 'evening';
  priorityMuscles: string[];
  knownLiftsKg?: {
    squat?: number;
    bench?: number;
    deadlift?: number;
    overheadPress?: number;
  };
  injuries: string[];
  excludedMovements: string[];
  dietType: DietType;
  allergies: string[];
  dislikedFoods: string[];
  cookingSkill: 'basic' | 'intermediate' | 'advanced';
  maxPrepMinutes: number;
  mealsPerDay: number;
  dailyFoodBudgetAed: number;
  coachName?: string;
  coachAvatar?: string;
  coachPersonality: CoachPersonality;
  voiceEnabled: boolean;
  voiceSpeed: number;
  externalScan?: BodyCompositionScan;
}

export interface GymProfile {
  id: string;
  userId: string;
  name: string;
  nameAr: string;
  type: 'commercial' | 'home' | 'hotel';
  isDefault: boolean;
  availableEquipment: string[];
}

export interface Exercise {
  id: string;
  slug: string;
  nameEn: string;
  nameAr: string;
  alternativeNames: string[];
  primaryMuscle: string;
  secondaryMuscles: string[];
  movementPattern: string;
  equipment: string;
  difficulty: 'beginner' | 'intermediate' | 'advanced';
  isUnilateral: boolean;
  mediaUrl: string;
  cuesEn: string[];
  cuesAr: string[];
  commonMistakesEn: string[];
  commonMistakesAr: string[];
  contraindications: string[];
  substitutes: string[];
  incrementKg: number;
  isCustom?: boolean;
}

export interface PrescribedExercise {
  exerciseId: string;
  order: number;
  warmupSets: number;
  workingSets: number;
  repMin: number;
  repMax: number;
  targetRir: number;
  restSec: number;
  suggestedWeightKg: number;
  progressionRule: 'double_progression' | 'linear_strength' | 'rir_autoregulated';
  notesEn?: string;
  notesAr?: string;
}

export interface ProgramDay {
  id: string;
  dayIndex: number; // 0 = Sun .. 6 = Sat
  titleEn: string;
  titleAr: string;
  muscleFocus: string[];
  targetDurationMin: number;
  exercises: PrescribedExercise[];
}

export interface TrainingProgram {
  id: string;
  userId: string;
  gymProfileId: string;
  nameEn: string;
  nameAr: string;
  goal: PrimaryGoal;
  splitType: string;
  currentWeek: number;
  blockLengthWeeks: number;
  phase: 'accumulation' | 'strength' | 'peaking' | 'deload';
  rationaleEn: string;
  rationaleAr: string;
  days: ProgramDay[];
  createdAt: string;
}

export interface WorkoutSet {
  id: string;
  sessionId: string;
  exerciseId: string;
  setOrder: number;
  setType: 'warmup' | 'working' | 'drop' | 'amrap';
  weightKg: number;
  reps: number;
  rir: number | null;
  rpe: number | null;
  estimated1RmKg: number | null;
  isPr: boolean;
  prType?: 'confirmed_weight' | 'estimated_1rm' | 'rep_pr' | null;
  completedAt: string;
}

export interface WorkoutSession {
  id: string; // Client-generated UUID for offline idempotency
  userId: string;
  programDayId?: string;
  gymProfileId?: string;
  title: string;
  startedAt: string;
  completedAt?: string;
  durationSec: number;
  totalVolumeKg: number;
  sessionRpe?: number;
  notes?: string;
  readinessAdjustment?: {
    volumeScale: number;
    reasonEn: string;
    reasonAr: string;
  } | null;
  sets: WorkoutSet[];
  syncStatus?: 'synced' | 'pending' | 'offline';
  clientUpdatedAt: string;
}

export interface FoodRecord {
  id: string;
  barcode?: string | null;
  nameEn: string;
  nameAr: string;
  synonyms: string[];
  brand?: string | null;
  regionTags: string[];
  isHalal: boolean;
  allergens: string[];
  preparationState: 'raw' | 'cooked' | 'grilled' | 'baked' | 'fried' | 'ready';
  servingSizeG: number;
  servingLabelEn: string;
  servingLabelAr: string;
  kcalPer100g: number;
  proteinPer100g: number;
  carbsPer100g: number;
  fatPer100g: number;
  fiberPer100g: number | null; // NULL = missing, distinct from 0
  sodiumMgPer100g: number | null;
  verifiedSource: 'usda' | 'gcc_curated' | 'brand_verified';
}

export interface NutritionTargets {
  userId: string;
  bmrKcal: number;
  tdeeKcal: number;
  caloriesKcal: number;
  proteinG: number;
  carbsG: number;
  fatG: number;
  fiberG: number;
  waterMl: number;
  proteinPerKg: number;
  calculationReasonEn: string;
  calculationReasonAr: string;
  effectiveFrom: string;
}

export interface PlannedMeal {
  id: string;
  slot: MealSlot;
  nameEn: string;
  nameAr: string;
  mode: 'cook' | 'order';
  kcal: number;
  proteinG: number;
  carbsG: number;
  fatG: number;
  fiberG: number;
  prepMinutes: number;
  allergens: string[];
  isHalal: boolean;
  ingredients: Array<{
    foodId?: string;
    nameEn: string;
    nameAr: string;
    grams: number;
    aisle: string;
  }>;
  instructionsEn: string[];
  instructionsAr: string[];
  orderOption?: {
    restaurantSuggestionEn: string;
    restaurantSuggestionAr: string;
    estimatedPriceAed: number;
    partnerLinks: Array<{ partner: string; url: string }>;
  };
}

export interface MealPlanDay {
  dayIndex: number;
  dayNameEn: string;
  dayNameAr: string;
  meals: PlannedMeal[];
  totalKcal: number;
  totalProteinG: number;
}

export interface MealPlan {
  id: string;
  userId: string;
  weekStartDate: string;
  isRamadanPlan: boolean;
  days: MealPlanDay[];
  groceryList: GroceryItem[];
  createdAt: string;
}

export interface GroceryItem {
  id: string;
  nameEn: string;
  nameAr: string;
  totalGrams: number;
  aisle: 'Protein' | 'Produce' | 'Grains & Dairy' | 'Pantry & Spices';
  checked: boolean;
  partnerLinks: Array<{ partner: 'Noon Minutes' | 'Carrefour UAE' | 'Instashop'; url: string }>;
}

export type FoodUnit = 'g' | 'kg' | 'lb' | 'oz' | 'tbsp' | 'tsp' | 'cup' | 'ml' | 'serving';

export interface MealLog {
  id: string;
  userId: string;
  loggedDate: string;
  mealSlot: MealSlot;
  foodId?: string | null;
  customName: string;
  grams: number;
  quantity?: number;
  unit?: FoodUnit;
  // Historical immutable snapshot
  kcal: number;
  proteinG: number;
  carbsG: number;
  fatG: number;
  fiberG: number | null;
  source: 'plan' | 'search' | 'barcode' | 'ai_text' | 'restaurant';
  loggedAt: string;
}

export interface RecoveryDailyMetric {
  id: string;
  userId: string;
  metricDate: string;
  source: 'apple_health' | 'health_connect' | 'manual';
  sleepMinutes: number;
  sleepQualityPct?: number;
  restingHr: number;
  hrvMs: number;
  steps: number;
  subjectiveEnergy: number; // 1..5
  subjectiveSoreness: number; // 1..5
  readinessScore: number; // 0..100
  readinessBand: ReadinessBand;
  recommendedVolumeScale: number;
  actionPromptEn: string;
  actionPromptAr: string;
}

export interface CoachMemory {
  id: string;
  userId: string;
  category: 'training' | 'nutrition' | 'injury' | 'schedule' | 'preference';
  factText: string;
  source: 'onboarding' | 'chat' | 'inferred';
  isActive: boolean;
  createdAt: string;
}

export type CoachActionType =
  | 'shorten_workout'
  | 'swap_exercise'
  | 'switch_gym_profile'
  | 'replace_meal'
  | 'restaurant_rescue'
  | 'reschedule_week'
  | 'adjust_targets'
  | 'save_memory';

export interface CoachActionProposal {
  id: string;
  userId: string;
  actionType: CoachActionType;
  titleEn: string;
  titleAr: string;
  currentStateSummary: string;
  proposedStateSummary: string;
  explanationEn: string;
  explanationAr: string;
  expectedEffectEn: string;
  expectedEffectAr: string;
  payload: Record<string, unknown>;
  status: 'pending' | 'approved' | 'rejected' | 'expired';
  createdAt: string;
  resolvedAt?: string;
}

export interface CoachMessage {
  id: string;
  userId: string;
  role: 'user' | 'assistant';
  content: string;
  personality?: CoachPersonality;
  safetyTriggered?: boolean;
  proposal?: CoachActionProposal | null;
  modelUsed?: string;
  createdAt: string;
}

export interface SafetyAssessment {
  triggered: boolean;
  severity: 'none' | 'caution' | 'urgent';
  category:
    | 'none'
    | 'acute_pain'
    | 'cardiac_or_dizziness'
    | 'extreme_fatigue'
    | 'unsafe_weight_loss'
    | 'disordered_eating';
  overrideMessageEn: string;
  overrideMessageAr: string;
}

export interface WeeklyCheckIn {
  id: string;
  userId: string;
  weekEndDate: string;
  rollingAvgWeightKg: number;
  previousAvgWeightKg: number;
  workoutsCompleted: number;
  workoutsPlanned: number;
  nutritionAdherencePct: number;
  energyRating: number;
  sleepRating: number;
  sorenessRating: number;
  mealManageabilityRating: number;
  aiSummaryEn: string;
  aiSummaryAr: string;
  proposedCalorieDeltaKcal: number;
  proposedVolumeDeltaPct: number;
  deloadRecommended: boolean;
  status: 'pending' | 'approved' | 'rejected';
  createdAt: string;
  resolvedAt?: string;
}
