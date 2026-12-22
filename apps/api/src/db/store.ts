import { createRequire } from 'node:module';
import type { DatabaseSync as DatabaseSyncType } from 'node:sqlite';
const { DatabaseSync } = createRequire(import.meta.url)('node:sqlite') as { DatabaseSync: typeof DatabaseSyncType };
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import {
  SEED_EXERCISES,
  SEED_FOODS,
  calculateNutritionTargets,
  computeReadiness,
  generateSevenDayMealPlan,
  generateTrainingProgram,
  type AthleteProfile,
  type CoachActionProposal,
  type CoachMemory,
  type CoachMessage,
  type Exercise,
  type FoodRecord,
  type GymProfile,
  type MealLog,
  type MealPlan,
  type NutritionTargets,
  type RecoveryDailyMetric,
  type TrainingProgram,
  type User,
  type WeeklyCheckIn,
  type WorkoutSession,
} from '@athleos/shared';

export interface StoredUser extends User {
  passwordHash: string;
}

export interface AuditLogEntry {
  id: string;
  actorId: string;
  actorRole: string;
  action: string;
  targetType: string;
  targetId: string;
  metadata: Record<string, unknown>;
  createdAt: string;
}

export interface SafetyEscalationEntry {
  id: string;
  userId: string;
  category: string;
  severity: string;
  promptSnippet: string;
  createdAt: string;
}

export interface AdminConfig {
  subscriptionTiers: Array<{
    id: string;
    name: string;
    priceAed: number;
    priceSar: number;
    priceUsd: number;
    annualAed: number;
    features: string[];
  }>;
  promoCodes: Array<{
    code: string;
    type: 'promo' | 'creator';
    discountPct: number;
    creatorHandle?: string;
    active: boolean;
    redemptions: number;
  }>;
  featureFlags: Record<string, boolean>;
  partnerLinks: Array<{
    id: string;
    name: string;
    category: 'grocery' | 'meal_prep';
    region: string;
    urlTemplate: string;
    commissionPct: number;
    active: boolean;
  }>;
  aiTelemetry: {
    totalRequests: number;
    avgLatencyMs: number;
    toolCallFailures: number;
    estimatedCostUsd: number;
  };
}

export interface WeightMeasurement {
  id: string;
  userId: string;
  recordedDate: string;
  weightKg: number;
  waistCm?: number;
  bodyFatPct?: number;
  bodyFatMethod?: 'inbody' | 'dexa' | 'caliper';
}

export function hashPassword(password: string): string {
  const salt = 'athleos-salt-v1';
  return crypto.scryptSync(password, salt, 32).toString('hex');
}

export class AthleosStore {
  private db: DatabaseSyncType;

  constructor(dbPath?: string) {
    const target = dbPath ?? process.env.SQLITE_PATH ?? path.resolve(process.cwd(), 'data/athleos.sqlite');
    if (target !== ':memory:') {
      fs.mkdirSync(path.dirname(target), { recursive: true });
    }
    this.db = new DatabaseSync(target);
    this.initSchema();
    this.seedIfEmpty();
  }

  private initSchema() {
    this.db.exec(`
      CREATE TABLE IF NOT EXISTS kv_collections (
        collection TEXT NOT NULL,
        id TEXT NOT NULL,
        user_id TEXT,
        payload TEXT NOT NULL,
        updated_at TEXT NOT NULL,
        PRIMARY KEY (collection, id)
      );
      CREATE INDEX IF NOT EXISTS idx_kv_col_user ON kv_collections(collection, user_id);
    `);
  }

  upsert<T extends { id: string }>(collection: string, item: T, userId?: string): T {
    const stmt = this.db.prepare(`
      INSERT INTO kv_collections (collection, id, user_id, payload, updated_at)
      VALUES (?, ?, ?, ?, ?)
      ON CONFLICT(collection, id) DO UPDATE SET
        user_id = excluded.user_id,
        payload = excluded.payload,
        updated_at = excluded.updated_at
    `);
    stmt.run(collection, item.id, userId ?? null, JSON.stringify(item), new Date().toISOString());
    return item;
  }

  getById<T>(collection: string, id: string): T | null {
    const row = this.db
      .prepare('SELECT payload FROM kv_collections WHERE collection = ? AND id = ?')
      .get(collection, id) as { payload: string } | undefined;
    return row ? (JSON.parse(row.payload) as T) : null;
  }

  list<T>(collection: string, userId?: string): T[] {
    const rows = userId
      ? (this.db
          .prepare('SELECT payload FROM kv_collections WHERE collection = ? AND user_id = ? ORDER BY updated_at DESC')
          .all(collection, userId) as Array<{ payload: string }>)
      : (this.db
          .prepare('SELECT payload FROM kv_collections WHERE collection = ? ORDER BY updated_at DESC')
          .all(collection) as Array<{ payload: string }>);
    return rows.map((r) => JSON.parse(r.payload) as T);
  }

  delete(collection: string, id: string): boolean {
    const res = this.db.prepare('DELETE FROM kv_collections WHERE collection = ? AND id = ?').run(collection, id);
    return Number(res.changes) > 0;
  }

  deleteAllForUser(userId: string) {
    this.db.prepare('DELETE FROM kv_collections WHERE user_id = ?').run(userId);
    this.db.prepare('DELETE FROM kv_collections WHERE collection = ? AND id = ?').run('users', userId);
  }

  // Convenience typed helpers
  findUserByEmail(email: string): StoredUser | null {
    const users = this.list<StoredUser>('users');
    return users.find((u) => u.email.toLowerCase() === email.toLowerCase()) ?? null;
  }

  getProfile(userId: string): AthleteProfile | null {
    return this.getById<AthleteProfile & { id: string }>('profiles', userId);
  }

  saveProfile(profile: AthleteProfile): AthleteProfile {
    this.upsert('profiles', { ...profile, id: profile.userId }, profile.userId);
    return profile;
  }

  getTargets(userId: string): NutritionTargets | null {
    return this.getById<NutritionTargets & { id: string }>('nutrition_targets', userId);
  }

  saveTargets(targets: NutritionTargets): NutritionTargets {
    this.upsert('nutrition_targets', { ...targets, id: targets.userId }, targets.userId);
    return targets;
  }

  getActiveProgram(userId: string): TrainingProgram | null {
    const list = this.list<TrainingProgram>('programs', userId);
    return list[0] ?? null;
  }

  saveProgram(program: TrainingProgram): TrainingProgram {
    return this.upsert('programs', program, program.userId);
  }

  getActiveMealPlan(userId: string): MealPlan | null {
    const list = this.list<MealPlan>('meal_plans', userId);
    return list[0] ?? null;
  }

  saveMealPlan(plan: MealPlan): MealPlan {
    return this.upsert('meal_plans', plan, plan.userId);
  }

  getAdminConfig(): AdminConfig {
    return this.getById<AdminConfig & { id: string }>('admin_config', 'singleton')!;
  }

  saveAdminConfig(cfg: AdminConfig): AdminConfig {
    this.upsert('admin_config', { ...cfg, id: 'singleton' });
    return cfg;
  }

  appendAudit(entry: Omit<AuditLogEntry, 'id' | 'createdAt'>): AuditLogEntry {
    const full: AuditLogEntry = {
      ...entry,
      id: `aud-${crypto.randomUUID()}`,
      createdAt: new Date().toISOString(),
    };
    return this.upsert('audit_logs', full);
  }

  private seedIfEmpty() {
    const existingExerciseIds = new Set(this.list<{ id: string }>('exercises').map((e) => e.id));
    for (const ex of SEED_EXERCISES) if (!existingExerciseIds.has(ex.id)) this.upsert('exercises', ex);
    const existingFoodIds = new Set(this.list<{ id: string }>('foods').map((f) => f.id));
    for (const food of SEED_FOODS) if (!existingFoodIds.has(food.id)) this.upsert('foods', food);
    if (this.list<StoredUser>('users').length > 0) return;

    // Seed exercises & foods
    for (const ex of SEED_EXERCISES) this.upsert('exercises', ex);
    for (const food of SEED_FOODS) this.upsert('foods', food);

    // Seed Admin Config
    this.saveAdminConfig({
      subscriptionTiers: [
        {
          id: 'free',
          name: 'Free Athlete',
          priceAed: 0,
          priceSar: 0,
          priceUsd: 0,
          annualAed: 0,
          features: ['Unlimited offline gym logging', 'Free barcode scanner', 'Basic progress charts'],
        },
        {
          id: 'pro',
          name: 'AthleOS Pro 24/7 AI Coach',
          priceAed: 49,
          priceSar: 49,
          priceUsd: 13.99,
          annualAed: 349,
          features: [
            '24/7 AI Personal Trainer & Voice Cues',
            'Action-taking workout & meal swaps',
            'Adaptive 7-day GCC/Halal meal plans + Cook/Order',
            'Apple HealthKit & Health Connect readiness scaling',
            'Ramadan Mode & Weekly AI Check-Ins',
          ],
        },
      ],
      promoCodes: [
        { code: 'DUBAI30', type: 'promo', discountPct: 30, active: true, redemptions: 142 },
        { code: 'RAMADAN2026', type: 'promo', discountPct: 25, active: true, redemptions: 89 },
        { code: 'OMARFIT', type: 'creator', discountPct: 20, creatorHandle: '@omar.lifts.ae', active: true, redemptions: 64 },
      ],
      featureFlags: {
        ramadan_mode: true,
        voice_workout_cues: true,
        natural_language_food_log: true,
        cook_vs_order_bridge: true,
        healthkit_sync: true,
        phase2_whoop_direct_oauth: false,
        phase3_camera_vbt: false,
        phase4_direct_checkout: false,
      },
      partnerLinks: [
        {
          id: 'partner-noon',
          name: 'Noon Minutes (UAE/KSA)',
          category: 'grocery',
          region: 'UAE & KSA',
          urlTemplate: 'https://www.noon.com/uae-en/search/?q={query}',
          commissionPct: 4.5,
          active: true,
        },
        {
          id: 'partner-carrefour',
          name: 'Carrefour UAE',
          category: 'grocery',
          region: 'UAE',
          urlTemplate: 'https://www.carrefouruae.com/mafuae/en/v4/search?keyword={query}',
          commissionPct: 3.5,
          active: true,
        },
        {
          id: 'partner-instashop',
          name: 'Instashop',
          category: 'grocery',
          region: 'GCC',
          urlTemplate: 'https://instashop.com/en-ae/search?q={query}',
          commissionPct: 5.0,
          active: true,
        },
        {
          id: 'partner-prep-dubai',
          name: 'MacroKitchen Dubai (Boutique Meal Prep)',
          category: 'meal_prep',
          region: 'Dubai & Abu Dhabi',
          urlTemplate: 'https://macrokitchen.ae/?ref=athleos',
          commissionPct: 12.0,
          active: true,
        },
      ],
      aiTelemetry: {
        totalRequests: 1284,
        avgLatencyMs: 640,
        toolCallFailures: 3,
        estimatedCostUsd: 18.42,
      },
    });

    // Seed Demo Athlete 1 (Hamza — Dubai, UAE, Pro Powerbuilding)
    const hamzaId = 'usr-hamza-uae';
    const hamzaUser: StoredUser = {
      id: hamzaId,
      email: 'hamza@athleos.ae',
      phone: '+971501234567',
      passwordHash: hashPassword('AthleOS123!'),
      role: 'athlete',
      locale: 'en',
      unitSystem: 'metric',
      timezone: 'Asia/Dubai',
      currency: 'AED',
      subscriptionTier: 'pro',
      ramadanModeEnabled: false,
      aiPrivacyOptOutTraining: true,
      createdAt: new Date(Date.now() - 21 * 86400_000).toISOString(),
    };
    this.upsert('users', hamzaUser, hamzaId);

    const hamzaProfile: AthleteProfile = {
      userId: hamzaId,
      displayName: 'Hamza',
      sex: 'male',
      age: 26,
      heightCm: 180,
      currentWeightKg: 82.4,
      targetWeightKg: 86.0,
      timeframeWeeks: 16,
      activityLevel: 'moderate',
      experienceLevel: 'intermediate',
      primaryGoal: 'powerbuilding',
      trainingDaysPerWeek: 4,
      sessionDurationMin: 60,
      preferredTrainingTime: 'evening',
      priorityMuscles: ['chest', 'back', 'shoulders'],
      knownLiftsKg: { squat: 125, bench: 95, deadlift: 155, overheadPress: 60 },
      injuries: [],
      excludedMovements: [],
      dietType: 'halal',
      allergies: ['peanuts'],
      dislikedFoods: ['tuna'],
      cookingSkill: 'intermediate',
      maxPrepMinutes: 25,
      mealsPerDay: 4,
      dailyFoodBudgetAed: 95,
      coachPersonality: 'high_energy',
      voiceEnabled: true,
      voiceSpeed: 1.0,
      externalScan: { method: 'inbody', bodyFatPct: 14.8, date: '2026-12-01' },
    };
    this.saveProfile(hamzaProfile);

    const commercialGym: GymProfile = {
      id: 'gym-dubai-commercial',
      userId: hamzaId,
      name: 'Dubai Commercial Gym',
      nameAr: 'نادي تجاري - دبي',
      type: 'commercial',
      isDefault: true,
      availableEquipment: ['barbell', 'dumbbells', 'machines', 'cables', 'bodyweight'],
    };
    const hotelGym: GymProfile = {
      id: 'gym-travel-hotel',
      userId: hamzaId,
      name: 'Travel Hotel Gym',
      nameAr: 'نادي فندق (سفر)',
      type: 'hotel',
      isDefault: false,
      availableEquipment: ['dumbbells', 'bodyweight'],
    };
    this.upsert('gym_profiles', commercialGym, hamzaId);
    this.upsert('gym_profiles', hotelGym, hamzaId);

    const targets = calculateNutritionTargets(hamzaProfile);
    this.saveTargets(targets);
    this.saveProgram(generateTrainingProgram(hamzaProfile, commercialGym));
    this.saveMealPlan(generateSevenDayMealPlan(hamzaProfile, targets));

    // Seed Readiness
    const today = new Date().toISOString().slice(0, 10);
    const readiness = computeReadiness({
      userId: hamzaId,
      metricDate: today,
      source: 'apple_health',
      sleepMinutes: 455,
      restingHr: 55,
      hrvMs: 68,
      steps: 8940,
      subjectiveEnergy: 4,
      subjectiveSoreness: 2,
    });
    this.upsert('recovery_metrics', readiness, hamzaId);

    // Seed Weight History (14 days)
    const weights = [81.6, 81.7, 81.8, 81.9, 82.0, 82.1, 82.1, 82.2, 82.2, 82.3, 82.3, 82.4, 82.3, 82.4];
    weights.forEach((w, idx) => {
      const date = new Date(Date.now() - (weights.length - 1 - idx) * 86400_000).toISOString().slice(0, 10);
      this.upsert<WeightMeasurement>(
        'measurements',
        { id: `meas-${hamzaId}-${date}`, userId: hamzaId, recordedDate: date, weightKg: w, waistCm: 81.5 },
        hamzaId,
      );
    });

    // Seed Past Workout History with PRs
    const histSession: WorkoutSession = {
      id: 'sess-seed-1',
      userId: hamzaId,
      programDayId: 'day-pb-1',
      gymProfileId: commercialGym.id,
      title: 'Upper Power + Chest/Back Hypertrophy',
      startedAt: new Date(Date.now() - 3 * 86400_000).toISOString(),
      completedAt: new Date(Date.now() - 3 * 86400_000 + 3400_000).toISOString(),
      durationSec: 3400,
      totalVolumeKg: 6420,
      sessionRpe: 8,
      notes: 'Felt strong on bench press, ready for +2.5 kg next session.',
      sets: [
        {
          id: 'set-seed-1',
          sessionId: 'sess-seed-1',
          exerciseId: 'ex-barbell-bench',
          setOrder: 1,
          setType: 'working',
          weightKg: 80,
          reps: 6,
          rir: 2,
          rpe: 8,
          estimated1RmKg: 96,
          isPr: true,
          prType: 'estimated_1rm',
          completedAt: new Date(Date.now() - 3 * 86400_000 + 600_000).toISOString(),
        },
        {
          id: 'set-seed-2',
          sessionId: 'sess-seed-1',
          exerciseId: 'ex-barbell-bench',
          setOrder: 2,
          setType: 'working',
          weightKg: 80,
          reps: 6,
          rir: 2,
          rpe: 8,
          estimated1RmKg: 96,
          isPr: false,
          prType: null,
          completedAt: new Date(Date.now() - 3 * 86400_000 + 900_000).toISOString(),
        },
        {
          id: 'set-seed-3',
          sessionId: 'sess-seed-1',
          exerciseId: 'ex-lat-pulldown',
          setOrder: 1,
          setType: 'working',
          weightKg: 60,
          reps: 10,
          rir: 2,
          rpe: 8,
          estimated1RmKg: 80,
          isPr: true,
          prType: 'confirmed_weight',
          completedAt: new Date(Date.now() - 3 * 86400_000 + 1500_000).toISOString(),
        },
      ],
      syncStatus: 'synced',
      clientUpdatedAt: new Date(Date.now() - 3 * 86400_000).toISOString(),
    };
    this.upsert('workouts', histSession, hamzaId);

    // Seed Today's Meal Log
    this.upsert<MealLog>(
      'meal_logs',
      {
        id: 'log-seed-1',
        userId: hamzaId,
        loggedDate: today,
        mealSlot: 'breakfast',
        foodId: 'food-eggs-whole',
        customName: 'Spiced Arabic Egg Omelette & Rolled Oats',
        grams: 320,
        kcal: 560,
        proteinG: 34,
        carbsG: 58,
        fatG: 20,
        fiberG: 9,
        source: 'plan',
        loggedAt: new Date().toISOString(),
      },
      hamzaId,
    );

    // Seed Coach Memories
    const seedMemories: CoachMemory[] = [
      {
        id: 'mem-1',
        userId: hamzaId,
        category: 'nutrition',
        factText: 'Strict peanut allergy — never recommend peanut butter or peanut sauces.',
        source: 'onboarding',
        isActive: true,
        createdAt: new Date().toISOString(),
      },
      {
        id: 'mem-2',
        userId: hamzaId,
        category: 'nutrition',
        factText: 'Prefers Halal GCC dishes like lean Chicken Machboos and Shish Tawook.',
        source: 'onboarding',
        isActive: true,
        createdAt: new Date().toISOString(),
      },
      {
        id: 'mem-3',
        userId: hamzaId,
        category: 'training',
        factText: 'Trains evenings in Dubai after 7 PM; prefers 60-minute high-focus sessions.',
        source: 'chat',
        isActive: true,
        createdAt: new Date().toISOString(),
      },
    ];
    for (const m of seedMemories) this.upsert('coach_memories', m, hamzaId);

    // Seed Welcome Coach Message
    this.upsert<CoachMessage>(
      'coach_messages',
      {
        id: 'msg-seed-welcome',
        userId: hamzaId,
        role: 'assistant',
        content:
          'Good evening Hamza! Your Apple Health readiness is 84/100 (Green — 7h 35m sleep, HRV 68ms). Upper Power is loaded and your bench press is primed for +2.5 kg progression. Tap any quick action below or tell me if your schedule changed.',
        personality: 'high_energy',
        modelUsed: 'athleos-grounded-v1',
        createdAt: new Date().toISOString(),
      },
      hamzaId,
    );

    // Seed Athlete 2 (Sara — Riyadh, KSA, Arabic RTL, Fat Loss)
    const saraId = 'usr-sara-ksa';
    this.upsert<StoredUser>(
      'users',
      {
        id: saraId,
        email: 'sara@athleos.sa',
        phone: '+966501234567',
        passwordHash: hashPassword('AthleOS123!'),
        role: 'athlete',
        locale: 'ar',
        unitSystem: 'metric',
        timezone: 'Asia/Riyadh',
        currency: 'SAR',
        subscriptionTier: 'free',
        ramadanModeEnabled: true,
        aiPrivacyOptOutTraining: true,
        createdAt: new Date().toISOString(),
      },
      saraId,
    );

    // Seed Admin User
    const adminId = 'usr-admin-1';
    this.upsert<StoredUser>(
      'users',
      {
        id: adminId,
        email: 'admin@athleos.ae',
        passwordHash: hashPassword('AdminAthleOS123!'),
        role: 'admin',
        locale: 'en',
        unitSystem: 'metric',
        timezone: 'Asia/Dubai',
        currency: 'AED',
        subscriptionTier: 'pro',
        ramadanModeEnabled: false,
        aiPrivacyOptOutTraining: true,
        createdAt: new Date().toISOString(),
      },
      adminId,
    );

    // Seed Sample Safety Escalation & Audit Log for Admin Console
    this.upsert<SafetyEscalationEntry>('safety_escalations', {
      id: 'esc-seed-1',
      userId: hamzaId,
      category: 'acute_pain',
      severity: 'caution',
      promptSnippet: 'Felt sharp pain in lower back on last deadlift warm-up',
      createdAt: new Date(Date.now() - 86400_000).toISOString(),
    });
    this.appendAudit({
      actorId: adminId,
      actorRole: 'admin',
      action: 'SEED_DATABASE',
      targetType: 'system',
      targetId: 'v1',
      metadata: { exercises: SEED_EXERCISES.length, foods: SEED_FOODS.length },
    });
  }
}
