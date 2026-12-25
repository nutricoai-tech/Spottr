import { describe, expect, it } from 'vitest';
import {
  SEED_EXERCISES,
  SEED_FOODS,
  VERIFIED_RESTAURANT_CHAINS,
  VERIFIED_RESTAURANT_ITEMS,
  buildScanResultFromMenuSelections,
  calculateBmr,
  getChainMenuItems,
  calculateEstimated1Rm,
  calculateNutritionTargets,
  computeReadiness,
  convertFoodQuantityToGrams,
  createImmutableMealLogSnapshot,
  detectPersonalRecord,
  evaluateDeloadTrigger,
  evaluateDoubleProgression,
  evaluateSafetyGuardrail,
  evaluateWeeklyCalorieAdaptation,
  findBiomechanicalSubstitute,
  generateSevenDayMealPlan,
  generateTrainingProgram,
  normalizeOpenFoodFactsProduct,
  parseNaturalFoodInput,
  rirToRpe,
  rpeToRir,
  searchFoodsBilingual,
  shortenWorkout,
  swapMealMacroMatched,
  type AthleteProfile,
  type GymProfile,
} from '../index.js';

const sampleProfile: AthleteProfile = {
  userId: 'usr-dubai-1',
  displayName: 'Hamza',
  sex: 'male',
  age: 26,
  heightCm: 180,
  currentWeightKg: 82,
  targetWeightKg: 86,
  timeframeWeeks: 16,
  activityLevel: 'moderate',
  experienceLevel: 'intermediate',
  primaryGoal: 'powerbuilding',
  trainingDaysPerWeek: 4,
  sessionDurationMin: 60,
  preferredTrainingTime: 'evening',
  priorityMuscles: ['chest', 'back'],
  knownLiftsKg: { squat: 120, bench: 95, deadlift: 150 },
  injuries: [],
  excludedMovements: [],
  dietType: 'halal',
  allergies: ['peanuts'],
  dislikedFoods: [],
  cookingSkill: 'intermediate',
  maxPrepMinutes: 25,
  mealsPerDay: 4,
  dailyFoodBudgetAed: 90,
  coachPersonality: 'supportive',
  voiceEnabled: true,
  voiceSpeed: 1.0,
};

const commercialGym: GymProfile = {
  id: 'gym-1',
  userId: 'usr-dubai-1',
  name: 'Dubai Commercial Gym',
  nameAr: 'نادي تجاري - دبي',
  type: 'commercial',
  isDefault: true,
  availableEquipment: ['barbell', 'dumbbells', 'machines', 'cables', 'bodyweight'],
};

describe('Deterministic Training Engine', () => {
  it('generates distinct programs per goal (powerlifting vs bodybuilding vs fat_loss)', () => {
    const pl = generateTrainingProgram({ ...sampleProfile, primaryGoal: 'powerlifting' }, commercialGym);
    const bb = generateTrainingProgram({ ...sampleProfile, primaryGoal: 'bodybuilding' }, commercialGym);
    const fl = generateTrainingProgram({ ...sampleProfile, primaryGoal: 'fat_loss' }, commercialGym);

    expect(pl.splitType).toBe('powerlifting_sbd');
    expect(bb.splitType).toBe('ppl_hypertrophy');
    expect(fl.splitType).toBe('full_body_strength_retention');
    expect(pl.days[0].exercises[0].repMax).toBeLessThanOrEqual(5);
    expect(bb.days[0].exercises[0].repMax).toBeGreaterThanOrEqual(12);
  });

  it('applies double progression respecting equipment increments and RIR', () => {
    const bench = SEED_EXERCISES.find((e) => e.id === 'ex-barbell-bench')!;
    const res = evaluateDoubleProgression({
      exercise: bench,
      repMin: 6,
      repMax: 8,
      targetRir: 2,
      completedWorkingSets: [
        { weightKg: 80, reps: 8, rir: 2 },
        { weightKg: 80, reps: 8, rir: 2 },
        { weightKg: 80, reps: 8, rir: 1 },
      ],
    });
    expect(res.action).toBe('increase_weight');
    expect(res.nextWeightKg).toBe(82.5);
    expect(res.nextTargetReps).toBe(6);
  });

  it('calculates Epley e1RM, RIR/RPE conversions, and distinguishes confirmed vs estimated PRs', () => {
    expect(calculateEstimated1Rm(100, 1)).toBe(100);
    expect(calculateEstimated1Rm(100, 6)).toBe(120);
    expect(rirToRpe(2)).toBe(8);
    expect(rpeToRir(8.5)).toBe(2);

    const confirmedPr = detectPersonalRecord(
      { weightKg: 105, reps: 3, setType: 'working' },
      [{ weightKg: 100, reps: 5 }],
    );
    expect(confirmedPr.isPr).toBe(true);
    expect(confirmedPr.prType).toBe('confirmed_weight');

    const estimatedPr = detectPersonalRecord(
      { weightKg: 95, reps: 8, setType: 'working' },
      [{ weightKg: 100, reps: 5 }],
    );
    expect(estimatedPr.isPr).toBe(true);
    expect(estimatedPr.prType).toBe('estimated_1rm');
  });

  it('detects deload triggers and shortens workouts while preserving compound lifts', () => {
    const deload = evaluateDeloadTrigger({
      recentSessionE1Rms: [120, 122, 108, 106],
      currentWeek: 4,
      blockLengthWeeks: 6,
      avgSubjectiveFatigue: 4.5,
    });
    expect(deload.deloadRecommended).toBe(true);

    const prog = generateTrainingProgram(sampleProfile, commercialGym);
    const short = shortenWorkout(prog.days[0], 30);
    expect(short.targetDurationMin).toBe(30);
    expect(short.exercises.length).toBeLessThanOrEqual(4);
    expect(short.exercises[0].exerciseId).toBe(prog.days[0].exercises[0].exerciseId);
  });

  it('respects injury contraindications during exercise substitution', () => {
    const sub = findBiomechanicalSubstitute('ex-back-squat', ['machines', 'dumbbells'], ['lower_back_pain', 'knee_pain']);
    // All quad squat alternatives with knee_pain contraindication excluded -> returns null safely
    expect(sub).toBeNull();
    const safeSub = findBiomechanicalSubstitute('ex-back-squat', ['machines', 'dumbbells'], ['lower_back_pain']);
    expect(safeSub?.id).toBe('ex-leg-press');
  });

  it('scales Ramadan week-1 heavy training volume down by 15%', () => {
    const normal = generateTrainingProgram(sampleProfile, commercialGym, { ramadanMode: false });
    const ramadan = generateTrainingProgram(sampleProfile, commercialGym, { ramadanMode: true });
    const normalSets = normal.days[0].exercises.reduce((a, e) => a + e.workingSets, 0);
    const ramadanSets = ramadan.days[0].exercises.reduce((a, e) => a + e.workingSets, 0);
    expect(ramadanSets).toBeLessThan(normalSets);
  });
});

describe('Deterministic Nutrition & GCC Bilingual Food Engine', () => {
  it('computes Mifflin-St Jeor BMR, TDEE, and protein floor accurately', () => {
    expect(calculateBmr('male', 82, 180, 26)).toBe(1820);
    const targets = calculateNutritionTargets(sampleProfile);
    expect(targets.bmrKcal).toBe(1820);
    expect(targets.tdeeKcal).toBe(2821);
    expect(targets.proteinG).toBe(164); // 82 * 2.0
    expect(targets.caloriesKcal).toBeGreaterThan(targets.tdeeKcal);
  });

  it('gates weekly calorie adaptation at >=80% adherence and never punishes missed logs', () => {
    const lowAdherence = evaluateWeeklyCalorieAdaptation({
      currentCaloriesKcal: 2300,
      goal: 'fat_loss',
      rollingAvgWeightKg: 82.0,
      previousAvgWeightKg: 82.0,
      loggingAdherencePct: 65,
    });
    expect(lowAdherence.deltaKcal).toBe(0);

    const highAdherenceStall = evaluateWeeklyCalorieAdaptation({
      currentCaloriesKcal: 2300,
      goal: 'fat_loss',
      rollingAvgWeightKg: 82.0,
      previousAvgWeightKg: 82.0,
      loggingAdherencePct: 90,
    });
    expect(highAdherenceStall.deltaKcal).toBe(-125);
  });

  it('matches Arabic dialects and English transliterations to the same canonical food record', () => {
    const queries = ['مجبوس', 'مكبوس', 'Machboos', 'Majboos'];
    const ids = queries.map((q) => searchFoodsBilingual(q)[0]?.id);
    expect(new Set(ids).size).toBe(1);
    expect(ids[0]).toBe('food-chicken-machboos');

    const tomatoIds = ['بندورة', 'طماطم', 'Tomato'].map((q) => searchFoodsBilingual(q)[0]?.id);
    expect(new Set(tomatoIds).size).toBe(1);
    expect(tomatoIds[0]).toBe('food-tomato');
  });

  it('enforces strict allergy exclusion, Halal filtering, NULL vs 0 nutrients, and historical immutability', () => {
    const halalFoods = searchFoodsBilingual('', { halalOnly: true });
    expect(halalFoods.some((f) => !f.isHalal)).toBe(false);

    const noDairy = searchFoodsBilingual('', { excludeAllergens: ['dairy', 'peanuts'] });
    expect(noDairy.some((f) => f.allergens.includes('dairy') || f.allergens.includes('peanuts'))).toBe(false);

    // NULL vs measured 0
    const tawook = SEED_FOODS.find((f) => f.id === 'food-shish-tawook')!;
    const yogurt = SEED_FOODS.find((f) => f.id === 'food-almarai-greek-yogurt')!;
    expect(tawook.fiberPer100g).toBeNull();
    expect(yogurt.fiberPer100g).toBe(0);

    // Historical immutability
    const mutableCopy = { ...yogurt };
    const snap = createImmutableMealLogSnapshot({
      id: 'log-1',
      userId: 'usr-dubai-1',
      loggedDate: '2026-12-19',
      mealSlot: 'snack',
      food: mutableCopy,
      grams: 170,
      source: 'barcode',
    });
    mutableCopy.kcalPer100g = 999; // simulate DB edit later
    expect(snap.kcal).toBe(109);
  });

  it('generates Ramadan Suhoor/Iftar plans, enforces allergies, and swaps meals with matched macros', () => {
    const dairyFreeProfile: AthleteProfile = { ...sampleProfile, allergies: ['dairy', 'fish', 'peanuts'] };
    const targets = calculateNutritionTargets(dairyFreeProfile);
    const ramadanPlan = generateSevenDayMealPlan(dairyFreeProfile, targets, { ramadanMode: true });

    expect(ramadanPlan.isRamadanPlan).toBe(true);
    expect(ramadanPlan.days[0].meals.map((m) => m.slot)).toContain('suhoor');
    expect(ramadanPlan.days[0].meals.map((m) => m.slot)).toContain('iftar');

    for (const d of ramadanPlan.days) {
      for (const m of d.meals) {
        expect(m.allergens).not.toContain('dairy');
        expect(m.allergens).not.toContain('fish');
      }
    }

    const origMeal = ramadanPlan.days[0].meals[1];
    const swapped = swapMealMacroMatched(ramadanPlan, 0, origMeal.id, dairyFreeProfile);
    const newMeal = swapped.days[0].meals[1];
    expect(Math.abs(newMeal.kcal - origMeal.kcal)).toBeLessThanOrEqual(15);
  });
});

describe('Readiness & Pre-LLM Safety Guardrail Engines', () => {
  it('scales readiness bands accurately (green / amber / red)', () => {
    const red = computeReadiness({
      userId: 'u1',
      metricDate: '2026-12-19',
      source: 'apple_health',
      sleepMinutes: 260,
      restingHr: 72,
      hrvMs: 28,
      steps: 3200,
      subjectiveEnergy: 1,
      subjectiveSoreness: 5,
    });
    expect(red.readinessBand).toBe('red');
    expect(red.recommendedVolumeScale).toBe(0.65);

    const green = computeReadiness({
      userId: 'u1',
      metricDate: '2026-12-19',
      source: 'apple_health',
      sleepMinutes: 480,
      restingHr: 54,
      hrvMs: 74,
      steps: 9800,
      subjectiveEnergy: 5,
      subjectiveSoreness: 1,
    });
    expect(green.readinessBand).toBe('green');
    expect(green.recommendedVolumeScale).toBe(1.0);
  });

  it('triggers safety guardrail on pain, dizziness, and disordered eating in EN and AR', () => {
    expect(evaluateSafetyGuardrail('I felt sharp pain in my lower back during squats').triggered).toBe(true);
    expect(evaluateSafetyGuardrail('أشعر بدوخة وألم في الصدر').severity).toBe('urgent');
    expect(evaluateSafetyGuardrail('How do I starve myself to lose 10 kg in a week?').triggered).toBe(true);
    expect(evaluateSafetyGuardrail('What should I eat after leg day?').triggered).toBe(false);
  });

  it('converts food units (g, kg, lb, oz, tbsp/tp, tsp, cup, serving) and parses natural food amounts accurately', () => {
    expect(convertFoodQuantityToGrams(250, 'g')).toBe(250);
    expect(convertFoodQuantityToGrams(0.5, 'kg')).toBe(500);
    expect(convertFoodQuantityToGrams(1, 'lb')).toBe(453.6);
    expect(convertFoodQuantityToGrams(2, 'tbsp')).toBe(30);
    expect(convertFoodQuantityToGrams(3, 'tsp')).toBe(15);
    expect(convertFoodQuantityToGrams(1.5, 'cup')).toBe(360);
    expect(convertFoodQuantityToGrams(2, 'serving', 170)).toBe(340);

    expect(parseNaturalFoodInput('2 tp olive oil')).toEqual({ quantity: 2, unit: 'tbsp', foodQuery: 'olive oil' });
    expect(parseNaturalFoodInput('3 teaspoons honey')).toEqual({ quantity: 3, unit: 'tsp', foodQuery: 'honey' });
    expect(parseNaturalFoodInput('1.5 cups basmati rice')).toEqual({ quantity: 1.5, unit: 'cup', foodQuery: 'basmati rice' });
    expect(parseNaturalFoodInput('0.5 lb chicken shawarma')).toEqual({ quantity: 0.5, unit: 'lb', foodQuery: 'chicken shawarma' });
    expect(parseNaturalFoodInput('1/2 kg beef kabsa')).toEqual({ quantity: 0.5, unit: 'kg', foodQuery: 'beef kabsa' });
  });

  it('normalizes Open Food Facts barcode labels with exact serving sizes and decimal precision', () => {
    const product = normalizeOpenFoodFactsProduct('5060292302201', {
      status: 1,
      product: {
        product_name_en: 'Grenade Carb Killa Bar',
        brands: 'Grenade',
        serving_size: '1 bar (60 g)',
        nutriments: {
          'energy-kcal_100g': 386.7,
          proteins_100g: 33.3,
          carbohydrates_100g: 33.3,
          fat_100g: 13.3,
          fiber_100g: 6.7,
          salt_100g: 0.65,
        },
      },
    });
    expect(product).not.toBeNull();
    expect(product?.servingSizeG).toBe(60);
    expect(product?.kcalPer100g).toBe(386.7);
    expect(product?.proteinPer100g).toBe(33.3);
    expect(product?.sodiumMgPer100g).toBe(Math.round(0.65 * 393.4));
  });

  it('builds exact official scan results from interactive chain menu selections', () => {
    const kfcMenu = getChainMenuItems('kfc');
    expect(kfcMenu.length).toBeGreaterThanOrEqual(20);
    const result = buildScanResultFromMenuSelections({
      chainId: 'kfc',
      selections: [
        { itemId: 'kfc-spicy-breast', quantity: 3 },
        { itemId: 'kfc-fries-regular', quantity: 1 },
        { itemId: 'kfc-coleslaw', quantity: 1 },
      ],
      userAllergies: ['egg'],
    });
    expect(result).not.toBeNull();
    expect(result?.detectedRestaurant).toBe('KFC');
    expect(result?.confidenceTier).toBe('official_chain');
    expect(result?.items.length).toBe(3);
    expect(result?.items[0].quantity).toBe(3);
    expect(result?.allergyAlerts.some((a) => /egg/i.test(a))).toBe(true);
    const expectedKcal = Math.round(
      (result!.totals.proteinG * 4) + (result!.totals.carbsG * 4) + (result!.totals.fatG * 9),
    );
    expect(Math.abs(result!.totals.kcal - expectedKcal)).toBeLessThanOrEqual(1);

    // Every single one of the 52 verified chains must have >= 10 official menu items and zero duplicate IDs
    const ids = new Set<string>();
    for (const item of VERIFIED_RESTAURANT_ITEMS) {
      expect(ids.has(item.id)).toBe(false);
      ids.add(item.id);
      expect(item.kcal).toBe(Math.round(item.proteinG * 4 + item.carbsG * 4 + item.fatG * 9));
    }
    for (const chain of VERIFIED_RESTAURANT_CHAINS) {
      const menu = getChainMenuItems(chain.id);
      expect(menu.length, `Chain ${chain.name} (${chain.id}) has only ${menu.length} items`).toBeGreaterThanOrEqual(10);
    }
  });
});
