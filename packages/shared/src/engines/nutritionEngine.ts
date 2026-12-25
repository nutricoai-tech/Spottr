import { SEED_FOODS } from '../data/foods.js';
import type {
  ActivityLevel,
  AthleteProfile,
  FoodRecord,
  FoodUnit,
  GroceryItem,
  MealLog,
  MealPlan,
  MealPlanDay,
  MealSlot,
  NutritionTargets,
  PlannedMeal,
} from '../types/index.js';

export const FOOD_UNIT_OPTIONS: Array<{
  unit: FoodUnit;
  label: string;
  shortLabel: string;
  gramsPerUnit: number | null;
}> = [
  { unit: 'g', label: 'Grams (g)', shortLabel: 'g', gramsPerUnit: 1 },
  { unit: 'kg', label: 'Kilograms (kg)', shortLabel: 'kg', gramsPerUnit: 1000 },
  { unit: 'lb', label: 'Pounds (lb)', shortLabel: 'lb', gramsPerUnit: 453.592 },
  { unit: 'oz', label: 'Ounces (oz)', shortLabel: 'oz', gramsPerUnit: 28.3495 },
  { unit: 'tbsp', label: 'Tablespoon (tbsp / tp)', shortLabel: 'tbsp', gramsPerUnit: 15 },
  { unit: 'tsp', label: 'Teaspoon (tsp)', shortLabel: 'tsp', gramsPerUnit: 5 },
  { unit: 'cup', label: 'Cups (cup)', shortLabel: 'cup', gramsPerUnit: 240 },
  { unit: 'ml', label: 'Milliliters (ml)', shortLabel: 'ml', gramsPerUnit: 1 },
  { unit: 'serving', label: 'Serving', shortLabel: 'serving', gramsPerUnit: null },
];

const UNIT_GRAMS: Record<Exclude<FoodUnit, 'serving'>, number> = {
  g: 1,
  kg: 1000,
  lb: 453.592,
  oz: 28.3495,
  tbsp: 15,
  tsp: 5,
  cup: 240,
  ml: 1,
};

const UNIT_ALIAS_MAP: Record<string, FoodUnit> = {
  g: 'g',
  gr: 'g',
  gm: 'g',
  gms: 'g',
  gram: 'g',
  grams: 'g',
  kg: 'kg',
  kgs: 'kg',
  kilo: 'kg',
  kilos: 'kg',
  kilogram: 'kg',
  kilograms: 'kg',
  lb: 'lb',
  lbs: 'lb',
  pound: 'lb',
  pounds: 'lb',
  oz: 'oz',
  ounce: 'oz',
  ounces: 'oz',
  tp: 'tbsp',
  tbsp: 'tbsp',
  tbs: 'tbsp',
  tbl: 'tbsp',
  tablespoon: 'tbsp',
  tablespoons: 'tbsp',
  tsp: 'tsp',
  teaspoon: 'tsp',
  teaspoons: 'tsp',
  cup: 'cup',
  cups: 'cup',
  ml: 'ml',
  milliliter: 'ml',
  milliliters: 'ml',
  serving: 'serving',
  servings: 'serving',
  portion: 'serving',
  portions: 'serving',
};

/**
 * Deterministic conversion from any supported household or weight unit into grams.
 */
export function convertFoodQuantityToGrams(
  quantity: number,
  unit: FoodUnit,
  servingSizeG = 100,
): number {
  const safeQty = Number.isFinite(quantity) && quantity > 0 ? quantity : 1;
  const perUnit = unit === 'serving' ? (servingSizeG > 0 ? servingSizeG : 100) : UNIT_GRAMS[unit];
  return Math.max(0.1, Number((safeQty * perUnit).toFixed(1)));
}

/**
 * Parses natural-language food entries such as:
 * "250g grilled chicken", "0.5 kg beef kabsa", "1.5 lb steak",
 * "2 tp olive oil", "3 teaspoons honey", "1/2 cup oats".
 */
export function parseNaturalFoodInput(text: string): {
  quantity: number | null;
  unit: FoodUnit | null;
  foodQuery: string;
} {
  const trimmed = text.trim();
  if (!trimmed) return { quantity: null, unit: null, foodQuery: '' };

  const numUnitRe =
    /(?:^|\s)(\d+\s*\/\s*\d+|\d+(?:\.\d+)?)\s*(grams?|gms?|gr|g|kilograms?|kilos?|kgs?|kg|pounds?|lbs?|lb|ounces?|oz|tablespoons?|tbsp|tbs|tbl|tp|teaspoons?|tsp|cups?|cup|milliliters?|ml|servings?|portions?)?(?=\s|$)/i;

  const match = trimmed.match(numUnitRe);
  if (!match) {
    return { quantity: null, unit: null, foodQuery: trimmed };
  }

  const rawNum = match[1].replace(/\s+/g, '');
  let quantity: number;
  if (rawNum.includes('/')) {
    const [num, den] = rawNum.split('/').map(Number);
    quantity = den > 0 ? Number((num / den).toFixed(3)) : 1;
  } else {
    quantity = Number(rawNum);
  }

  const rawUnit = match[2]?.toLowerCase();
  const unit: FoodUnit | null = rawUnit ? (UNIT_ALIAS_MAP[rawUnit] ?? null) : null;
  const foodQuery = trimmed
    .replace(match[0], ' ')
    .replace(/\bof\b/i, ' ')
    .replace(/\s+/g, ' ')
    .trim();

  return {
    quantity: Number.isFinite(quantity) && quantity > 0 ? quantity : null,
    unit,
    foodQuery: foodQuery || trimmed,
  };
}

/**
 * High-accuracy normalizer for Open Food Facts v2 product payloads.
 * Preserves decimal precision, parses serving_size strings (g/ml/oz),
 * reconciles per-serving vs per-100g label values, and respects NULL vs 0 nutrients.
 */
export function normalizeOpenFoodFactsProduct(barcode: string, data: any): FoodRecord | null {
  const p = data?.product;
  const n = p?.nutriments;
  if (data?.status !== 1 || !p || !n) return null;

  // 1. Parse exact serving size in grams/ml
  let servingQty = Number(p.serving_quantity);
  if (!Number.isFinite(servingQty) || servingQty <= 0) {
    const rawSrv = String(p.serving_size || '');
    const m = rawSrv.match(/(\d+(?:\.\d+)?)\s*(g|gm|grams?|ml|oz)\b/i);
    if (m) {
      const val = Number(m[1]);
      const u = m[2].toLowerCase();
      servingQty = u === 'oz' ? Number((val * 28.3495).toFixed(1)) : val;
    } else {
      servingQty = 100;
    }
  }
  const safeServingG = Math.max(1, Number(servingQty.toFixed(1)));

  // 2. Extract exact per-100g calories (prefer explicit kcal; reconcile with per-serving label)
  let kcal100 = Number(n['energy-kcal_100g']);
  if (!Number.isFinite(kcal100) || kcal100 <= 0) {
    const kcalServing = Number(n['energy-kcal_serving']);
    if (Number.isFinite(kcalServing) && kcalServing > 0 && safeServingG > 0) {
      kcal100 = (kcalServing * 100) / safeServingG;
    } else {
      const kj100 = Number(n['energy-kj_100g'] ?? n['energy_100g']);
      if (Number.isFinite(kj100) && kj100 > 0) {
        const unitStr = String(n['energy_unit'] || 'kJ').toLowerCase();
        kcal100 = unitStr === 'kcal' ? kj100 : kj100 / 4.184;
      } else {
        kcal100 = 0;
      }
    }
  } else {
    // If label explicitly provides energy-kcal_serving and serving_quantity, align per-100g when close
    const kcalServing = Number(n['energy-kcal_serving']);
    if (Number.isFinite(kcalServing) && kcalServing > 0 && Number(p.serving_quantity) > 0) {
      const derivedFromServing = (kcalServing * 100) / safeServingG;
      const diffRatio = Math.abs(derivedFromServing - kcal100) / Math.max(1, kcal100);
      if (diffRatio <= 0.12) {
        kcal100 = derivedFromServing;
      }
    }
  }

  const pickNutrient100 = (key100: string, keyServing: string): number => {
    const v100 = Number(n[key100]);
    const vSrv = Number(n[keyServing]);
    if (Number.isFinite(vSrv) && vSrv >= 0 && Number(p.serving_quantity) > 0) {
      const derived = (vSrv * 100) / safeServingG;
      if (!Number.isFinite(v100) || Math.abs(derived - v100) / Math.max(1, v100) <= 0.12) {
        return Number(derived.toFixed(1));
      }
    }
    return Number.isFinite(v100) && v100 >= 0 ? Number(v100.toFixed(1)) : 0;
  };

  const proteinPer100g = pickNutrient100('proteins_100g', 'proteins_serving');
  const carbsPer100g = pickNutrient100('carbohydrates_100g', 'carbohydrates_serving');
  const fatPer100g = pickNutrient100('fat_100g', 'fat_serving');

  const fiberPer100g =
    n.fiber_100g !== undefined && n.fiber_100g !== null && Number.isFinite(Number(n.fiber_100g))
      ? Number(Number(n.fiber_100g).toFixed(1))
      : null;

  let sodiumMgPer100g: number | null = null;
  if (n.sodium_100g !== undefined && n.sodium_100g !== null && Number.isFinite(Number(n.sodium_100g))) {
    sodiumMgPer100g = Math.round(Number(n.sodium_100g) * 1000);
  } else if (n.salt_100g !== undefined && n.salt_100g !== null && Number.isFinite(Number(n.salt_100g))) {
    sodiumMgPer100g = Math.round(Number(n.salt_100g) * 393.4);
  }

  const brand = p.brands ? String(p.brands).split(',')[0].trim() : null;
  const nameEn = String(p.product_name_en || p.product_name || `Scanned Product (${barcode})`).trim();
  const nameAr = String(p.product_name_ar || p.product_name || `منتج ممسوح (${barcode})`).trim();
  const servingLabel = p.serving_size ? String(p.serving_size).trim() : `1 serving (${safeServingG}g)`;

  return {
    id: `food-off-${barcode}`,
    barcode,
    nameEn,
    nameAr,
    synonyms: [barcode, brand ?? ''].filter(Boolean),
    brand,
    regionTags: ['GLOBAL', 'OPEN_FOOD_FACTS'],
    isHalal: !/pork|bacon|ham|alcohol|wine|gelatin/i.test(`${p.product_name || ''} ${p.ingredients_text || ''}`),
    allergens: [],
    preparationState: 'ready',
    servingSizeG: safeServingG,
    servingLabelEn: servingLabel,
    servingLabelAr: servingLabel,
    kcalPer100g: Math.max(0, Number(kcal100.toFixed(1))),
    proteinPer100g,
    carbsPer100g,
    fatPer100g,
    fiberPer100g,
    sodiumMgPer100g,
    verifiedSource: 'brand_verified',
  };
}

const ACTIVITY_MULTIPLIERS: Record<ActivityLevel, number> = {
  sedentary: 1.2,
  light: 1.375,
  moderate: 1.55,
  active: 1.725,
  very_active: 1.9,
};

/**
 * Pure deterministic Mifflin-St Jeor BMR calculation.
 */
export function calculateBmr(sex: 'male' | 'female', weightKg: number, heightCm: number, age: number): number {
  const base = 10 * weightKg + 6.25 * heightCm - 5 * age;
  return Math.round(sex === 'male' ? base + 5 : base - 161);
}

/**
 * Pure deterministic nutrition targets (never LLM-estimated).
 */
export function calculateNutritionTargets(profile: AthleteProfile): NutritionTargets {
  const bmrKcal = calculateBmr(profile.sex, profile.currentWeightKg, profile.heightCm, profile.age);
  const tdeeKcal = Math.round(bmrKcal * (ACTIVITY_MULTIPLIERS[profile.activityLevel] ?? 1.55));

  let goalMultiplier = 1.0;
  let proteinPerKg = 1.9;
  let reasonEn = 'Maintenance baseline using Mifflin-St Jeor BMR × activity factor.';
  let reasonAr = 'سعرات الثبات محسوبة بمعادلة ميفلين-سانت جيور × معامل النشاط.';

  if (profile.primaryGoal === 'fat_loss') {
    goalMultiplier = 0.82; // -18% safe deficit
    proteinPerKg = 2.1; // higher protein floor to protect lean mass in deficit
    reasonEn = 'Moderate -18% deficit with 2.1 g/kg protein floor to preserve lean muscle.';
    reasonAr = 'عجز معتدل بنسبة ١٨٪ مع حد أدنى للبروتين ٢.١ جم/كجم للحفاظ على الكتلة العضلية.';
  } else if (profile.primaryGoal === 'bodybuilding' || profile.primaryGoal === 'powerbuilding') {
    goalMultiplier = 1.1; // +10% lean bulk
    proteinPerKg = 2.0;
    reasonEn = 'Lean +10% surplus with 2.0 g/kg protein to support hypertrophy without excess fat gain.';
    reasonAr = 'فائض حراري نظيف +١٠٪ مع ٢.٠ جم/كجم بروتين لدعم البناء العضلي بدون دهون زائدة.';
  } else if (profile.primaryGoal === 'powerlifting') {
    goalMultiplier = 1.05;
    proteinPerKg = 1.9;
    reasonEn = 'Slight +5% strength surplus with high carbohydrate fueling for heavy SBD sessions.';
    reasonAr = 'فائض خفيف +٥٪ مع كربوهيدرات عالية لدعم جلسات القوة الثقيلة.';
  } else if (profile.primaryGoal === 'recomposition') {
    goalMultiplier = 0.95;
    proteinPerKg = 2.1;
    reasonEn = 'Body recomposition -5% micro-deficit with 2.1 g/kg protein floor.';
    reasonAr = 'إعادة تشكيل الجسم بعجز خفيف -٥٪ مع حد بروتين ٢.١ جم/كجم.';
  }

  const caloriesKcal = Math.max(profile.sex === 'female' ? 1350 : 1600, Math.round(tdeeKcal * goalMultiplier));
  const proteinG = Math.round(profile.currentWeightKg * proteinPerKg);
  const fatG = Math.round((caloriesKcal * 0.25) / 9);
  const remainingKcal = Math.max(200, caloriesKcal - proteinG * 4 - fatG * 9);
  const carbsG = Math.round(remainingKcal / 4);
  const fiberG = Math.max(25, Math.round((caloriesKcal / 1000) * 14));
  const waterMl = Math.round(profile.currentWeightKg * 38);

  return {
    userId: profile.userId,
    bmrKcal,
    tdeeKcal,
    caloriesKcal,
    proteinG,
    carbsG,
    fatG,
    fiberG,
    waterMl,
    proteinPerKg,
    calculationReasonEn: reasonEn,
    calculationReasonAr: reasonAr,
    effectiveFrom: new Date().toISOString().slice(0, 10),
  };
}

export interface WeeklyCalorieAdaptationInput {
  currentCaloriesKcal: number;
  goal: AthleteProfile['primaryGoal'];
  rollingAvgWeightKg: number;
  previousAvgWeightKg: number;
  loggingAdherencePct: number;
}

/**
 * Weekly trend-weight adaptation:
 * - Gated strictly at >=80% adherence (never punishes missed logs).
 * - Adjusts by +/-100 to 150 kcal when weight trend stalls or moves too fast.
 */
export function evaluateWeeklyCalorieAdaptation(input: WeeklyCalorieAdaptationInput): {
  deltaKcal: number;
  newCaloriesKcal: number;
  reasonEn: string;
  reasonAr: string;
} {
  if (input.loggingAdherencePct < 80) {
    return {
      deltaKcal: 0,
      newCaloriesKcal: input.currentCaloriesKcal,
      reasonEn: `Logging adherence was ${input.loggingAdherencePct}% (<80%) — holding calories steady instead of adjusting on incomplete data.`,
      reasonAr: `نسبة تسجيل الوجبات ${input.loggingAdherencePct}٪ (أقل من ٨٠٪) — تم الإبقاء على السعرات ثابتة دون تعديل على بيانات غير مكتملة.`,
    };
  }

  const weeklyDeltaKg = Number((input.rollingAvgWeightKg - input.previousAvgWeightKg).toFixed(2));
  let deltaKcal = 0;
  let reasonEn = 'Weight trend is right on target — keeping daily calories unchanged.';
  let reasonAr = 'اتجاه الوزن مطابق للهدف — الإبقاء على السعرات اليومية كما هي.';

  if (input.goal === 'fat_loss') {
    if (weeklyDeltaKg > -0.15) {
      deltaKcal = -125;
      reasonEn = `7-day weight stalled (${weeklyDeltaKg >= 0 ? '+' : ''}${weeklyDeltaKg} kg/wk) at ${input.loggingAdherencePct}% adherence — proposing -125 kcal/day.`;
      reasonAr = `توقف نزول الوزن (${weeklyDeltaKg} كجم/أسبوع) مع التزام ${input.loggingAdherencePct}٪ — يُقترح خفض ١٢٥ سعرة يومياً.`;
    } else if (weeklyDeltaKg < -0.9) {
      deltaKcal = 125;
      reasonEn = `Weight dropped rapidly (${weeklyDeltaKg} kg/wk) — proposing +125 kcal/day to protect muscle mass.`;
      reasonAr = `نزول الوزن سريع جداً (${weeklyDeltaKg} كجم/أسبوع) — يُقترح زيادة ١٢٥ سعرة يومياً لحماية العضل.`;
    }
  } else if (input.goal === 'bodybuilding' || input.goal === 'powerbuilding') {
    if (weeklyDeltaKg < 0.05) {
      deltaKcal = 150;
      reasonEn = `7-day weight did not climb (${weeklyDeltaKg} kg/wk) at ${input.loggingAdherencePct}% adherence — proposing +150 kcal/day.`;
      reasonAr = `لم يرتفع متوسط الوزن (${weeklyDeltaKg} كجم/أسبوع) مع التزام ${input.loggingAdherencePct}٪ — يُقترح زيادة ١٥٠ سعرة يومياً.`;
    } else if (weeklyDeltaKg > 0.5) {
      deltaKcal = -100;
      reasonEn = `Weight rose faster than lean-gain pace (+${weeklyDeltaKg} kg/wk) — trimming -100 kcal/day.`;
      reasonAr = `ارتفع الوزن أسرع من معدل البناء النظيف (+${weeklyDeltaKg} كجم/أسبوع) — خفض ١٠٠ سعرة يومياً.`;
    }
  }

  return {
    deltaKcal,
    newCaloriesKcal: Math.max(1350, input.currentCaloriesKcal + deltaKcal),
    reasonEn,
    reasonAr,
  };
}

/**
 * Arabic & English normalization for seamless dialect search:
 * مجبوس / مكبوس / Machboos / Majboos -> same canonical record.
 * بندورة / طماطم / Tomato -> same canonical record.
 */
export function normalizeBilingualQuery(raw: string): string {
  return raw
    .toLowerCase()
    .trim()
    // Remove Arabic diacritics (tashkeel)
    .replace(/[\u064B-\u065F\u0670]/g, '')
    // Normalize Alef variants -> ا
    .replace(/[أإآ]/g, 'ا')
    // Normalize Teh Marbuta -> ه
    .replace(/ة/g, 'ه')
    // Normalize Alef Maksura -> ي
    .replace(/ى/g, 'ي');
}

export function searchFoodsBilingual(
  query: string,
  options: {
    foods?: FoodRecord[];
    halalOnly?: boolean;
    excludeAllergens?: string[];
    barcode?: string;
  } = {},
): FoodRecord[] {
  const catalog = options.foods ?? SEED_FOODS;
  const excludeAllergens = (options.excludeAllergens ?? []).map((a) => a.toLowerCase());

  const filtered = catalog.filter((food) => {
    if (options.halalOnly && !food.isHalal) return false;
    if (excludeAllergens.length > 0 && food.allergens.some((a) => excludeAllergens.includes(a.toLowerCase()))) {
      return false;
    }
    return true;
  });

  if (options.barcode) {
    return filtered.filter((f) => f.barcode === options.barcode);
  }

  const q = normalizeBilingualQuery(query);
  if (!q) return filtered;

  const tokens = q.split(/\s+/).filter(Boolean);

  return filtered
    .filter((food) => {
      const haystack = [
        food.nameEn,
        food.nameAr,
        food.brand ?? '',
        food.preparationState,
        ...food.synonyms,
      ]
        .map(normalizeBilingualQuery)
        .join(' | ');
      if (haystack.includes(q)) return true;
      return tokens.length > 1 && tokens.every((t) => haystack.includes(t));
    })
    .sort((a, b) => {
      const aName = normalizeBilingualQuery(a.nameEn);
      const bName = normalizeBilingualQuery(b.nameEn);
      const aStarts = aName.startsWith(q) ? 0 : aName.includes(q) ? 1 : 2;
      const bStarts = bName.startsWith(q) ? 0 : bName.includes(q) ? 1 : 2;
      return aStarts - bStarts;
    });
}

/**
 * Creates an immutable historical meal log snapshot from a FoodRecord.
 * Preserves NULL vs 0 for fiber and prevents future DB edits from mutating past logs.
 */
export function createImmutableMealLogSnapshot(params: {
  id: string;
  userId: string;
  loggedDate: string;
  mealSlot: MealSlot;
  food: FoodRecord;
  grams: number;
  quantity?: number;
  unit?: FoodUnit;
  source: MealLog['source'];
}): MealLog {
  const factor = params.grams / 100;
  return {
    id: params.id,
    userId: params.userId,
    loggedDate: params.loggedDate,
    mealSlot: params.mealSlot,
    foodId: params.food.id,
    customName: `${params.food.nameEn} / ${params.food.nameAr}`,
    grams: params.grams,
    quantity: params.quantity ?? params.grams,
    unit: params.unit ?? 'g',
    kcal: Math.round(params.food.kcalPer100g * factor),
    proteinG: Number((params.food.proteinPer100g * factor).toFixed(1)),
    carbsG: Number((params.food.carbsPer100g * factor).toFixed(1)),
    fatG: Number((params.food.fatPer100g * factor).toFixed(1)),
    fiberG: params.food.fiberPer100g === null ? null : Number((params.food.fiberPer100g * factor).toFixed(1)),
    source: params.source,
    loggedAt: new Date().toISOString(),
  };
}

interface MealTemplate {
  id: string;
  slotGroup: 'morning' | 'main' | 'snack';
  nameEn: string;
  nameAr: string;
  kcal: number;
  proteinG: number;
  carbsG: number;
  fatG: number;
  fiberG: number;
  prepMinutes: number;
  allergens: string[];
  isHalal: boolean;
  ingredients: PlannedMeal['ingredients'];
  instructionsEn: string[];
  instructionsAr: string[];
  orderOption: NonNullable<PlannedMeal['orderOption']>;
}

const GCC_MEAL_TEMPLATES: MealTemplate[] = [
  {
    id: 'tpl-eggs-oats',
    slotGroup: 'morning',
    nameEn: 'Spiced Arabic Egg Omelette & Rolled Oats',
    nameAr: 'أومليت بيض بالبهارات العربية مع الشوفان',
    kcal: 545,
    proteinG: 32,
    carbsG: 51,
    fatG: 24,
    fiberG: 9,
    prepMinutes: 12,
    allergens: ['eggs', 'gluten'],
    isHalal: true,
    ingredients: [
      { foodId: 'food-eggs-whole', nameEn: 'Whole Eggs', nameAr: 'بيض كامل', grams: 150, aisle: 'Protein' },
      { foodId: 'food-oats-rolled', nameEn: 'Rolled Oats', nameAr: 'شوفان', grams: 70, aisle: 'Grains & Dairy' },
      { foodId: 'food-tomato', nameEn: 'Fresh Tomato', nameAr: 'طماطم طازجة', grams: 100, aisle: 'Produce' },
    ],
    instructionsEn: ['Whisk 3 eggs with diced tomato & cumin, cook 4 min.', 'Simmer oats with water and cinnamon.'],
    instructionsAr: ['اخفق ٣ بيضات مع الطماطم والكمون واطبخها ٤ دقائق.', 'اطبخ الشوفان مع الماء والقرفة.'],
    orderOption: {
      restaurantSuggestionEn: 'Healthy Egg White & Oat Bowl (Local UAE Cafe)',
      restaurantSuggestionAr: 'وعاء بياض البيض والشوفان الصحي (مقهى محلي)',
      estimatedPriceAed: 34,
      partnerLinks: [
        { partner: 'Noon Food', url: 'https://food.noon.com/search?q=high+protein+breakfast' },
        { partner: 'Talabat', url: 'https://www.talabat.com/uae/search?q=healthy+breakfast' },
      ],
    },
  },
  {
    id: 'tpl-ful-labneh-dates',
    slotGroup: 'morning',
    nameEn: 'High-Protein Ful Medames & Medjool Dates (Allergen-Light)',
    nameAr: 'فول مدمس عالي البروتين مع تمر مجدول',
    kcal: 519,
    proteinG: 23,
    carbsG: 92,
    fatG: 7,
    fiberG: 14,
    prepMinutes: 8,
    allergens: [],
    isHalal: true,
    ingredients: [
      { foodId: 'food-ful-medames', nameEn: 'Ful Medames', nameAr: 'فول مدمس', grams: 280, aisle: 'Pantry & Spices' },
      { foodId: 'food-medjool-dates', nameEn: 'Medjool Dates', nameAr: 'تمر مجدول', grams: 48, aisle: 'Produce' },
      { foodId: 'food-tomato', nameEn: 'Fresh Tomato', nameAr: 'طماطم طازجة', grams: 120, aisle: 'Produce' },
    ],
    instructionsEn: ['Warm ful medames with lemon, cumin, and diced tomato.', 'Serve alongside 2 Medjool dates.'],
    instructionsAr: ['سخّن الفول المدمس مع الليمون والكمون والطماطم.', 'قدّمه مع حبتين من التمر المجدول.'],
    orderOption: {
      restaurantSuggestionEn: 'Grilled Ful & Salad Platter (Lebanese Grill)',
      restaurantSuggestionAr: 'طبق فول مدمس وسلطة طازجة (مطعم شامي)',
      estimatedPriceAed: 26,
      partnerLinks: [
        { partner: 'Noon Food', url: 'https://food.noon.com/search?q=ful+medames' },
      ],
    },
  },
  {
    id: 'tpl-chicken-machboos',
    slotGroup: 'main',
    nameEn: 'Lean GCC Chicken Machboos Bowl',
    nameAr: 'مجبوس دجاج خليجي قليل الدهون',
    kcal: 680,
    proteinG: 64,
    carbsG: 79,
    fatG: 12,
    fiberG: 5,
    prepMinutes: 25,
    allergens: [],
    isHalal: true,
    ingredients: [
      { foodId: 'food-chicken-breast-grilled', nameEn: 'Grilled Chicken Breast', nameAr: 'صدر دجاج مشوي', grams: 180, aisle: 'Protein' },
      { foodId: 'food-basmati-rice', nameEn: 'Basmati Rice', nameAr: 'أرز بسمتي', grams: 260, aisle: 'Grains & Dairy' },
      { foodId: 'food-tomato', nameEn: 'Fresh Tomato', nameAr: 'طماطم طازجة', grams: 120, aisle: 'Produce' },
    ],
    instructionsEn: ['Season chicken breast with bzar spices & loomi, grill 12 min.', 'Serve over steamed spiced basmati rice with fresh dakos tomato salsa.'],
    instructionsAr: ['تبّل صدر الدجاج بالبزار الخليجي واللومي واشوه ١٢ دقيقة.', 'قدّمه فوق الأرز البسمتي المبهر مع صلصة الدقوس الطازجة.'],
    orderOption: {
      restaurantSuggestionEn: 'Lean Chicken Machboos (Extra Chicken, Half Oil)',
      restaurantSuggestionAr: 'مجبوس دجاج صحي (دجاج إضافي، زيت قليل)',
      estimatedPriceAed: 42,
      partnerLinks: [
        { partner: 'Noon Food', url: 'https://food.noon.com/search?q=chicken+machboos' },
        { partner: 'Talabat', url: 'https://www.talabat.com/uae/search?q=chicken+machboos' },
      ],
    },
  },
  {
    id: 'tpl-shish-tawook-rice',
    slotGroup: 'main',
    nameEn: 'Grilled Shish Tawook, Basmati Rice & Lentil Soup',
    nameAr: 'شيش طاووق مشوي مع أرز بسمتي وشوربة عدس',
    kcal: 699,
    proteinG: 67,
    carbsG: 83,
    fatG: 11,
    fiberG: 7,
    prepMinutes: 20,
    allergens: ['dairy'],
    isHalal: true,
    ingredients: [
      { foodId: 'food-shish-tawook', nameEn: 'Shish Tawook Skewers', nameAr: 'شيش طاووق مشوي', grams: 200, aisle: 'Protein' },
      { foodId: 'food-basmati-rice', nameEn: 'Basmati Rice', nameAr: 'أرز بسمتي', grams: 200, aisle: 'Grains & Dairy' },
      { foodId: 'food-lentil-soup', nameEn: 'Arabic Lentil Soup', nameAr: 'شوربة عدس عربية', grams: 200, aisle: 'Pantry & Spices' },
    ],
    instructionsEn: ['Grill marinated chicken skewers 10–12 min.', 'Pair with steamed basmati rice and warm lentil soup.'],
    instructionsAr: ['اشوِ أسياخ الشيش طاووق لمدة ١٠–١٢ دقيقة.', 'قدّمها مع الأرز البسمتي وشوربة العدس الدافئة.'],
    orderOption: {
      restaurantSuggestionEn: 'Double Shish Tawook Platter (No Garlic Mayo, Side Rice)',
      restaurantSuggestionAr: 'وجبة دبل شيش طاووق (بدون ثومية، أرز جانبي)',
      estimatedPriceAed: 46,
      partnerLinks: [
        { partner: 'Noon Food', url: 'https://food.noon.com/search?q=shish+tawook' },
      ],
    },
  },
  {
    id: 'tpl-salmon-rice',
    slotGroup: 'main',
    nameEn: 'Herb-Grilled Salmon & Basmati Rice',
    nameAr: 'سلمون مشوي بالأعشاب مع أرز بسمتي',
    kcal: 644,
    proteinG: 46,
    carbsG: 61,
    fatG: 24,
    fiberG: 4,
    prepMinutes: 18,
    allergens: ['fish'],
    isHalal: true,
    ingredients: [
      { foodId: 'food-salmon-grilled', nameEn: 'Atlantic Salmon Fillet', nameAr: 'فيليه سلمون', grams: 180, aisle: 'Protein' },
      { foodId: 'food-basmati-rice', nameEn: 'Basmati Rice', nameAr: 'أرز بسمتي', grams: 200, aisle: 'Grains & Dairy' },
      { foodId: 'food-tomato', nameEn: 'Fresh Tomato', nameAr: 'طماطم طازجة', grams: 100, aisle: 'Produce' },
    ],
    instructionsEn: ['Bake or air-fry salmon at 200°C for 12 min with lemon & garlic.', 'Serve with steamed rice.'],
    instructionsAr: ['اشوِ السلمون في القلاية الهوائية على ٢٠٠° لمدة ١٢ دقيقة مع الليمون والثوم.', 'قدّمه مع الأرز البسمتي.'],
    orderOption: {
      restaurantSuggestionEn: 'Grilled Salmon & Rice Bowl (Macro-Matched)',
      restaurantSuggestionAr: 'طبق سلمون مشوي مع أرز (مطابق للماكروز)',
      estimatedPriceAed: 58,
      partnerLinks: [
        { partner: 'Noon Food', url: 'https://food.noon.com/search?q=grilled+salmon+bowl' },
      ],
    },
  },
  {
    id: 'tpl-chicken-rice-clean',
    slotGroup: 'main',
    nameEn: 'High-Protein Grilled Chicken, Lentil Soup & Rice (Allergen-Free)',
    nameAr: 'صدر دجاج مشوي مع شوربة عدس وأرز (خالٍ من مسببات الحساسية)',
    kcal: 734,
    proteinG: 75,
    carbsG: 86,
    fatG: 10,
    fiberG: 9,
    prepMinutes: 18,
    allergens: [],
    isHalal: true,
    ingredients: [
      { foodId: 'food-chicken-breast-grilled', nameEn: 'Grilled Chicken Breast', nameAr: 'صدر دجاج مشوي', grams: 190, aisle: 'Protein' },
      { foodId: 'food-basmati-rice', nameEn: 'Basmati Rice', nameAr: 'أرز بسمتي', grams: 220, aisle: 'Grains & Dairy' },
      { foodId: 'food-lentil-soup', nameEn: 'Arabic Lentil Soup', nameAr: 'شوربة عدس عربية', grams: 200, aisle: 'Pantry & Spices' },
    ],
    instructionsEn: ['Grill seasoned chicken breast 12 min.', 'Serve with warm lentil soup and steamed basmati rice.'],
    instructionsAr: ['اشوِ صدر الدجاج المتبل ١٢ دقيقة.', 'قدّمه مع شوربة العدس والأرز البسمتي.'],
    orderOption: {
      restaurantSuggestionEn: 'Grilled Chicken Breast & Rice Box (Allergen-Safe)',
      restaurantSuggestionAr: 'بوكس دجاج مشوي وأرز (آمن للحساسيات)',
      estimatedPriceAed: 39,
      partnerLinks: [
        { partner: 'Noon Food', url: 'https://food.noon.com/search?q=grilled+chicken+rice' },
      ],
    },
  },
  {
    id: 'tpl-greek-yogurt-dates',
    slotGroup: 'snack',
    nameEn: 'Almarai Greek Yogurt & Medjool Dates Recovery Bowl',
    nameAr: 'زبادي يوناني المراعي مع تمر مجدول للاستشفاء',
    kcal: 312,
    proteinG: 21,
    carbsG: 48,
    fatG: 4,
    fiberG: 4,
    prepMinutes: 3,
    allergens: ['dairy'],
    isHalal: true,
    ingredients: [
      { foodId: 'food-almarai-greek-yogurt', nameEn: 'Almarai Greek Yogurt', nameAr: 'زبادي يوناني المراعي', grams: 200, aisle: 'Grains & Dairy' },
      { foodId: 'food-medjool-dates', nameEn: 'Medjool Dates', nameAr: 'تمر مجدول', grams: 48, aisle: 'Produce' },
    ],
    instructionsEn: ['Top chilled Greek yogurt with chopped Medjool dates and cinnamon.'],
    instructionsAr: ['أضف التمر المجدول المقطع ورشة قرفة فوق الزبادي اليوناني البارد.'],
    orderOption: {
      restaurantSuggestionEn: 'High-Protein Greek Yogurt & Date Cup (Noon Minutes)',
      restaurantSuggestionAr: 'كوب زبادي يوناني بالتمر (نون مينتس)',
      estimatedPriceAed: 16,
      partnerLinks: [
        { partner: 'Noon Minutes', url: 'https://www.noon.com/uae-en/search/?q=almarai+greek+yogurt' },
      ],
    },
  },
  {
    id: 'tpl-shawarma-high-protein',
    slotGroup: 'snack',
    nameEn: 'High-Protein Chicken Shawarma Wrap',
    nameAr: 'شاورما دجاج مشوي عالية البروتين',
    kcal: 455,
    proteinG: 50,
    carbsG: 39,
    fatG: 11,
    fiberG: 4,
    prepMinutes: 10,
    allergens: ['gluten'],
    isHalal: true,
    ingredients: [
      { foodId: 'food-chicken-shawarma-wrap', nameEn: 'Chicken Shawarma Wrap', nameAr: 'شاورما دجاج', grams: 220, aisle: 'Protein' },
    ],
    instructionsEn: ['Toast marinated chicken strips in thin Arabic bread with pickles and light garlic sauce.'],
    instructionsAr: ['حمّص شرائح الدجاج المتبلة في خبز عربي رقيق مع المخلل وثومية خفيفة.'],
    orderOption: {
      restaurantSuggestionEn: 'Large Grilled Chicken Shawarma (Light Garlic)',
      restaurantSuggestionAr: 'شاورما دجاج كبيرة مشوية (ثومية خفيفة)',
      estimatedPriceAed: 22,
      partnerLinks: [
        { partner: 'Talabat', url: 'https://www.talabat.com/uae/search?q=chicken+shawarma' },
      ],
    },
  },
  {
    id: 'tpl-dates-lentil-clean',
    slotGroup: 'snack',
    nameEn: 'Lentil Soup & Medjool Dates Fuel Cup (Allergen-Free)',
    nameAr: 'شوربة عدس مع تمر مجدول للطاقة (خالٍ من مسببات الحساسية)',
    kcal: 343,
    proteinG: 13,
    carbsG: 66,
    fatG: 3,
    fiberG: 11,
    prepMinutes: 5,
    allergens: [],
    isHalal: true,
    ingredients: [
      { foodId: 'food-lentil-soup', nameEn: 'Arabic Lentil Soup', nameAr: 'شوربة عدس', grams: 250, aisle: 'Pantry & Spices' },
      { foodId: 'food-medjool-dates', nameEn: 'Medjool Dates', nameAr: 'تمر مجدول', grams: 48, aisle: 'Produce' },
    ],
    instructionsEn: ['Heat lentil soup with lemon; enjoy with 2 Medjool dates.'],
    instructionsAr: ['سخّن شوربة العدس مع الليمون وتناولها مع حبتين تمر مجدول.'],
    orderOption: {
      restaurantSuggestionEn: 'Warm Lentil Soup & Dates (Local Grill)',
      restaurantSuggestionAr: 'شوربة عدس دافئة وتمر (مطعم محلي)',
      estimatedPriceAed: 18,
      partnerLinks: [
        { partner: 'Noon Food', url: 'https://food.noon.com/search?q=lentil+soup' },
      ],
    },
  },
];

const DAY_NAMES = [
  { en: 'Sunday', ar: 'الأحد' },
  { en: 'Monday', ar: 'الإثنين' },
  { en: 'Tuesday', ar: 'الثلاثاء' },
  { en: 'Wednesday', ar: 'الأربعاء' },
  { en: 'Thursday', ar: 'الخميس' },
  { en: 'Friday', ar: 'الجمعة' },
  { en: 'Saturday', ar: 'السبت' },
];

function buildGroceryList(days: MealPlanDay[]): GroceryItem[] {
  const map = new Map<string, GroceryItem>();

  for (const day of days) {
    for (const meal of day.meals) {
      if (meal.mode !== 'cook') continue;
      for (const ing of meal.ingredients) {
        const key = ing.nameEn.toLowerCase();
        const existing = map.get(key);
        if (existing) {
          existing.totalGrams += ing.grams;
        } else {
          const encoded = encodeURIComponent(ing.nameEn);
          map.set(key, {
            id: `groc-${key.replace(/[^a-z0-9]+/g, '-')}`,
            nameEn: ing.nameEn,
            nameAr: ing.nameAr,
            totalGrams: ing.grams,
            aisle: (ing.aisle as GroceryItem['aisle']) || 'Pantry & Spices',
            checked: false,
            partnerLinks: [
              { partner: 'Noon Minutes', url: `https://www.noon.com/uae-en/search/?q=${encoded}` },
              { partner: 'Carrefour UAE', url: `https://www.carrefouruae.com/mafuae/en/v4/search?keyword=${encoded}` },
              { partner: 'Instashop', url: `https://instashop.com/en-ae/search?q=${encoded}` },
            ],
          });
        }
      }
    }
  }

  return Array.from(map.values()).sort((a, b) => a.aisle.localeCompare(b.aisle));
}

export function generateSevenDayMealPlan(
  profile: AthleteProfile,
  targets: NutritionTargets,
  options: { ramadanMode?: boolean } = {},
): MealPlan {
  const excludedAllergens = profile.allergies.map((a) => a.toLowerCase());
  const halalOnly = profile.dietType === 'halal';

  const safeTemplates = GCC_MEAL_TEMPLATES.filter((tpl) => {
    if (halalOnly && !tpl.isHalal) return false;
    if (tpl.allergens.some((a) => excludedAllergens.includes(a.toLowerCase()))) return false;
    return true;
  });

  const mornings = safeTemplates.filter((t) => t.slotGroup === 'morning');
  const mains = safeTemplates.filter((t) => t.slotGroup === 'main');
  const snacks = safeTemplates.filter((t) => t.slotGroup === 'snack');

  const safeMorning = mornings.length ? mornings : safeTemplates;
  const safeMains = mains.length ? mains : safeTemplates;
  const safeSnacks = snacks.length ? snacks : safeTemplates;

  const isRamadan = Boolean(options.ramadanMode);

  const days: MealPlanDay[] = DAY_NAMES.map((dn, dayIndex) => {
    const slots: Array<{ slot: MealSlot; pool: MealTemplate[] }> = isRamadan
      ? [
          { slot: 'suhoor', pool: safeMorning },
          { slot: 'iftar', pool: safeMains },
          { slot: 'post_taraweeh', pool: safeMains },
          { slot: 'snack', pool: safeSnacks },
        ]
      : [
          { slot: 'breakfast', pool: safeMorning },
          { slot: 'lunch', pool: safeMains },
          { slot: 'dinner', pool: safeMains },
          { slot: 'snack', pool: safeSnacks },
        ];

    const rawMeals: PlannedMeal[] = slots.map((s, idx) => {
      const tpl = s.pool[(dayIndex + idx) % s.pool.length];
      return {
        id: `meal-d${dayIndex}-${s.slot}-${tpl.id}`,
        slot: s.slot,
        nameEn: tpl.nameEn,
        nameAr: tpl.nameAr,
        mode: 'cook',
        kcal: tpl.kcal,
        proteinG: tpl.proteinG,
        carbsG: tpl.carbsG,
        fatG: tpl.fatG,
        fiberG: tpl.fiberG,
        prepMinutes: tpl.prepMinutes,
        allergens: tpl.allergens,
        isHalal: tpl.isHalal,
        ingredients: tpl.ingredients,
        instructionsEn: tpl.instructionsEn,
        instructionsAr: tpl.instructionsAr,
        orderOption: tpl.orderOption,
      };
    });

    // Scale portions deterministically so daily calories match targets within ±3%
    const rawKcal = rawMeals.reduce((acc, m) => acc + m.kcal, 0);
    const scale = rawKcal > 0 ? targets.caloriesKcal / rawKcal : 1;

    const scaledMeals = rawMeals.map((m) => {
      const proteinG = Math.round(m.proteinG * scale);
      const carbsG = Math.round(m.carbsG * scale);
      const fatG = Math.round(m.fatG * scale);
      const kcal = Math.round(proteinG * 4 + carbsG * 4 + fatG * 9);
      return {
        ...m,
        kcal,
        proteinG,
        carbsG,
        fatG,
        fiberG: Math.round(m.fiberG * scale),
        ingredients: m.ingredients.map((i) => ({ ...i, grams: Math.max(20, Math.round(i.grams * scale)) })),
      };
    });

    return {
      dayIndex,
      dayNameEn: dn.en,
      dayNameAr: dn.ar,
      meals: scaledMeals,
      totalKcal: scaledMeals.reduce((acc, m) => acc + m.kcal, 0),
      totalProteinG: scaledMeals.reduce((acc, m) => acc + m.proteinG, 0),
    };
  });

  return {
    id: `plan-${profile.userId}-${isRamadan ? 'ramadan' : 'standard'}`,
    userId: profile.userId,
    weekStartDate: new Date().toISOString().slice(0, 10),
    isRamadanPlan: isRamadan,
    days,
    groceryList: buildGroceryList(days),
    createdAt: new Date().toISOString(),
  };
}

export function swapMealMacroMatched(
  plan: MealPlan,
  dayIndex: number,
  mealId: string,
  profile: AthleteProfile,
): MealPlan {
  const excludedAllergens = profile.allergies.map((a) => a.toLowerCase());
  const halalOnly = profile.dietType === 'halal';

  const updatedDays = plan.days.map((day) => {
    if (day.dayIndex !== dayIndex) return day;
    const updatedMeals = day.meals.map((meal) => {
      if (meal.id !== mealId) return meal;
      const candidates = GCC_MEAL_TEMPLATES.filter(
        (tpl) =>
          tpl.nameEn !== meal.nameEn &&
          (!halalOnly || tpl.isHalal) &&
          !tpl.allergens.some((a) => excludedAllergens.includes(a.toLowerCase())),
      );
      if (candidates.length === 0) return meal;
      const chosen = candidates[dayIndex % candidates.length];
      const scale = meal.kcal / Math.max(1, chosen.kcal);
      return {
        ...meal,
        id: `meal-d${dayIndex}-${meal.slot}-${chosen.id}-swap`,
        nameEn: chosen.nameEn,
        nameAr: chosen.nameAr,
        kcal: Math.round(chosen.kcal * scale),
        proteinG: Math.round(chosen.proteinG * scale),
        carbsG: Math.round(chosen.carbsG * scale),
        fatG: Math.round(chosen.fatG * scale),
        fiberG: Math.round(chosen.fiberG * scale),
        prepMinutes: chosen.prepMinutes,
        allergens: chosen.allergens,
        ingredients: chosen.ingredients.map((i) => ({ ...i, grams: Math.max(20, Math.round(i.grams * scale)) })),
        instructionsEn: chosen.instructionsEn,
        instructionsAr: chosen.instructionsAr,
        orderOption: chosen.orderOption,
      };
    });

    return {
      ...day,
      meals: updatedMeals,
      totalKcal: updatedMeals.reduce((acc, m) => acc + m.kcal, 0),
      totalProteinG: updatedMeals.reduce((acc, m) => acc + m.proteinG, 0),
    };
  });

  return {
    ...plan,
    days: updatedDays,
    groceryList: buildGroceryList(updatedDays),
  };
}
