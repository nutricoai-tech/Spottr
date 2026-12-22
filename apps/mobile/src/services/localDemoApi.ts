import {
  PROGRAM_LIBRARY,
  SEED_EXERCISES,
  SEED_FOODS,
  calculateEstimated1Rm,
  calculateNutritionTargets,
  computeReadiness,
  convertFoodQuantityToGrams,
  createImmutableMealLogSnapshot,
  evaluateSafetyGuardrail,
  generateProgramFromTemplate,
  generateSevenDayMealPlan,
  generateTrainingProgram,
  parseNaturalFoodInput,
  searchFoodsBilingual,
  type AthleteProfile,
  type CoachMessage,
  type CoachPersonality,
  type FoodUnit,
  type MealLog,
  type MealPlan,
  type NutritionTargets,
  type RecoveryDailyMetric,
  type TrainingProgram,
} from '@athleos/shared';

const STATE_KEY = 'athleos_static_demo_state_v1';

interface DemoState {
  user: { id: string; email: string; ramadanModeEnabled: boolean; locale: 'en' | 'ar' };
  profile: AthleteProfile & { coachName: string; coachAvatar: string; coachPersonality: CoachPersonality };
  targets: NutritionTargets;
  program: TrainingProgram;
  mealPlan: MealPlan;
  mealLogs: MealLog[];
  readiness: RecoveryDailyMetric;
  messages: CoachMessage[];
  memories: Array<{ id: string; category: string; fact: string }>;
  proposals: any[];
  weights: Array<{ date: string; weightKg: number }>;
  prs: Array<{ id: string; exerciseId: string; estimated1RmKg: number }>;
  rewards: {
    xp: number;
    level: number;
    streakDays: number;
    weeklySessionsDone: number;
    weeklySessionsTarget: number;
    refeedBonusAvailable: boolean;
    cheatMealUnlocked: boolean;
    cheatMealClaimed: boolean;
    completedQuestIds: string[];
  };
}

function buildInitialState(name = 'Hamza', email = 'hamza@athleos.ae'): DemoState {
  const userId = 'user-public-demo';
  const profile: DemoState['profile'] = {
    userId,
    displayName: name,
    primaryGoal: 'powerbuilding',
    experienceLevel: 'intermediate',
    age: 26,
    sex: 'male',
    heightCm: 179,
    currentWeightKg: 82,
    targetWeightKg: 85,
    activityLevel: 'moderate',
    trainingDaysPerWeek: 4,
    sessionDurationMin: 60,
    dietType: 'halal',
    allergies: ['peanuts'],
    dislikedFoods: [],
    injuries: [],
    equipmentAccess: ['barbell', 'dumbbell', 'cable', 'machine', 'bench', 'pullup_bar'],
    coachName: 'Coach Marcus',
    coachAvatar: 'avatar-marcus',
    coachPersonality: 'motivational',
    updatedAt: new Date().toISOString(),
  };
  const targets = calculateNutritionTargets(profile);
  const program = generateTrainingProgram(profile, SEED_EXERCISES);
  const mealPlan = generateSevenDayMealPlan(userId, targets, false);
  const readiness = computeReadiness({
    userId,
    date: new Date().toISOString().slice(0, 10),
    source: 'apple_health',
    sleepMinutes: 455,
    restingHr: 55,
    hrvMs: 71,
    steps: 9420,
    subjectiveEnergy: 4,
    subjectiveSoreness: 2,
  });

  const firstMeal = mealPlan.days[0]?.meals[0];
  const initialLogs: MealLog[] = firstMeal
    ? [
        {
          id: 'log-seed-1',
          userId,
          loggedDate: new Date().toISOString().slice(0, 10),
          mealSlot: 'breakfast',
          foodId: null,
          customName: firstMeal.nameEn,
          grams: 350,
          quantity: 1,
          unit: 'serving',
          kcal: firstMeal.kcal,
          proteinG: firstMeal.proteinG,
          carbsG: firstMeal.carbsG,
          fatG: firstMeal.fatG,
          fiberG: firstMeal.fiberG ?? null,
          source: 'plan',
          loggedAt: new Date().toISOString(),
        },
      ]
    : [];

  return {
    user: { id: userId, email, ramadanModeEnabled: false, locale: 'en' },
    profile,
    targets,
    program,
    mealPlan,
    mealLogs: initialLogs,
    readiness,
    messages: [
      {
        id: 'msg-welcome-1',
        userId,
        role: 'assistant',
        content: `Welcome back, ${name}! Your Apple Health readiness is ${readiness.readinessScore}/100 (GREEN) — you're primed to crush ${program.days[0]?.titleEn ?? 'Upper Power'} today. Finish 1 more session this week to unlock your Weekend Cheat Meal Pass!`,
        safetyFlagged: false,
        createdAt: new Date().toISOString(),
      },
    ],
    memories: [
      { id: 'mem-1', category: 'diet', fact: 'Strict Halal, no peanuts' },
      { id: 'mem-2', category: 'training', fact: 'Prefers 4-day powerbuilding splits (60 min)' },
    ],
    proposals: [],
    weights: [
      { date: '2026-12-12', weightKg: 82.6 },
      { date: '2026-12-14', weightKg: 82.3 },
      { date: '2026-12-16', weightKg: 82.1 },
      { date: '2026-12-18', weightKg: 82.0 },
    ],
    prs: [
      { id: 'pr-1', exerciseId: 'ex-barbell-bench', estimated1RmKg: 112.5 },
      { id: 'pr-2', exerciseId: 'ex-back-squat', estimated1RmKg: 147.5 },
      { id: 'pr-3', exerciseId: 'ex-romanian-deadlift', estimated1RmKg: 140 },
    ],
    rewards: {
      xp: 1240,
      level: 4,
      streakDays: 6,
      weeklySessionsDone: 3,
      weeklySessionsTarget: 4,
      refeedBonusAvailable: true,
      cheatMealUnlocked: false,
      cheatMealClaimed: false,
      completedQuestIds: [],
    },
  };
}

function loadState(): DemoState {
  try {
    const raw = localStorage.getItem(STATE_KEY);
    if (raw) return JSON.parse(raw);
  } catch {}
  const init = buildInitialState();
  saveState(init);
  return init;
}

function saveState(state: DemoState) {
  localStorage.setItem(STATE_KEY, JSON.stringify(state));
}

function coachReplyFor(state: DemoState, text: string): { content: string; safetyFlagged: boolean } {
  const safety = evaluateSafetyGuardrail(text);
  if (safety.flagged) {
    return {
      content: `${safety.guidanceEn} Please stop any painful movement immediately and consult a licensed physician or physiotherapist before loading that area.`,
      safetyFlagged: true,
    };
  }
  const p = state.profile.coachPersonality;
  const name = state.profile.displayName;
  const lower = text.toLowerCase();

  if (/cheat\s*meal|reward|bonus/.test(lower)) {
    return {
      content:
        p === 'drill_sergeant'
          ? `You want that Cheat Meal Pass, ${name}? EARN IT! Hit all ${state.rewards.weeklySessionsTarget} weekly sessions with zero skipped days and I'll unlock your +600 kcal Weekend Cheat Meal Pass on Home!`
          : `You're at ${state.rewards.weeklySessionsDone}/${state.rewards.weeklySessionsTarget} workouts this week, ${name}! Finish 1 more session to unlock your Weekend Cheat Meal Pass (+600 kcal) — plus your +250 kcal Refeed Bonus is ready to claim on Home.`,
      safetyFlagged: false,
    };
  }
  if (/lazy|skip|tired/.test(lower)) {
    return {
      content:
        p === 'drill_sergeant'
          ? `NO EXCUSES, ${name}! Nobody builds a championship physique waiting to "feel motivated." Lace up, hit the 30-minute Blitz in Train, and bank your streak!`
          : `Totally hear you, ${name} — low-energy days happen. Don't skip completely: tap "30m" on Home for a fast high-ROI session so you keep your ${state.rewards.streakDays}-day streak alive without burning out.`,
      safetyFlagged: false,
    };
  }
  return {
    content:
      p === 'drill_sergeant'
        ? `LOCK IN, ${name}! Your readiness is ${state.readiness.readinessScore}/100 and you have ${state.targets.proteinG}g protein on the board. Execute ${state.program.days[0]?.titleEn} today and report back!`
        : `Got you, ${name}! Based on your ${state.readiness.readinessScore}/100 readiness and ${state.targets.caloriesKcal} kcal plan, focus on hitting your main compound lifts cleanly and prioritizing ${state.targets.proteinG}g protein today.`,
    safetyFlagged: false,
  };
}

export async function handleLocalDemoApi<T = any>(path: string, options: RequestInit = {}): Promise<T> {
  const method = (options.method || 'GET').toUpperCase();
  const body = options.body ? JSON.parse(String(options.body)) : {};
  const [cleanPath, queryStr] = path.split('?');
  const params = new URLSearchParams(queryStr || '');
  const state = loadState();

  // Auth
  if (cleanPath === '/v1/auth/login') {
    return { token: 'demo-public-jwt', user: state.user, needsOnboarding: false } as T;
  }
  if (cleanPath === '/v1/auth/signup') {
    const fresh = buildInitialState(body.email?.split('@')[0] || 'Athlete', body.email || 'athlete@athleos.ae');
    saveState(fresh);
    return { token: 'demo-public-jwt', user: fresh.user, needsOnboarding: true } as T;
  }

  // Onboarding
  if (cleanPath === '/v1/onboarding/complete' && method === 'POST') {
    const updatedProfile: DemoState['profile'] = {
      ...state.profile,
      ...body,
      updatedAt: new Date().toISOString(),
    };
    const targets = calculateNutritionTargets(updatedProfile);
    const program = generateTrainingProgram(updatedProfile, SEED_EXERCISES);
    const mealPlan = generateSevenDayMealPlan(state.user.id, targets, Boolean(body.ramadanModeEnabled));
    state.profile = updatedProfile;
    state.targets = targets;
    state.program = program;
    state.mealPlan = mealPlan;
    state.user.ramadanModeEnabled = Boolean(body.ramadanModeEnabled);
    saveState(state);
    return { profile: updatedProfile, targets, program } as T;
  }

  // Preferences
  if (cleanPath === '/v1/users/preferences' && method === 'PATCH') {
    if (typeof body.ramadanModeEnabled === 'boolean') {
      state.user.ramadanModeEnabled = body.ramadanModeEnabled;
      state.mealPlan = generateSevenDayMealPlan(state.user.id, state.targets, state.user.ramadanModeEnabled);
    }
    saveState(state);
    return { user: state.user } as T;
  }

  // Dashboard
  if (cleanPath === '/v1/dashboard/today') {
    const consumed = state.mealLogs.reduce(
      (acc, l) => ({
        kcal: acc.kcal + Math.round(l.kcal),
        proteinG: +(acc.proteinG + l.proteinG).toFixed(1),
        carbsG: +(acc.carbsG + l.carbsG).toFixed(1),
        fatG: +(acc.fatG + l.fatG).toFixed(1),
      }),
      { kcal: 0, proteinG: 0, carbsG: 0, fatG: 0 },
    );
    return {
      user: state.user,
      profile: state.profile,
      readiness: state.readiness,
      targets: state.targets,
      consumed,
      todayWorkout: state.program.days[0],
      nextMeal: state.mealPlan.days[0]?.meals[1] || state.mealPlan.days[0]?.meals[0],
      rewards: state.rewards,
      briefingEn: `${state.profile.coachName}: Readiness ${state.readiness.readinessScore}/100. Hit ${state.program.days[0]?.titleEn} today — ${state.rewards.weeklySessionsTarget - state.rewards.weeklySessionsDone <= 0 ? 'your Cheat Meal Pass is UNLOCKED!' : '1 workout away from unlocking your Weekend Cheat Meal Pass!'}`,
    } as T;
  }

  // Rewards
  if (cleanPath === '/v1/rewards/claim' && method === 'POST') {
    if (body.type === 'refeed_250' && state.rewards.refeedBonusAvailable) {
      state.rewards.refeedBonusAvailable = false;
      state.targets.caloriesKcal += 250;
      state.targets.carbsG += 50;
      state.targets.proteinG += 12;
      state.rewards.xp += 150;
    } else if (body.type === 'cheat_meal_pass' && state.rewards.cheatMealUnlocked) {
      state.rewards.cheatMealClaimed = true;
      state.targets.caloriesKcal += 600;
      state.rewards.xp += 300;
    } else if (body.type === 'daily_quest' && body.questId && !state.rewards.completedQuestIds.includes(body.questId)) {
      state.rewards.completedQuestIds.push(body.questId);
      state.rewards.xp += 100;
    }
    state.rewards.level = Math.floor(state.rewards.xp / 350) + 1;
    saveState(state);
    return { rewards: state.rewards, targets: state.targets } as T;
  }

  // Programs & Workouts
  if (cleanPath === '/v1/programs/active') {
    return { program: state.program } as T;
  }
  if (cleanPath === '/v1/programs/library') {
    return { programs: PROGRAM_LIBRARY } as T;
  }
  if (cleanPath === '/v1/programs/select' && method === 'POST') {
    const nextProg = generateProgramFromTemplate(state.user.id, body.templateId, SEED_EXERCISES);
    if (nextProg) {
      state.program = nextProg;
      saveState(state);
    }
    return { program: state.program } as T;
  }
  if (cleanPath === '/v1/workouts/sync' && method === 'POST') {
    const sessions = body.sessions || [];
    state.rewards.weeklySessionsDone = Math.min(state.rewards.weeklySessionsTarget, state.rewards.weeklySessionsDone + sessions.length);
    if (state.rewards.weeklySessionsDone >= state.rewards.weeklySessionsTarget) {
      state.rewards.cheatMealUnlocked = true;
    }
    state.rewards.xp += 180 * sessions.length;
    for (const s of sessions) {
      for (const set of s.sets || []) {
        if (set.weightKg > 0 && set.reps > 0) {
          const e1rm = calculateEstimated1Rm(set.weightKg, set.reps);
          const existing = state.prs.find((p) => p.exerciseId === set.exerciseId);
          if (!existing || e1rm > existing.estimated1RmKg) {
            state.prs = [
              { id: `pr-${Date.now()}`, exerciseId: set.exerciseId, estimated1RmKg: e1rm },
              ...state.prs.filter((p) => p.exerciseId !== set.exerciseId),
            ];
          }
        }
      }
    }
    saveState(state);
    return { syncedCount: sessions.length } as T;
  }

  // Nutrition
  if (cleanPath === '/v1/nutrition/today') {
    const totals = state.mealLogs.reduce(
      (acc, l) => ({
        kcal: acc.kcal + Math.round(l.kcal),
        proteinG: +(acc.proteinG + l.proteinG).toFixed(1),
        carbsG: +(acc.carbsG + l.carbsG).toFixed(1),
        fatG: +(acc.fatG + l.fatG).toFixed(1),
      }),
      { kcal: 0, proteinG: 0, carbsG: 0, fatG: 0 },
    );
    return {
      targets: state.targets,
      mealPlan: state.mealPlan,
      logs: state.mealLogs,
      totals,
    } as T;
  }
  if (cleanPath === '/v1/foods/search') {
    const q = params.get('q') || '';
    const barcode = (params.get('barcode') || '').trim();
    if (barcode) {
      const localMatches = SEED_FOODS.filter((f) => f.barcode === barcode);
      if (localMatches.length > 0) return { foods: localMatches } as T;
      if (/^\d{6,14}$/.test(barcode)) {
        try {
          const resp = await fetch(`https://world.openfoodfacts.org/api/v2/product/${encodeURIComponent(barcode)}.json`);
          if (resp.ok) {
            const data: any = await resp.json();
            const p = data?.product;
            const n = p?.nutriments;
            if (data?.status === 1 && p && n) {
              const kcal = Number(n['energy-kcal_100g'] ?? (n['energy_100g'] ? Number(n['energy_100g']) / 4.184 : 0));
              const servingQty = Number(p.serving_quantity) || 100;
              return {
                foods: [
                  {
                    id: `food-off-${barcode}`,
                    barcode,
                    nameEn: String(p.product_name_en || p.product_name || `Scanned Product (${barcode})`).trim(),
                    nameAr: String(p.product_name_ar || p.product_name || `منتج ممسوح (${barcode})`).trim(),
                    synonyms: [barcode],
                    brand: p.brands ? String(p.brands).split(',')[0].trim() : null,
                    regionTags: ['GLOBAL'],
                    isHalal: true,
                    allergens: [],
                    preparationState: 'ready',
                    servingSizeG: servingQty > 0 ? servingQty : 100,
                    servingLabelEn: p.serving_size ? String(p.serving_size) : `1 serving (${servingQty}g)`,
                    servingLabelAr: `حصة واحدة (${servingQty} جم)`,
                    kcalPer100g: Math.max(0, Math.round(kcal || 0)),
                    proteinPer100g: Number((Number(n.proteins_100g) || 0).toFixed(1)),
                    carbsPer100g: Number((Number(n.carbs_100g) || 0).toFixed(1)),
                    fatPer100g: Number((Number(n.fat_100g) || 0).toFixed(1)),
                    fiberPer100g: n.fiber_100g !== undefined ? Number(Number(n.fiber_100g).toFixed(1)) : null,
                    sodiumMgPer100g: n.sodium_100g !== undefined ? Math.round(Number(n.sodium_100g) * 1000) : null,
                    verifiedSource: 'brand_verified',
                  },
                ],
              } as T;
            }
          }
        } catch {
          // ignore network errors
        }
      }
      return { foods: [] } as T;
    }
    return {
      foods: q
        ? searchFoodsBilingual(q, {
            foods: SEED_FOODS,
            halalOnly: state.profile.dietType === 'halal',
            excludeAllergens: state.profile.allergies,
          })
        : SEED_FOODS.filter((f) => f.isHalal).slice(0, 25),
    } as T;
  }
  if (cleanPath === '/v1/meal-logs' && method === 'POST') {
    const today = new Date().toISOString().slice(0, 10);
    const mealSlot = body.mealSlot || body.slot || 'lunch';
    if (body.customName && body.customKcal !== undefined) {
      const unit: FoodUnit = body.unit || 'g';
      const resolvedGrams =
        body.quantity !== undefined && body.unit !== undefined
          ? convertFoodQuantityToGrams(Number(body.quantity), unit, 100)
          : Number(body.grams || 100);
      const log: MealLog = {
        id: `log-${Date.now()}`,
        userId: state.user.id,
        loggedDate: today,
        mealSlot,
        foodId: body.foodId ?? null,
        customName: body.customName,
        grams: resolvedGrams,
        quantity: body.quantity !== undefined ? Number(body.quantity) : resolvedGrams,
        unit,
        kcal: Math.round(Number(body.customKcal)),
        proteinG: Number(Number(body.customProteinG || 0).toFixed(1)),
        carbsG: Number(Number(body.customCarbsG || 0).toFixed(1)),
        fatG: Number(Number(body.customFatG || 0).toFixed(1)),
        fiberG: null,
        source: body.source || 'search',
        loggedAt: new Date().toISOString(),
      };
      state.mealLogs = [log, ...state.mealLogs];
      saveState(state);
      return { log } as T;
    }

    let food = body.foodId ? SEED_FOODS.find((f) => f.id === body.foodId) : undefined;
    let grams = Number(body.grams || 200);
    let quantity: number | undefined = body.quantity !== undefined ? Number(body.quantity) : undefined;
    let unit: FoodUnit | undefined = body.unit;

    if (food && quantity !== undefined && unit !== undefined) {
      grams = convertFoodQuantityToGrams(quantity, unit, food.servingSizeG);
    } else if (!food && body.naturalText) {
      const parsed = parseNaturalFoodInput(String(body.naturalText));
      const matches = searchFoodsBilingual(parsed.foodQuery, {
        foods: SEED_FOODS,
        halalOnly: state.profile.dietType === 'halal',
        excludeAllergens: state.profile.allergies,
      });
      food = matches[0] ?? SEED_FOODS[0];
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

    const resolvedFood = food ?? SEED_FOODS[0];
    const log = createImmutableMealLogSnapshot({
      id: `log-${Date.now()}`,
      userId: state.user.id,
      loggedDate: today,
      mealSlot,
      food: resolvedFood,
      grams,
      quantity: quantity ?? grams,
      unit: unit ?? 'g',
      source: body.naturalText ? 'ai_text' : body.source || 'search',
    });
    state.mealLogs = [log, ...state.mealLogs];
    saveState(state);
    return { log, matchedFood: resolvedFood } as T;
  }
  if (cleanPath.startsWith('/v1/meal-logs/') && method === 'PATCH') {
    const id = cleanPath.replace('/v1/meal-logs/', '');
    const existing = state.mealLogs.find((l) => l.id === id);
    if (!existing) throw new Error('Meal log not found');
    const qty = Number(body.quantity || 1);
    const unit: FoodUnit = body.unit || 'g';
    const linkedFood = existing.foodId ? SEED_FOODS.find((f) => f.id === existing.foodId) : undefined;
    const newGrams = convertFoodQuantityToGrams(qty, unit, linkedFood?.servingSizeG ?? existing.grams ?? 100);
    let updated: MealLog;
    if (linkedFood) {
      const factor = newGrams / 100;
      updated = {
        ...existing,
        grams: newGrams,
        quantity: qty,
        unit,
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
        quantity: qty,
        unit,
        kcal: Math.round(existing.kcal * ratio),
        proteinG: Number((existing.proteinG * ratio).toFixed(1)),
        carbsG: Number((existing.carbsG * ratio).toFixed(1)),
        fatG: Number((existing.fatG * ratio).toFixed(1)),
        fiberG: existing.fiberG === null ? null : Number((existing.fiberG * ratio).toFixed(1)),
      };
    }
    state.mealLogs = state.mealLogs.map((l) => (l.id === id ? updated : l));
    saveState(state);
    return { log: updated } as T;
  }
  if (cleanPath.startsWith('/v1/meal-logs/') && method === 'DELETE') {
    const id = cleanPath.replace('/v1/meal-logs/', '');
    state.mealLogs = state.mealLogs.filter((l) => l.id !== id);
    saveState(state);
    return { deleted: true } as T;
  }
  if (cleanPath === '/v1/meal-plans/swap-meal' && method === 'POST') {
    const day = state.mealPlan.days[0];
    if (day) {
      day.meals = day.meals.map((m) =>
        m.id === body.mealId
          ? {
              ...m,
              mode: body.mode || m.mode,
              ...(body.replacement ? body.replacement : {}),
            }
          : m,
      );
      saveState(state);
    }
    return { mealPlan: state.mealPlan } as T;
  }

  // Recovery
  if (cleanPath === '/v1/recovery/sync' && method === 'POST') {
    state.readiness = computeReadiness({
      userId: state.user.id,
      date: new Date().toISOString().slice(0, 10),
      source: body.source || 'apple_health',
      sleepMinutes: body.sleepMinutes ?? 450,
      restingHr: body.restingHr ?? 56,
      hrvMs: body.hrvMs ?? 68,
      steps: body.steps ?? 9100,
      subjectiveEnergy: body.subjectiveEnergy ?? 4,
      subjectiveSoreness: body.subjectiveSoreness ?? 2,
    });
    saveState(state);
    return { readiness: state.readiness } as T;
  }

  // Coach
  if (cleanPath === '/v1/coach/messages') {
    return {
      messages: state.messages,
      memories: state.memories,
      proposals: state.proposals,
      persona: {
        coachName: state.profile.coachName,
        coachAvatar: state.profile.coachAvatar,
        coachPersonality: state.profile.coachPersonality,
      },
    } as T;
  }
  if (cleanPath === '/v1/coach/persona' && method === 'PATCH') {
    if (body.coachName) state.profile.coachName = body.coachName;
    if (body.coachAvatar) state.profile.coachAvatar = body.coachAvatar;
    if (body.coachPersonality) state.profile.coachPersonality = body.coachPersonality;
    saveState(state);
    return { persona: state.profile } as T;
  }
  if (cleanPath === '/v1/coach/chat' && method === 'POST') {
    const userMsg: CoachMessage = {
      id: `m-u-${Date.now()}`,
      userId: state.user.id,
      role: 'user',
      content: body.message,
      safetyFlagged: false,
      createdAt: new Date().toISOString(),
    };
    const reply = coachReplyFor(state, body.message || '');
    const coachMsg: CoachMessage = {
      id: `m-a-${Date.now() + 1}`,
      userId: state.user.id,
      role: 'assistant',
      content: reply.content,
      safetyFlagged: reply.safetyFlagged,
      createdAt: new Date().toISOString(),
    };
    state.messages = [...state.messages, userMsg, coachMsg];
    saveState(state);
    return { message: coachMsg } as T;
  }
  if (cleanPath.startsWith('/v1/coach/memories/') && method === 'DELETE') {
    const id = cleanPath.replace('/v1/coach/memories/', '');
    state.memories = state.memories.filter((m) => m.id !== id);
    saveState(state);
    return { deleted: true } as T;
  }

  // Progress
  if (cleanPath === '/v1/progress/overview') {
    return { consistencyScore: 88, weights: state.weights, prs: state.prs } as T;
  }
  if (cleanPath === '/v1/measurements' && method === 'POST') {
    state.weights = [...state.weights, { date: new Date().toISOString().slice(0, 10), weightKg: Number(body.weightKg) }];
    saveState(state);
    return { weights: state.weights } as T;
  }
  if (cleanPath === '/v1/checkins/weekly' && method === 'POST') {
    return {
      checkIn: {
        id: `ci-${Date.now()}`,
        recommendedCalorieDelta: 120,
        status: 'pending_approval',
        rationaleEn: 'Adherence 88% (≥80% gate passed) with steady trend weight — proposing +120 kcal/day to fuel lean mass progression.',
      },
    } as T;
  }
  if (cleanPath.includes('/approve') && method === 'POST') {
    state.targets.caloriesKcal += 120;
    saveState(state);
    return { approved: true } as T;
  }
  if (cleanPath === '/v1/users/export') {
    return state as unknown as T;
  }

  return {} as T;
}
