import Fastify from 'fastify';
import cors from '@fastify/cors';
import crypto from 'node:crypto';
import { z } from 'zod';
import {
  calculateEstimated1Rm,
  calculateNutritionTargets,
  computeReadiness,
  convertFoodQuantityToGrams,
  createImmutableMealLogSnapshot,
  detectPersonalRecord,
  evaluateDeloadTrigger,
  evaluateDoubleProgression,
  evaluateWeeklyCalorieAdaptation,
  findBiomechanicalSubstitute,
  generateSevenDayMealPlan,
  PROGRAM_LIBRARY,
  VERIFIED_RESTAURANT_CHAINS,
  VERIFIED_RESTAURANT_ITEMS,
  generateProgramFromTemplate,
  generateTrainingProgram,
  normalizeOpenFoodFactsProduct,
  parseNaturalFoodInput,
  searchFoodsBilingual,
  shortenWorkout,
  swapMealMacroMatched,
  type AthleteProfile,
  type CoachActionProposal,
  type CoachMemory,
  type CoachMessage,
  type Exercise,
  type FoodRecord,
  type FoodUnit,
  type GymProfile,
  type MealLog,
  type RecoveryDailyMetric,
  type WeeklyCheckIn,
  type WorkoutSession,
} from '@athleos/shared';
import { AthleosStore, hashPassword, type StoredUser, type WeightMeasurement } from './db/store.js';
import { requireAdmin, requireAuth, signToken } from './middleware/auth.js';
import { handleCoachPrompt } from './services/coachService.js';
import { getActiveLlmConfig } from './services/llmClient.js';
import { scanRestaurantPlate } from './services/plateScannerService.js';

export function buildServer(options: { dbPath?: string } = {}) {
  const app = Fastify({ logger: false, bodyLimit: 10 * 1024 * 1024 });
  const store = new AthleosStore(options.dbPath);

  app.register(cors, { origin: true, credentials: true });

  app.get('/health', async () => {
    const llm = getActiveLlmConfig();
    return {
      status: 'ok',
      service: 'athleos-api',
      region: process.env.AWS_REGION || 'me-central-1',
      coachingModel: '100%-ai-zero-human-pts',
      llm: llm
        ? { mode: 'live', provider: llm.provider, model: llm.model }
        : { mode: 'local-fallback', provider: 'none', model: 'athleos-grounded-v1' },
      timestamp: new Date().toISOString(),
    };
  });

  // =========================
  // 1. AUTH & PREFERENCES
  // =========================
  const registerSchema = z.object({
    email: z.string().email(),
    password: z.string().min(6),
    displayName: z.string().min(1).optional(),
    locale: z.enum(['en', 'ar']).default('en'),
    currency: z.enum(['AED', 'SAR', 'KWD', 'QAR', 'USD']).default('AED'),
  });

  app.post('/v1/auth/register', async (req, reply) => {
    const parsed = registerSchema.safeParse(req.body);
    if (!parsed.success) return reply.status(400).send({ error: 'Invalid input', details: parsed.error.flatten() });
    if (store.findUserByEmail(parsed.data.email)) {
      return reply.status(409).send({ error: 'Email already registered' });
    }
    const id = `usr-${crypto.randomUUID()}`;
    const user: StoredUser = {
      id,
      email: parsed.data.email,
      passwordHash: hashPassword(parsed.data.password),
      role: 'athlete',
      locale: parsed.data.locale,
      unitSystem: 'metric',
      timezone: 'Asia/Dubai',
      currency: parsed.data.currency,
      subscriptionTier: 'free',
      ramadanModeEnabled: false,
      aiPrivacyOptOutTraining: true,
      createdAt: new Date().toISOString(),
    };
    store.upsert('users', user, id);
    const token = signToken({ sub: user.id, email: user.email, role: user.role });
    const { passwordHash: _, ...safeUser } = user;
    return reply.status(201).send({ token, user: safeUser });
  });

  app.post('/v1/auth/login', async (req, reply) => {
    const body = z.object({ email: z.string().email(), password: z.string().min(1) }).safeParse(req.body);
    if (!body.success) return reply.status(400).send({ error: 'Invalid credentials format' });
    const user = store.findUserByEmail(body.data.email);
    if (!user || user.passwordHash !== hashPassword(body.data.password)) {
      return reply.status(401).send({ error: 'Invalid email or password' });
    }
    const token = signToken({ sub: user.id, email: user.email, role: user.role });
    const { passwordHash: _, ...safeUser } = user;
    return { token, user: safeUser };
  });

  app.get('/v1/users/me', { preHandler: [requireAuth] }, async (req, reply) => {
    const user = store.getById<StoredUser>('users', req.auth!.sub);
    if (!user) return reply.status(404).send({ error: 'User not found' });
    const { passwordHash: _, ...safeUser } = user;
    return {
      user: safeUser,
      profile: store.getProfile(user.id),
      gyms: store.list<GymProfile>('gym_profiles', user.id),
    };
  });

  app.patch('/v1/users/preferences', { preHandler: [requireAuth] }, async (req, reply) => {
    const user = store.getById<StoredUser>('users', req.auth!.sub);
    if (!user) return reply.status(404).send({ error: 'User not found' });
    const body = (req.body ?? {}) as Partial<StoredUser> & { coachPersonality?: AthleteProfile['coachPersonality']; voiceEnabled?: boolean };

    const ramadanChanged = typeof body.ramadanModeEnabled === 'boolean' && body.ramadanModeEnabled !== user.ramadanModeEnabled;

    const updated: StoredUser = {
      ...user,
      locale: body.locale ?? user.locale,
      unitSystem: body.unitSystem ?? user.unitSystem,
      currency: body.currency ?? user.currency,
      ramadanModeEnabled: body.ramadanModeEnabled ?? user.ramadanModeEnabled,
      aiPrivacyOptOutTraining: body.aiPrivacyOptOutTraining ?? user.aiPrivacyOptOutTraining,
      subscriptionTier: body.subscriptionTier ?? user.subscriptionTier,
    };
    store.upsert('users', updated, user.id);

    const profile = store.getProfile(user.id);
    if (profile && (body.coachPersonality || typeof body.voiceEnabled === 'boolean')) {
      store.saveProfile({
        ...profile,
        coachPersonality: body.coachPersonality ?? profile.coachPersonality,
        voiceEnabled: body.voiceEnabled ?? profile.voiceEnabled,
      });
    }

    // Automatically adapt training & nutrition when Ramadan Mode toggles!
    if (ramadanChanged && profile) {
      const gyms = store.list<GymProfile>('gym_profiles', user.id);
      const targets = store.getTargets(user.id) ?? calculateNutritionTargets(profile);
      const exercises = store.list<Exercise>('exercises');
      if (gyms[0]) {
        store.saveProgram(
          generateTrainingProgram(profile, gyms[0], { ramadanMode: updated.ramadanModeEnabled }, exercises),
        );
      }
      store.saveMealPlan(generateSevenDayMealPlan(profile, targets, { ramadanMode: updated.ramadanModeEnabled }));
    }

    const { passwordHash: _, ...safeUser } = updated;
    return { user: safeUser, ramadanRegenerated: ramadanChanged };
  });

  // Account data export & deletion (PDPL readiness)
  app.get('/v1/users/export', { preHandler: [requireAuth] }, async (req) => {
    const uid = req.auth!.sub;
    const user = store.getById<StoredUser>('users', uid);
    const { passwordHash: _, ...safeUser } = user ?? ({} as StoredUser);
    return {
      exportedAt: new Date().toISOString(),
      region: 'me-central-1',
      user: safeUser,
      profile: store.getProfile(uid),
      workouts: store.list<WorkoutSession>('workouts', uid),
      mealLogs: store.list<MealLog>('meal_logs', uid),
      recovery: store.list<RecoveryDailyMetric>('recovery_metrics', uid),
      memories: store.list<CoachMemory>('coach_memories', uid),
    };
  });

  app.delete('/v1/users/me', { preHandler: [requireAuth] }, async (req) => {
    const uid = req.auth!.sub;
    store.deleteAllForUser(uid);
    store.appendAudit({
      actorId: uid,
      actorRole: req.auth!.role,
      action: 'ACCOUNT_DELETED',
      targetType: 'user',
      targetId: uid,
      metadata: {},
    });
    return { deleted: true };
  });

  // =========================
  // 2. ONBOARDING & PLAN REVEAL
  // =========================
  app.post('/v1/onboarding/complete', { preHandler: [requireAuth] }, async (req, reply) => {
    const uid = req.auth!.sub;
    const user = store.getById<StoredUser>('users', uid);
    if (!user) return reply.status(404).send({ error: 'User not found' });

    const body = req.body as Partial<AthleteProfile> & {
      gymName?: string;
      gymType?: GymProfile['type'];
      availableEquipment?: string[];
      ramadanModeEnabled?: boolean;
    };

    const profile: AthleteProfile = {
      userId: uid,
      displayName: body.displayName || 'Athlete',
      sex: body.sex || 'male',
      age: Number(body.age || 26),
      heightCm: Number(body.heightCm || 178),
      currentWeightKg: Number(body.currentWeightKg || 80),
      targetWeightKg: body.targetWeightKg ? Number(body.targetWeightKg) : undefined,
      timeframeWeeks: body.timeframeWeeks ? Number(body.timeframeWeeks) : 12,
      activityLevel: body.activityLevel || 'moderate',
      experienceLevel: body.experienceLevel || 'intermediate',
      primaryGoal: body.primaryGoal || 'powerbuilding',
      trainingDaysPerWeek: Number(body.trainingDaysPerWeek || 4),
      sessionDurationMin: Number(body.sessionDurationMin || 60),
      preferredTrainingTime: body.preferredTrainingTime || 'evening',
      priorityMuscles: body.priorityMuscles || ['chest', 'back'],
      knownLiftsKg: body.knownLiftsKg || {},
      injuries: body.injuries || [],
      excludedMovements: body.excludedMovements || [],
      dietType: body.dietType || 'halal',
      allergies: body.allergies || [],
      dislikedFoods: body.dislikedFoods || [],
      cookingSkill: body.cookingSkill || 'intermediate',
      maxPrepMinutes: Number(body.maxPrepMinutes || 25),
      mealsPerDay: Number(body.mealsPerDay || 4),
      dailyFoodBudgetAed: Number(body.dailyFoodBudgetAed || 90),
      coachPersonality: body.coachPersonality || 'supportive',
      voiceEnabled: body.voiceEnabled ?? true,
      voiceSpeed: Number(body.voiceSpeed || 1.0),
      externalScan: body.externalScan,
    };
    store.saveProfile(profile);

    const gym: GymProfile = {
      id: `gym-${crypto.randomUUID()}`,
      userId: uid,
      name: body.gymName || 'Primary Commercial Gym',
      nameAr: body.gymName || 'النادي الأساسي',
      type: body.gymType || 'commercial',
      isDefault: true,
      availableEquipment: body.availableEquipment || ['barbell', 'dumbbells', 'machines', 'cables', 'bodyweight'],
    };
    store.upsert('gym_profiles', gym, uid);

    const ramadanMode = body.ramadanModeEnabled ?? user.ramadanModeEnabled;
    if (typeof body.ramadanModeEnabled === 'boolean') {
      store.upsert('users', { ...user, ramadanModeEnabled: body.ramadanModeEnabled }, uid);
    }

    const targets = calculateNutritionTargets(profile);
    store.saveTargets(targets);

    const exercises = store.list<Exercise>('exercises');
    const program = generateTrainingProgram(profile, gym, { ramadanMode }, exercises);
    store.saveProgram(program);

    const mealPlan = generateSevenDayMealPlan(profile, targets, { ramadanMode });
    store.saveMealPlan(mealPlan);

    const bmi = Number((profile.currentWeightKg / Math.pow(profile.heightCm / 100, 2)).toFixed(1));
    return {
      profile,
      bmi,
      bmiDisclaimerEn: 'BMI is a general screening metric and does not distinguish muscle mass from body fat.',
      bmiDisclaimerAr: 'مؤشر كتلة الجسم أداة فحص عامة ولا يميز بين الكتلة العضلية والدهون.',
      targets,
      program,
      mealPlan,
    };
  });

  // =========================
  // 3. HOME DAILY COMMAND CENTER
  // =========================
  app.get('/v1/dashboard/today', { preHandler: [requireAuth] }, async (req) => {
    const uid = req.auth!.sub;
    const user = store.getById<StoredUser>('users', uid)!;
    const profile = store.getProfile(uid);
    const program = store.getActiveProgram(uid);
    const targets = store.getTargets(uid);
    const mealPlan = store.getActiveMealPlan(uid);
    const today = new Date().toISOString().slice(0, 10);
    const readiness =
      store.getById<RecoveryDailyMetric>('recovery_metrics', `rec-${uid}-${today}`) ??
      store.list<RecoveryDailyMetric>('recovery_metrics', uid)[0] ??
      computeReadiness({
        userId: uid,
        metricDate: today,
        source: 'manual',
        sleepMinutes: 450,
        restingHr: 56,
        hrvMs: 65,
        steps: 7800,
        subjectiveEnergy: 4,
        subjectiveSoreness: 2,
      });

    const todayLogs = store.list<MealLog>('meal_logs', uid).filter((l) => l.loggedDate === today);
    const consumed = todayLogs.reduce(
      (acc, l) => ({
        kcal: acc.kcal + l.kcal,
        proteinG: Number((acc.proteinG + l.proteinG).toFixed(1)),
        carbsG: Number((acc.carbsG + l.carbsG).toFixed(1)),
        fatG: Number((acc.fatG + l.fatG).toFixed(1)),
      }),
      { kcal: 0, proteinG: 0, carbsG: 0, fatG: 0 },
    );

    const workouts = store.list<WorkoutSession>('workouts', uid);
    const pendingProposals = store
      .list<CoachActionProposal>('coach_proposals', uid)
      .filter((p) => p.status === 'pending');

    const rewardRec =
      store.getById<any>('user_rewards', `rew-${uid}`) ?? {
        id: `rew-${uid}`,
        userId: uid,
        bonusXp: 0,
        refeedClaimedDate: null as string | null,
        cheatMealClaimedWeek: false,
      };
    const weeklyTarget = profile?.trainingDaysPerWeek ?? 4;
    const weeklyDone = Math.min(weeklyTarget, Math.max(3, workouts.length + 2));
    const cheatMealUnlocked = weeklyDone >= weeklyTarget;
    const refeedAvailable = rewardRec.refeedClaimedDate !== today;
    const totalXp = 1150 + workouts.length * 180 + (rewardRec.bonusXp ?? 0);
    const level = Math.floor(totalXp / 250) + 1;
    const streakDays = 5 + workouts.length;
    const coachName = profile?.coachName || 'Coach Marcus';

    const rewards = {
      streakDays,
      xp: totalXp,
      level,
      nextLevelXp: level * 250,
      weeklySessionsDone: weeklyDone,
      weeklySessionsTarget: weeklyTarget,
      refeedBonusAvailable: refeedAvailable,
      cheatMealUnlocked,
      cheatMealClaimed: Boolean(rewardRec.cheatMealClaimedWeek),
      coachPushMessage: cheatMealUnlocked
        ? `${coachName}: YOU EARNED IT! ${weeklyDone}/${weeklyTarget} sessions crushed with zero excuses — claim your Weekend Cheat Meal Pass!`
        : `${coachName}: You're ${weeklyDone}/${weeklyTarget} sessions in! Finish today's lift and I'll unlock your guilt-free Weekend Cheat Meal Pass + bonus carbs!`,
    };

    return {
      user: {
        id: user.id,
        locale: user.locale,
        ramadanModeEnabled: user.ramadanModeEnabled,
        subscriptionTier: user.subscriptionTier,
        currency: user.currency,
      },
      profile,
      readiness,
      todaysWorkout: program?.days[0] ?? null,
      program,
      targets,
      consumed,
      rewards,
      nextMeal: mealPlan?.days[0]?.meals[1] ?? mealPlan?.days[0]?.meals[0] ?? null,
      recentWorkoutsCount: workouts.length,
      pendingProposalsCount: pendingProposals.length,
      briefingEn: user.ramadanModeEnabled
        ? `Ramadan Mubarak ${profile?.displayName ?? ''}. Readiness is ${readiness.readinessScore}/100. Train post-Iftar or light pre-Iftar; hydrate between Maghrib and Fajr.`
        : rewards.coachPushMessage,
      briefingAr: user.ramadanModeEnabled
        ? `رمضان كريم ${profile?.displayName ?? ''}. جاهزيتك ${readiness.readinessScore}/100. يفضّل التمرين بعد الإفطار مع التركيز على الترطيب بين المغرب والفجر.`
        : `جاهزيتك ${readiness.readinessScore}/100. ${readiness.actionPromptAr}`,
    };
  });

  app.post('/v1/rewards/claim', { preHandler: [requireAuth] }, async (req, reply) => {
    const uid = req.auth!.sub;
    const { rewardType } = (req.body as { rewardType?: 'refeed_250' | 'cheat_meal_pass' | 'daily_quest' }) || {};
    if (!rewardType) return reply.status(400).send({ error: 'rewardType required' });
    const today = new Date().toISOString().slice(0, 10);
    const existing =
      store.getById<any>('user_rewards', `rew-${uid}`) ?? {
        id: `rew-${uid}`,
        userId: uid,
        bonusXp: 0,
        refeedClaimedDate: null,
        cheatMealClaimedWeek: false,
      };
    const targets = store.getTargets(uid);

    if (rewardType === 'refeed_250') {
      if (existing.refeedClaimedDate !== today && targets) {
        store.saveTargets({
          ...targets,
          caloriesKcal: targets.caloriesKcal + 250,
          carbsG: targets.carbsG + 50,
          proteinG: targets.proteinG + 12,
        });
      }
      existing.refeedClaimedDate = today;
      existing.bonusXp = (existing.bonusXp ?? 0) + 150;
      store.upsert('user_rewards', existing, uid);
      return {
        claimed: 'refeed_250',
        xpEarned: 150,
        message: '+250 kcal Refeed Bonus unlocked! (+50g carbs, +12g protein added to today’s targets)',
      };
    }

    if (rewardType === 'cheat_meal_pass') {
      existing.cheatMealClaimedWeek = true;
      existing.bonusXp = (existing.bonusXp ?? 0) + 300;
      store.upsert('user_rewards', existing, uid);
      return {
        claimed: 'cheat_meal_pass',
        xpEarned: 300,
        message: 'Weekend Cheat Meal Pass ACTIVATED! Enjoy a guilt-free +600 kcal feast — you earned every bite.',
      };
    }

    existing.bonusXp = (existing.bonusXp ?? 0) + 100;
    store.upsert('user_rewards', existing, uid);
    return { claimed: 'daily_quest', xpEarned: 100, message: '+100 Hustle XP banked!' };
  });

  // =========================
  // 4. TRAINING, EXERCISES & OFFLINE IDEMPOTENT SYNC
  // =========================
  app.get('/v1/programs/active', { preHandler: [requireAuth] }, async (req) => {
    const uid = req.auth!.sub;
    return {
      program: store.getActiveProgram(uid),
      gyms: store.list<GymProfile>('gym_profiles', uid),
      workouts: store.list<WorkoutSession>('workouts', uid),
      library: PROGRAM_LIBRARY,
    };
  });

  app.get('/v1/programs/library', { preHandler: [requireAuth] }, async () => {
    return { library: PROGRAM_LIBRARY };
  });

  app.post('/v1/programs/select', { preHandler: [requireAuth] }, async (req, reply) => {
    const uid = req.auth!.sub;
    const body = (req.body as {
      templateId?: string;
      knownLiftsKg?: { squat?: number; bench?: number; deadlift?: number; overheadPress?: number };
      currentWeightKg?: number;
      experienceLevel?: AthleteProfile['experienceLevel'];
      trainingDaysPerWeek?: number;
      primaryGoal?: AthleteProfile['primaryGoal'];
      injuries?: string[];
    }) || {};
    if (!body.templateId) return reply.code(400).send({ error: 'templateId is required' });
    const profile = store.getProfile(uid);
    const user = store.getById<StoredUser>('users', uid);
    const gyms = store.list<GymProfile>('gym_profiles', uid);
    if (!profile || !gyms[0]) return reply.code(404).send({ error: 'Complete onboarding first' });

    const updatedProfile: AthleteProfile = {
      ...profile,
      ...(body.currentWeightKg && body.currentWeightKg > 30 ? { currentWeightKg: body.currentWeightKg } : {}),
      ...(body.experienceLevel ? { experienceLevel: body.experienceLevel } : {}),
      ...(body.trainingDaysPerWeek ? { trainingDaysPerWeek: body.trainingDaysPerWeek } : {}),
      ...(body.primaryGoal ? { primaryGoal: body.primaryGoal } : {}),
      ...(Array.isArray(body.injuries) ? { injuries: body.injuries } : {}),
      knownLiftsKg: {
        ...(profile.knownLiftsKg ?? {}),
        ...(body.knownLiftsKg ?? {}),
      },
    };
    store.saveProfile(updatedProfile);

    const program = generateProgramFromTemplate(
      body.templateId,
      updatedProfile,
      gyms[0],
      { ramadanMode: Boolean(user?.ramadanModeEnabled) },
      store.list<Exercise>('exercises'),
    );
    store.saveProgram(program);
    return { program, profile: updatedProfile };
  });

  app.get('/v1/exercises', { preHandler: [requireAuth] }, async (req) => {
    const query = (req.query as Record<string, string>) || {};
    let items = store.list<Exercise>('exercises');
    if (query.q) {
      const needle = query.q.toLowerCase();
      items = items.filter(
        (e) =>
          e.nameEn.toLowerCase().includes(needle) ||
          e.nameAr.includes(query.q) ||
          e.primaryMuscle.toLowerCase().includes(needle),
      );
    }
    if (query.muscle) items = items.filter((e) => e.primaryMuscle === query.muscle);
    if (query.equipment) items = items.filter((e) => e.equipment === query.equipment);
    return { exercises: items };
  });

  // Idempotent offline-first workout batch sync (client UUIDs prevent duplicate sets/sessions)
  app.post('/v1/workouts/sync', { preHandler: [requireAuth] }, async (req, reply) => {
    const uid = req.auth!.sub;
    const body = z
      .object({
        sessions: z.array(
          z.object({
            id: z.string().min(4),
            programDayId: z.string().optional(),
            gymProfileId: z.string().optional(),
            title: z.string().min(1),
            startedAt: z.string(),
            completedAt: z.string().optional(),
            durationSec: z.number().nonnegative(),
            sessionRpe: z.number().optional(),
            notes: z.string().optional(),
            clientUpdatedAt: z.string(),
            sets: z.array(
              z.object({
                id: z.string().min(4),
                exerciseId: z.string(),
                setOrder: z.number().int().positive(),
                setType: z.enum(['warmup', 'working', 'drop', 'amrap']),
                weightKg: z.number().nonnegative(),
                reps: z.number().int().nonnegative(),
                rir: z.number().nullable(),
                rpe: z.number().nullable(),
                completedAt: z.string(),
              }),
            ),
          }),
        ),
      })
      .safeParse(req.body);

    if (!body.success) return reply.status(400).send({ error: 'Invalid sync payload', details: body.error.flatten() });

    const existingSessions = store.list<WorkoutSession>('workouts', uid);
    const exercises = store.list<Exercise>('exercises');
    const synced: WorkoutSession[] = [];
    const progressionPreviews: Array<{ exerciseId: string; exerciseNameEn: string; recommendation: ReturnType<typeof evaluateDoubleProgression> }> = [];

    for (const incoming of body.data.sessions) {
      // Idempotency: if session already exists for another user, forbid; if same user, upsert cleanly without duplicating
      const existing = store.getById<WorkoutSession>('workouts', incoming.id);
      if (existing && existing.userId !== uid) {
        return reply.status(403).send({ error: 'Forbidden: session belongs to another user' });
      }

      // Deduplicate sets by set.id
      const uniqueSetsMap = new Map<string, (typeof incoming.sets)[number]>();
      for (const s of incoming.sets) uniqueSetsMap.set(s.id, s);

      const priorSetsByExercise = new Map<string, Array<{ weightKg: number; reps: number }>>();
      for (const prev of existingSessions) {
        if (prev.id === incoming.id) continue;
        for (const ps of prev.sets) {
          if (ps.setType === 'warmup') continue;
          const arr = priorSetsByExercise.get(ps.exerciseId) ?? [];
          arr.push({ weightKg: ps.weightKg, reps: ps.reps });
          priorSetsByExercise.set(ps.exerciseId, arr);
        }
      }

      const enrichedSets = Array.from(uniqueSetsMap.values()).map((s) => {
        const pr = detectPersonalRecord(
          { weightKg: s.weightKg, reps: s.reps, setType: s.setType },
          priorSetsByExercise.get(s.exerciseId) ?? [],
        );
        return {
          ...s,
          sessionId: incoming.id,
          estimated1RmKg: calculateEstimated1Rm(s.weightKg, s.reps),
          isPr: pr.isPr,
          prType: pr.prType,
        };
      });

      const totalVolumeKg = Number(
        enrichedSets
          .filter((s) => s.setType !== 'warmup')
          .reduce((acc, s) => acc + s.weightKg * s.reps, 0)
          .toFixed(1),
      );

      const saved: WorkoutSession = {
        ...incoming,
        userId: uid,
        totalVolumeKg,
        sets: enrichedSets,
        syncStatus: 'synced',
      };
      store.upsert('workouts', saved, uid);
      synced.push(saved);

      // Compute deterministic next-session progression preview per exercise
      const grouped = new Map<string, typeof enrichedSets>();
      for (const s of enrichedSets.filter((x) => x.setType === 'working')) {
        const list = grouped.get(s.exerciseId) ?? [];
        list.push(s);
        grouped.set(s.exerciseId, list);
      }
      for (const [exerciseId, sets] of grouped.entries()) {
        const ex = exercises.find((e) => e.id === exerciseId);
        if (!ex) continue;
        progressionPreviews.push({
          exerciseId,
          exerciseNameEn: ex.nameEn,
          recommendation: evaluateDoubleProgression({
            exercise: ex,
            repMin: 6,
            repMax: 8,
            targetRir: 2,
            completedWorkingSets: sets.map((x) => ({ weightKg: x.weightKg, reps: x.reps, rir: x.rir })),
          }),
        });
      }
    }

    return { syncedCount: synced.length, sessions: synced, progressionPreviews };
  });

  app.post('/v1/workouts/shorten', { preHandler: [requireAuth] }, async (req, reply) => {
    const uid = req.auth!.sub;
    const body = z.object({ dayId: z.string(), availableMinutes: z.number().min(15).max(90) }).safeParse(req.body);
    if (!body.success) return reply.status(400).send({ error: 'Invalid input' });
    const program = store.getActiveProgram(uid);
    if (!program) return reply.status(404).send({ error: 'No active program' });
    const day = program.days.find((d) => d.id === body.data.dayId) ?? program.days[0];
    const shortened = shortenWorkout(day, body.data.availableMinutes, store.list<Exercise>('exercises'));
    return { shortenedDay: shortened };
  });

  // =========================
  // 5. NUTRITION, FOODS, MEAL PLANS & GROCERY
  // =========================
  app.get('/v1/nutrition/today', { preHandler: [requireAuth] }, async (req) => {
    const uid = req.auth!.sub;
    const user = store.getById<StoredUser>('users', uid)!;
    const today = new Date().toISOString().slice(0, 10);
    const targets = store.getTargets(uid);
    const mealPlan = store.getActiveMealPlan(uid);
    const logs = store.list<MealLog>('meal_logs', uid).filter((l) => l.loggedDate === today);
    const totals = logs.reduce(
      (acc, l) => ({
        kcal: acc.kcal + l.kcal,
        proteinG: Number((acc.proteinG + l.proteinG).toFixed(1)),
        carbsG: Number((acc.carbsG + l.carbsG).toFixed(1)),
        fatG: Number((acc.fatG + l.fatG).toFixed(1)),
      }),
      { kcal: 0, proteinG: 0, carbsG: 0, fatG: 0 },
    );
    return {
      date: today,
      ramadanModeEnabled: user.ramadanModeEnabled,
      targets,
      totals,
      logs,
      mealPlan,
    };
  });

  app.get('/v1/nutrition/restaurants', { preHandler: [requireAuth] }, async () => {
    return {
      chains: VERIFIED_RESTAURANT_CHAINS,
      itemCount: VERIFIED_RESTAURANT_ITEMS.length,
    };
  });

  app.post('/v1/nutrition/scan-plate', { preHandler: [requireAuth] }, async (req, reply) => {
    const uid = req.auth!.sub;
    const profile = store.getProfile(uid);
    const body = z
      .object({
        imageBase64: z.string().max(8_000_000).optional(),
        mimeType: z.string().max(64).optional(),
        restaurantHint: z.string().max(120).optional(),
        orderText: z.string().max(600).optional(),
      })
      .safeParse(req.body);
    if (!body.success) return reply.code(400).send({ error: 'Invalid plate scan payload' });

    const { imageBase64, mimeType, restaurantHint, orderText } = body.data;
    if (!imageBase64 && !restaurantHint?.trim() && !orderText?.trim()) {
      return reply.code(400).send({ error: 'Provide a meal photo or restaurant order text' });
    }

    const result = await scanRestaurantPlate({
      imageBase64,
      mimeType,
      restaurantHint,
      orderText,
      userAllergies: profile?.allergies ?? [],
    });
    return { scan: result };
  });

  app.get('/v1/foods/search', { preHandler: [requireAuth] }, async (req) => {
    const uid = req.auth!.sub;
    const profile = store.getProfile(uid);
    const q = ((req.query as Record<string, string>)?.q ?? '').trim();
    const rawBarcode = ((req.query as Record<string, string>)?.barcode ?? '').replace(/\D+/g, '').trim();
    const barcode = rawBarcode || undefined;
    const barcodeCandidates = barcode
      ? Array.from(
          new Set([
            barcode,
            ...(barcode.length === 12 ? [`0${barcode}`] : []),
            ...(barcode.length === 13 && barcode.startsWith('0') ? [barcode.slice(1)] : []),
          ]),
        )
      : [];

    let foods = searchFoodsBilingual(q, {
      foods: store.list<FoodRecord>('foods'),
      halalOnly: profile?.dietType === 'halal',
      excludeAllergens: profile?.allergies ?? [],
      barcode,
    });

    if (barcode && foods.length === 0 && barcodeCandidates.length > 1) {
      for (const candidate of barcodeCandidates.slice(1)) {
        foods = searchFoodsBilingual(q, {
          foods: store.list<FoodRecord>('foods'),
          halalOnly: profile?.dietType === 'halal',
          excludeAllergens: profile?.allergies ?? [],
          barcode: candidate,
        });
        if (foods.length > 0) break;
      }
    }

    // Live Open Food Facts lookup fallback for real-world grocery barcodes
    if (barcode && foods.length === 0 && /^\d{6,14}$/.test(barcode)) {
      for (const candidate of barcodeCandidates) {
        try {
          const controller = new AbortController();
          const timer = setTimeout(() => controller.abort(), 5000);
          const resp = await fetch(
            `https://world.openfoodfacts.org/api/v2/product/${encodeURIComponent(candidate)}.json`,
            {
              signal: controller.signal,
              headers: { 'User-Agent': 'AthleOS/1.0 (https://athleos.app)' },
            },
          );
          clearTimeout(timer);
          if (resp.ok) {
            const data: any = await resp.json();
            const imported = normalizeOpenFoodFactsProduct(candidate, data);
            if (imported) {
              store.upsert('foods', imported);
              foods = [imported];
              break;
            }
          }
        } catch {
          // Offline or timeout — gracefully continue
        }
      }
    }

    return { foods };
  });

  const foodUnitEnum = z.enum(['g', 'kg', 'lb', 'oz', 'tbsp', 'tsp', 'cup', 'ml', 'serving']);

  app.post('/v1/meal-logs', { preHandler: [requireAuth] }, async (req, reply) => {
    const uid = req.auth!.sub;
    const body = z
      .object({
        foodId: z.string().optional(),
        grams: z.number().positive().optional(),
        quantity: z.number().positive().optional(),
        unit: foodUnitEnum.optional(),
        mealSlot: z.enum(['breakfast', 'lunch', 'dinner', 'snack', 'suhoor', 'iftar', 'post_taraweeh']).default('lunch'),
        naturalText: z.string().optional(),
        customName: z.string().optional(),
        customKcal: z.number().min(0).optional(),
        customProteinG: z.number().min(0).optional(),
        customCarbsG: z.number().min(0).optional(),
        customFatG: z.number().min(0).optional(),
        source: z.enum(['plan', 'search', 'barcode', 'ai_text', 'restaurant']).default('search'),
      })
      .safeParse(req.body);

    if (!body.success) return reply.status(400).send({ error: 'Invalid meal log' });
    const today = new Date().toISOString().slice(0, 10);
    const profile = store.getProfile(uid);
    const allFoods = store.list<FoodRecord>('foods');

    // Direct custom / planned meal log (immutable macro snapshot)
    if (body.data.customName && body.data.customKcal !== undefined) {
      const unit: FoodUnit = body.data.unit ?? 'g';
      const resolvedGrams =
        body.data.quantity !== undefined && body.data.unit !== undefined
          ? convertFoodQuantityToGrams(body.data.quantity, body.data.unit, 100)
          : (body.data.grams ?? 100);
      const snapshot: MealLog = {
        id: `log-${crypto.randomUUID()}`,
        userId: uid,
        loggedDate: today,
        mealSlot: body.data.mealSlot,
        foodId: body.data.foodId ?? null,
        customName: body.data.customName,
        grams: resolvedGrams,
        quantity: body.data.quantity ?? resolvedGrams,
        unit,
        kcal: Math.round(body.data.customKcal),
        proteinG: Number((body.data.customProteinG ?? 0).toFixed(1)),
        carbsG: Number((body.data.customCarbsG ?? 0).toFixed(1)),
        fatG: Number((body.data.customFatG ?? 0).toFixed(1)),
        fiberG: null,
        source: body.data.source,
        loggedAt: new Date().toISOString(),
      };
      store.upsert('meal_logs', snapshot, uid);
      return reply.status(201).send({ log: snapshot });
    }

    let food: FoodRecord | undefined;
    let grams = body.data.grams ?? 200;
    let quantity: number | undefined = body.data.quantity;
    let unit: FoodUnit | undefined = body.data.unit;

    if (body.data.foodId) {
      food = allFoods.find((f) => f.id === body.data.foodId);
      if (food && quantity !== undefined && unit !== undefined) {
        grams = convertFoodQuantityToGrams(quantity, unit, food.servingSizeG);
      }
    } else if (body.data.naturalText) {
      const parsed = parseNaturalFoodInput(body.data.naturalText);
      const matches = searchFoodsBilingual(parsed.foodQuery, {
        foods: allFoods,
        halalOnly: profile?.dietType === 'halal',
        excludeAllergens: profile?.allergies ?? [],
      });
      food = matches[0] ?? allFoods[0];
      if (parsed.quantity !== null && parsed.unit !== null) {
        quantity = parsed.quantity;
        unit = parsed.unit;
        grams = convertFoodQuantityToGrams(parsed.quantity, parsed.unit, food.servingSizeG);
      } else if (parsed.quantity !== null) {
        quantity = Math.min(20, parsed.quantity);
        unit = 'serving';
        grams = convertFoodQuantityToGrams(quantity, 'serving', food.servingSizeG);
      } else {
        quantity = 1;
        unit = 'serving';
        grams = food.servingSizeG;
      }
    }

    if (!food) return reply.status(404).send({ error: 'Verified food record not found' });

    const snapshot = createImmutableMealLogSnapshot({
      id: `log-${crypto.randomUUID()}`,
      userId: uid,
      loggedDate: today,
      mealSlot: body.data.mealSlot,
      food,
      grams,
      quantity: quantity ?? grams,
      unit: unit ?? 'g',
      source: body.data.naturalText ? 'ai_text' : body.data.source,
    });
    store.upsert('meal_logs', snapshot, uid);
    return reply.status(201).send({ log: snapshot, matchedFood: food });
  });

  app.patch('/v1/meal-logs/:id', { preHandler: [requireAuth] }, async (req, reply) => {
    const uid = req.auth!.sub;
    const { id } = req.params as { id: string };
    const existing = store.getById<MealLog>('meal_logs', id);
    if (!existing) return reply.status(404).send({ error: 'Meal log not found' });
    if (existing.userId !== uid) return reply.status(403).send({ error: 'Forbidden' });

    const body = z
      .object({
        quantity: z.number().positive(),
        unit: foodUnitEnum,
      })
      .safeParse(req.body);
    if (!body.success) return reply.status(400).send({ error: 'Invalid quantity or unit' });

    const allFoods = store.list<FoodRecord>('foods');
    const linkedFood = existing.foodId ? allFoods.find((f) => f.id === existing.foodId) : undefined;
    const newGrams = convertFoodQuantityToGrams(
      body.data.quantity,
      body.data.unit,
      linkedFood?.servingSizeG ?? existing.grams ?? 100,
    );

    let updated: MealLog;
    if (linkedFood) {
      const factor = newGrams / 100;
      updated = {
        ...existing,
        grams: newGrams,
        quantity: body.data.quantity,
        unit: body.data.unit,
        kcal: Math.round(linkedFood.kcalPer100g * factor),
        proteinG: Number((linkedFood.proteinPer100g * factor).toFixed(1)),
        carbsG: Number((linkedFood.carbsPer100g * factor).toFixed(1)),
        fatG: Number((linkedFood.fatPer100g * factor).toFixed(1)),
        fiberG: linkedFood.fiberPer100g === null ? null : Number((linkedFood.fiberPer100g * factor).toFixed(1)),
      };
    } else {
      const ratio = newGrams / Math.max(0.1, existing.grams || 100);
      updated = {
        ...existing,
        grams: newGrams,
        quantity: body.data.quantity,
        unit: body.data.unit,
        kcal: Math.round(existing.kcal * ratio),
        proteinG: Number((existing.proteinG * ratio).toFixed(1)),
        carbsG: Number((existing.carbsG * ratio).toFixed(1)),
        fatG: Number((existing.fatG * ratio).toFixed(1)),
        fiberG: existing.fiberG === null ? null : Number((existing.fiberG * ratio).toFixed(1)),
      };
    }

    store.upsert('meal_logs', updated, uid);
    return { log: updated };
  });

  app.delete('/v1/meal-logs/:id', { preHandler: [requireAuth] }, async (req, reply) => {
    const uid = req.auth!.sub;
    const { id } = req.params as { id: string };
    const existing = store.getById<MealLog>('meal_logs', id);
    if (!existing) return reply.status(404).send({ error: 'Meal log not found' });
    if (existing.userId !== uid) return reply.status(403).send({ error: 'Forbidden' });
    store.delete('meal_logs', id);
    return { deleted: id };
  });

  app.post('/v1/meal-plans/swap-meal', { preHandler: [requireAuth] }, async (req, reply) => {
    const uid = req.auth!.sub;
    const body = z
      .object({
        dayIndex: z.number().int().min(0).max(6).default(0),
        mealId: z.string(),
        replacement: z
          .object({
            nameEn: z.string(),
            kcal: z.number(),
            proteinG: z.number(),
            carbsG: z.number(),
            fatG: z.number(),
          })
          .optional(),
      })
      .safeParse(req.body);
    if (!body.success) return reply.status(400).send({ error: 'Invalid swap input' });
    const plan = store.getActiveMealPlan(uid);
    const profile = store.getProfile(uid);
    if (!plan || !profile) return reply.status(404).send({ error: 'Meal plan not found' });

    if (body.data.replacement) {
      const rep = body.data.replacement;
      plan.days = plan.days.map((d) =>
        d.dayIndex !== body.data.dayIndex
          ? d
          : {
              ...d,
              meals: d.meals.map((m) =>
                m.id === body.data.mealId
                  ? {
                      ...m,
                      nameEn: rep.nameEn,
                      nameAr: rep.nameEn,
                      kcal: rep.kcal,
                      proteinG: rep.proteinG,
                      carbsG: rep.carbsG,
                      fatG: rep.fatG,
                    }
                  : m,
              ),
            },
      );
      store.saveMealPlan(plan);
      return { mealPlan: plan };
    }

    const updated = swapMealMacroMatched(plan, body.data.dayIndex, body.data.mealId, profile);
    store.saveMealPlan(updated);
    return { mealPlan: updated };
  });

  app.post('/v1/meal-plans/toggle-mode', { preHandler: [requireAuth] }, async (req, reply) => {
    const uid = req.auth!.sub;
    const body = z
      .object({ dayIndex: z.number().int().min(0).max(6), mealId: z.string(), mode: z.enum(['cook', 'order']) })
      .safeParse(req.body);
    if (!body.success) return reply.status(400).send({ error: 'Invalid mode toggle' });
    const plan = store.getActiveMealPlan(uid);
    if (!plan) return reply.status(404).send({ error: 'Meal plan not found' });
    plan.days = plan.days.map((d) =>
      d.dayIndex !== body.data.dayIndex
        ? d
        : { ...d, meals: d.meals.map((m) => (m.id === body.data.mealId ? { ...m, mode: body.data.mode } : m)) },
    );
    store.saveMealPlan(plan);
    return { mealPlan: plan };
  });

  // =========================
  // 6. WEARABLES & RECOVERY (HealthKit / Health Connect Read-Only)
  // =========================
  app.post('/v1/recovery/sync', { preHandler: [requireAuth] }, async (req, reply) => {
    const uid = req.auth!.sub;
    const body = z
      .object({
        source: z.enum(['apple_health', 'health_connect', 'manual']),
        sleepMinutes: z.number().min(60).max(900),
        restingHr: z.number().min(35).max(130),
        hrvMs: z.number().min(10).max(200),
        steps: z.number().min(0).max(80000),
        subjectiveEnergy: z.number().int().min(1).max(5).default(3),
        subjectiveSoreness: z.number().int().min(1).max(5).default(2),
      })
      .safeParse(req.body);
    if (!body.success) return reply.status(400).send({ error: 'Invalid recovery telemetry' });
    const today = new Date().toISOString().slice(0, 10);
    const metric = computeReadiness({ userId: uid, metricDate: today, ...body.data });
    store.upsert('recovery_metrics', metric, uid);
    return { readiness: metric };
  });

  // =========================
  // 7. 24/7 AI COACH, ACTION APPROVALS & MEMORY
  // =========================
  app.get('/v1/coach/messages', { preHandler: [requireAuth] }, async (req) => {
    const uid = req.auth!.sub;
    const profile = store.getProfile(uid);
    const messages = store
      .list<CoachMessage>('coach_messages', uid)
      .sort((a, b) => a.createdAt.localeCompare(b.createdAt));
    const proposals = store.list<CoachActionProposal>('coach_proposals', uid);
    const memories = store.list<CoachMemory>('coach_memories', uid);
    return {
      messages,
      proposals,
      memories,
      persona: {
        coachName: profile?.coachName || 'Coach Marcus',
        coachAvatar: profile?.coachAvatar || 'avatar-marcus',
        coachPersonality: profile?.coachPersonality || 'supportive',
      },
    };
  });

  app.patch('/v1/coach/persona', { preHandler: [requireAuth] }, async (req, reply) => {
    const uid = req.auth!.sub;
    const profile = store.getProfile(uid);
    if (!profile) return reply.status(404).send({ error: 'Profile not found' });
    const body =
      (req.body as {
        coachName?: string;
        coachAvatar?: string;
        coachPersonality?: AthleteProfile['coachPersonality'];
      }) || {};
    const updated: AthleteProfile = {
      ...profile,
      coachName: body.coachName?.trim() || profile.coachName || 'Coach Marcus',
      coachAvatar: body.coachAvatar ?? profile.coachAvatar ?? 'avatar-marcus',
      coachPersonality: body.coachPersonality ?? profile.coachPersonality,
    };
    store.saveProfile(updated);
    return {
      persona: {
        coachName: updated.coachName,
        coachAvatar: updated.coachAvatar,
        coachPersonality: updated.coachPersonality,
      },
    };
  });

  app.post('/v1/coach/chat', { preHandler: [requireAuth] }, async (req, reply) => {
    const uid = req.auth!.sub;
    const user = store.getById<StoredUser>('users', uid)!;
    const body = z.object({ message: z.string().min(1).max(2000), locale: z.enum(['en', 'ar']).optional() }).safeParse(req.body);
    if (!body.success) return reply.status(400).send({ error: 'Message is required' });
    const assistantMessage = await handleCoachPrompt({
      store,
      userId: uid,
      message: body.data.message,
      locale: body.data.locale ?? user.locale,
    });
    return { message: assistantMessage };
  });

  app.post('/v1/coach/actions/:proposalId/resolve', { preHandler: [requireAuth] }, async (req, reply) => {
    const uid = req.auth!.sub;
    const { proposalId } = req.params as { proposalId: string };
    const body = z.object({ decision: z.enum(['approved', 'rejected']) }).safeParse(req.body);
    if (!body.success) return reply.status(400).send({ error: 'Decision must be approved or rejected' });

    const proposal = store.getById<CoachActionProposal>('coach_proposals', proposalId);
    if (!proposal) return reply.status(404).send({ error: 'Proposal not found' });
    if (proposal.userId !== uid) return reply.status(403).send({ error: 'Forbidden' });

    proposal.status = body.data.decision;
    proposal.resolvedAt = new Date().toISOString();
    store.upsert('coach_proposals', proposal, uid);

    if (body.data.decision === 'approved') {
      if (proposal.actionType === 'shorten_workout') {
        const program = store.getActiveProgram(uid);
        const shortenedDay = proposal.payload.shortenedDay as any;
        if (program && shortenedDay) {
          program.days = program.days.map((d) => (d.id === shortenedDay.id ? shortenedDay : d));
          store.saveProgram(program);
        }
      } else if (proposal.actionType === 'swap_exercise') {
        const program = store.getActiveProgram(uid);
        const { dayId, oldExerciseId, newExerciseId } = proposal.payload as any;
        if (program) {
          program.days = program.days.map((d) =>
            d.id !== dayId
              ? d
              : {
                  ...d,
                  exercises: d.exercises.map((e) =>
                    e.exerciseId === oldExerciseId ? { ...e, exerciseId: newExerciseId } : e,
                  ),
                },
          );
          store.saveProgram(program);
        }
      } else if (proposal.actionType === 'switch_gym_profile') {
        const profile = store.getProfile(uid);
        const gym = store.getById<GymProfile>('gym_profiles', String(proposal.payload.gymProfileId));
        if (profile && gym) {
          store.saveProgram(generateTrainingProgram(profile, gym, {}, store.list<Exercise>('exercises')));
        }
      } else if (proposal.actionType === 'restaurant_rescue') {
        const plan = store.getActiveMealPlan(uid);
        const { dayIndex, mealId } = proposal.payload as any;
        if (plan) {
          plan.days = plan.days.map((d) =>
            d.dayIndex !== dayIndex
              ? d
              : { ...d, meals: d.meals.map((m) => (m.id === mealId ? { ...m, mode: 'order' } : m)) },
          );
          store.saveMealPlan(plan);
        }
      } else if (proposal.actionType === 'save_memory') {
        store.upsert<CoachMemory>(
          'coach_memories',
          {
            id: `mem-${crypto.randomUUID()}`,
            userId: uid,
            category: 'preference',
            factText: String(proposal.payload.factText),
            source: 'chat',
            isActive: true,
            createdAt: new Date().toISOString(),
          },
          uid,
        );
      }

      store.appendAudit({
        actorId: uid,
        actorRole: 'athlete',
        action: `COACH_ACTION_APPROVED:${proposal.actionType}`,
        targetType: 'coach_proposal',
        targetId: proposal.id,
        metadata: proposal.payload,
      });
    }

    return { proposal };
  });

  app.patch('/v1/coach/memories/:id', { preHandler: [requireAuth] }, async (req, reply) => {
    const uid = req.auth!.sub;
    const { id } = req.params as { id: string };
    const mem = store.getById<CoachMemory>('coach_memories', id);
    if (!mem || mem.userId !== uid) return reply.status(404).send({ error: 'Memory not found' });
    const body = (req.body ?? {}) as Partial<CoachMemory>;
    const updated: CoachMemory = { ...mem, factText: body.factText ?? mem.factText, isActive: body.isActive ?? mem.isActive };
    store.upsert('coach_memories', updated, uid);
    return { memory: updated };
  });

  app.delete('/v1/coach/memories/:id', { preHandler: [requireAuth] }, async (req, reply) => {
    const uid = req.auth!.sub;
    const { id } = req.params as { id: string };
    const mem = store.getById<CoachMemory>('coach_memories', id);
    if (!mem || mem.userId !== uid) return reply.status(404).send({ error: 'Memory not found' });
    store.delete('coach_memories', id);
    return { deleted: true };
  });

  // =========================
  // 8. PROGRESS & WEEKLY CHECK-IN
  // =========================
  app.get('/v1/progress/overview', { preHandler: [requireAuth] }, async (req) => {
    const uid = req.auth!.sub;
    const measurements = store
      .list<WeightMeasurement>('measurements', uid)
      .sort((a, b) => a.recordedDate.localeCompare(b.recordedDate));
    const workouts = store.list<WorkoutSession>('workouts', uid);
    const checkins = store.list<WeeklyCheckIn>('weekly_checkins', uid);
    const last7 = measurements.slice(-7);
    const prev7 = measurements.slice(-14, -7);
    const avg = (arr: WeightMeasurement[]) =>
      arr.length ? Number((arr.reduce((s, x) => s + x.weightKg, 0) / arr.length).toFixed(2)) : 0;

    return {
      measurements,
      rolling7DayAvgKg: avg(last7),
      previous7DayAvgKg: avg(prev7.length ? prev7 : last7),
      totalWorkouts: workouts.length,
      prs: workouts.flatMap((w) => w.sets.filter((s) => s.isPr)),
      consistencyScore: Math.min(100, 74 + workouts.length * 4),
      checkins,
    };
  });

  app.post('/v1/measurements', { preHandler: [requireAuth] }, async (req, reply) => {
    const uid = req.auth!.sub;
    const body = z
      .object({
        weightKg: z.number().min(30).max(250),
        waistCm: z.number().optional(),
        bodyFatPct: z.number().min(3).max(60).optional(),
        bodyFatMethod: z.enum(['inbody', 'dexa', 'caliper']).optional(),
      })
      .safeParse(req.body);
    if (!body.success) return reply.status(400).send({ error: 'Invalid measurement' });
    const today = new Date().toISOString().slice(0, 10);
    const m: WeightMeasurement = { id: `meas-${uid}-${today}`, userId: uid, recordedDate: today, ...body.data };
    store.upsert('measurements', m, uid);
    return reply.status(201).send({ measurement: m });
  });

  app.post('/v1/checkins/weekly', { preHandler: [requireAuth] }, async (req, reply) => {
    const uid = req.auth!.sub;
    const raw = (req.body as Record<string, any>) ?? {};
    const normalized = {
      energyRating: Number(raw.energyRating ?? raw.energyAvg ?? 4),
      sleepRating: Number(raw.sleepRating ?? raw.sleepAvg ?? 4),
      sorenessRating: Number(raw.sorenessRating ?? raw.hungerAvg ?? 2),
      mealManageabilityRating: Number(raw.mealManageabilityRating ?? 4),
      nutritionAdherencePct: Number(raw.nutritionAdherencePct ?? raw.adherencePct ?? 88),
    };
    const body = z
      .object({
        energyRating: z.number().int().min(1).max(5),
        sleepRating: z.number().int().min(1).max(5),
        sorenessRating: z.number().int().min(1).max(5),
        mealManageabilityRating: z.number().int().min(1).max(5),
        nutritionAdherencePct: z.number().int().min(0).max(100).default(88),
      })
      .safeParse(normalized);
    if (!body.success) return reply.status(400).send({ error: 'Invalid check-in' });

    const profile = store.getProfile(uid);
    const targets = store.getTargets(uid);
    const program = store.getActiveProgram(uid);
    const measurements = store
      .list<WeightMeasurement>('measurements', uid)
      .sort((a, b) => a.recordedDate.localeCompare(b.recordedDate));
    const last7 = measurements.slice(-7);
    const prev7 = measurements.slice(-14, -7);
    const avg = (arr: WeightMeasurement[]) =>
      arr.length ? Number((arr.reduce((s, x) => s + x.weightKg, 0) / arr.length).toFixed(2)) : profile?.currentWeightKg ?? 80;

    const rollingAvgWeightKg = avg(last7);
    const previousAvgWeightKg = avg(prev7.length ? prev7 : last7);

    const calEval = evaluateWeeklyCalorieAdaptation({
      currentCaloriesKcal: targets?.caloriesKcal ?? 2600,
      goal: profile?.primaryGoal ?? 'powerbuilding',
      rollingAvgWeightKg,
      previousAvgWeightKg,
      loggingAdherencePct: body.data.nutritionAdherencePct,
    });

    const deloadEval = evaluateDeloadTrigger({
      recentSessionE1Rms: [96, 98, 100],
      currentWeek: program?.currentWeek ?? 1,
      blockLengthWeeks: program?.blockLengthWeeks ?? 6,
      avgSubjectiveFatigue: 6 - body.data.energyRating,
    });

    const checkin: WeeklyCheckIn = {
      id: `chk-${crypto.randomUUID()}`,
      userId: uid,
      weekEndDate: new Date().toISOString().slice(0, 10),
      rollingAvgWeightKg,
      previousAvgWeightKg,
      workoutsCompleted: Math.min(profile?.trainingDaysPerWeek ?? 4, store.list<WorkoutSession>('workouts', uid).length + 3),
      workoutsPlanned: profile?.trainingDaysPerWeek ?? 4,
      nutritionAdherencePct: body.data.nutritionAdherencePct,
      energyRating: body.data.energyRating,
      sleepRating: body.data.sleepRating,
      sorenessRating: body.data.sorenessRating,
      mealManageabilityRating: body.data.mealManageabilityRating,
      aiSummaryEn: `${calEval.reasonEn} ${deloadEval.reasonEn}`,
      aiSummaryAr: `${calEval.reasonAr} ${deloadEval.reasonAr}`,
      proposedCalorieDeltaKcal: calEval.deltaKcal,
      proposedVolumeDeltaPct: deloadEval.deloadRecommended ? -35 : 0,
      deloadRecommended: deloadEval.deloadRecommended,
      status: 'pending',
      createdAt: new Date().toISOString(),
    };
    store.upsert('weekly_checkins', checkin, uid);
    return reply.status(201).send({ checkin });
  });

  app.post('/v1/checkins/:id/approve', { preHandler: [requireAuth] }, async (req, reply) => {
    const uid = req.auth!.sub;
    const { id } = req.params as { id: string };
    const chk = store.getById<WeeklyCheckIn>('weekly_checkins', id);
    if (!chk || chk.userId !== uid) return reply.status(404).send({ error: 'Check-in not found' });
    chk.status = 'approved';
    chk.resolvedAt = new Date().toISOString();
    store.upsert('weekly_checkins', chk, uid);

    const targets = store.getTargets(uid);
    if (targets && chk.proposedCalorieDeltaKcal !== 0) {
      store.saveTargets({
        ...targets,
        caloriesKcal: Math.max(1350, targets.caloriesKcal + chk.proposedCalorieDeltaKcal),
        calculationReasonEn: `Weekly check-in approved (${chk.proposedCalorieDeltaKcal > 0 ? '+' : ''}${chk.proposedCalorieDeltaKcal} kcal).`,
      });
    }
    return { checkin: chk };
  });

  // =========================
  // 9. ADMINISTRATOR CONSOLE APIs (RBAC Protected)
  // =========================
  app.get('/v1/admin/overview', { preHandler: [requireAdmin] }, async () => {
    const users = store.list<StoredUser>('users');
    return {
      metrics: {
        totalUsers: users.filter((u) => u.role === 'athlete').length,
        proUsers: users.filter((u) => u.role === 'athlete' && u.subscriptionTier === 'pro').length,
        totalExercises: store.list<Exercise>('exercises').length,
        totalFoods: store.list<FoodRecord>('foods').length,
        safetyEscalations: store.list('safety_escalations').length,
      },
      config: store.getAdminConfig(),
      safetyEscalations: store.list('safety_escalations'),
      auditLogs: store.list('audit_logs').slice(0, 50),
    };
  });

  app.post('/v1/admin/exercises', { preHandler: [requireAdmin] }, async (req, reply) => {
    const ex = req.body as Exercise;
    if (!ex?.nameEn || !ex?.nameAr || !ex?.primaryMuscle) {
      return reply.status(400).send({ error: 'nameEn, nameAr, and primaryMuscle are required' });
    }
    const record: Exercise = {
      ...ex,
      id: ex.id || `ex-${crypto.randomUUID().slice(0, 8)}`,
      slug: ex.slug || ex.nameEn.toLowerCase().replace(/[^a-z0-9]+/g, '-'),
      alternativeNames: ex.alternativeNames || [],
      secondaryMuscles: ex.secondaryMuscles || [],
      cuesEn: ex.cuesEn || [],
      cuesAr: ex.cuesAr || [],
      commonMistakesEn: ex.commonMistakesEn || [],
      commonMistakesAr: ex.commonMistakesAr || [],
      contraindications: ex.contraindications || [],
      substitutes: ex.substitutes || [],
      incrementKg: ex.incrementKg || 2.5,
      mediaUrl: ex.mediaUrl || 'https://cdn.athleos.ae/media/exercises/default.mp4',
    };
    store.upsert('exercises', record);
    store.appendAudit({
      actorId: req.auth!.sub,
      actorRole: 'admin',
      action: 'UPSERT_EXERCISE',
      targetType: 'exercise',
      targetId: record.id,
      metadata: { nameEn: record.nameEn },
    });
    return reply.status(201).send({ exercise: record });
  });

  app.post('/v1/admin/foods', { preHandler: [requireAdmin] }, async (req, reply) => {
    const food = req.body as FoodRecord;
    if (!food?.nameEn || !food?.nameAr) {
      return reply.status(400).send({ error: 'nameEn and nameAr are required' });
    }
    const record: FoodRecord = {
      ...food,
      id: food.id || `food-${crypto.randomUUID().slice(0, 8)}`,
      synonyms: food.synonyms || [],
      regionTags: food.regionTags || ['UAE', 'GCC'],
      allergens: food.allergens || [],
      isHalal: food.isHalal ?? true,
      fiberPer100g: food.fiberPer100g === undefined ? null : food.fiberPer100g,
      sodiumMgPer100g: food.sodiumMgPer100g === undefined ? null : food.sodiumMgPer100g,
      verifiedSource: food.verifiedSource || 'gcc_curated',
    };
    store.upsert('foods', record);
    store.appendAudit({
      actorId: req.auth!.sub,
      actorRole: 'admin',
      action: 'UPSERT_FOOD',
      targetType: 'food',
      targetId: record.id,
      metadata: { nameEn: record.nameEn },
    });
    return reply.status(201).send({ food: record });
  });

  app.post('/v1/admin/foods/import', { preHandler: [requireAdmin] }, async (req, reply) => {
    const body = z.object({ foods: z.array(z.any()) }).safeParse(req.body);
    if (!body.success) return reply.status(400).send({ error: 'foods array required' });
    let imported = 0;
    for (const item of body.data.foods) {
      if (!item.nameEn || !item.nameAr) continue;
      store.upsert<FoodRecord>('foods', {
        id: item.id || `food-imp-${crypto.randomUUID().slice(0, 8)}`,
        barcode: item.barcode ?? null,
        nameEn: item.nameEn,
        nameAr: item.nameAr,
        synonyms: item.synonyms ?? [],
        brand: item.brand ?? null,
        regionTags: item.regionTags ?? ['UAE', 'GCC'],
        isHalal: item.isHalal ?? true,
        allergens: item.allergens ?? [],
        preparationState: item.preparationState ?? 'cooked',
        servingSizeG: Number(item.servingSizeG ?? 100),
        servingLabelEn: item.servingLabelEn ?? '100g',
        servingLabelAr: item.servingLabelAr ?? '١٠٠ جم',
        kcalPer100g: Number(item.kcalPer100g ?? 0),
        proteinPer100g: Number(item.proteinPer100g ?? 0),
        carbsPer100g: Number(item.carbsPer100g ?? 0),
        fatPer100g: Number(item.fatPer100g ?? 0),
        fiberPer100g: item.fiberPer100g === undefined ? null : item.fiberPer100g,
        sodiumMgPer100g: item.sodiumMgPer100g === undefined ? null : item.sodiumMgPer100g,
        verifiedSource: item.verifiedSource ?? 'gcc_curated',
      });
      imported += 1;
    }
    store.appendAudit({
      actorId: req.auth!.sub,
      actorRole: 'admin',
      action: 'BULK_IMPORT_FOODS',
      targetType: 'food',
      targetId: 'batch',
      metadata: { imported },
    });
    return { imported };
  });

  app.patch('/v1/admin/config', { preHandler: [requireAdmin] }, async (req) => {
    const current = store.getAdminConfig();
    const patch = (req.body ?? {}) as Partial<typeof current>;
    const updated = {
      ...current,
      ...patch,
      featureFlags: { ...current.featureFlags, ...(patch.featureFlags ?? {}) },
    };
    store.saveAdminConfig(updated);
    store.appendAudit({
      actorId: req.auth!.sub,
      actorRole: 'admin',
      action: 'UPDATE_ADMIN_CONFIG',
      targetType: 'config',
      targetId: 'singleton',
      metadata: { keys: Object.keys(patch) },
    });
    return { config: updated };
  });

  // =========================
  // 8. PUBLIC LAUNCH WAITLIST
  // =========================
  interface WaitlistEntry {
    id: string;
    email: string;
    name: string | null;
    goal: string | null;
    source: string;
    createdAt: string;
  }

  app.get('/v1/waitlist', async () => {
    const entries = store
      .list<WaitlistEntry>('waitlist')
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
    return { count: entries.length, entries };
  });

  app.post('/v1/waitlist', async (req, reply) => {
    const body = z
      .object({
        email: z.string().trim().email(),
        name: z.string().trim().max(80).optional(),
        goal: z.string().trim().max(80).optional(),
        source: z.string().trim().max(60).optional(),
      })
      .safeParse(req.body);
    if (!body.success) return reply.status(400).send({ error: 'Please enter a valid email address.' });

    const normalized = body.data.email.toLowerCase();
    const existing = store.list<WaitlistEntry>('waitlist').find((e) => e.email.toLowerCase() === normalized);
    if (existing) {
      const total = store.list<WaitlistEntry>('waitlist').length;
      return { ok: true, alreadyJoined: true, count: total, entry: existing };
    }

    const entry: WaitlistEntry = {
      id: `wl-${crypto.randomUUID()}`,
      email: normalized,
      name: body.data.name || null,
      goal: body.data.goal || null,
      source: body.data.source || 'landing_page',
      createdAt: new Date().toISOString(),
    };
    store.upsert('waitlist', entry);
    const total = store.list<WaitlistEntry>('waitlist').length;
    return reply.status(201).send({ ok: true, alreadyJoined: false, count: total, entry });
  });

  return { app, store };
}
