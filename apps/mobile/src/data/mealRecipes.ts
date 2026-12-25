import { EXTRA_LIBRARY_RECIPES } from './extraRecipes';

export type RecipeCategory = 'breakfast' | 'gcc' | 'mains' | 'quick' | 'ramadan' | 'snacks';

export const RECIPE_CATEGORIES: Array<{ id: 'all' | RecipeCategory; label: string }> = [
  { id: 'all', label: 'All' },
  { id: 'breakfast', label: 'Breakfast' },
  { id: 'gcc', label: 'GCC Classics' },
  { id: 'mains', label: 'Mains' },
  { id: 'quick', label: 'Quick 10m' },
  { id: 'ramadan', label: 'Ramadan' },
  { id: 'snacks', label: 'Snacks & Desserts' },
];

export interface RecipeIngredient {
  item: string;
  amount: string;
  grams?: number;
  unit?: 'g' | 'ml';
  kcal: number;
  proteinG: number;
  carbsG: number;
  fatG: number;
  note?: string;
}

export interface MealRecipe {
  id: string;
  title: string;
  category: RecipeCategory;
  tags: string[];
  summary: string;
  prepMin: number;
  cookMin: number;
  difficulty: 'Easy' | 'Medium';
  hiddenCalorieGuardrail: string;
  verifiedTotals: {
    kcal: number;
    proteinG: number;
    carbsG: number;
    fatG: number;
  };
  micros: {
    fiberG: number;
    sodiumMg: number;
    potassiumMg: number;
    ironMg: number;
    highlight: string;
  };
  ingredients: RecipeIngredient[];
  steps: string[];
}

export interface BaseRecipeDef {
  id: string;
  title: string;
  category?: RecipeCategory;
  tags?: string[];
  match: RegExp;
  summary: string;
  prepMin: number;
  cookMin: number;
  difficulty: 'Easy' | 'Medium';
  hiddenCalorieGuardrail: string;
  micros: {
    fiberG: number;
    sodiumMg: number;
    potassiumMg: number;
    ironMg: number;
    highlight: string;
  };
  ingredients: RecipeIngredient[];
  steps: string[];
}

// Ordered from MOST SPECIFIC to least specific so combined meals NEVER collide with single-ingredient recipes.
const BASE_RECIPES: BaseRecipeDef[] = [
  // 1. GCC_MEAL_TEMPLATES: Spiced Arabic Egg Omelette & Rolled Oats
  {
    id: 'rec-eggs-oats',
    title: 'Spiced Arabic Egg Omelette & Rolled Oats',
    match: /omelette.*oats|egg.*oats|arabic.*egg/i,
    summary:
      'Two-part athlete breakfast: a fluffy cumin-spiced 3-egg & fresh tomato omelette cooked alongside warm cinnamon rolled oats for complete protein plus slow-release carbs.',
    prepMin: 5,
    cookMin: 10,
    difficulty: 'Easy',
    hiddenCalorieGuardrail:
      'Weigh rolled oats DRY (70g) before adding water, and measure cooking oil strictly to 1 level tsp (5ml = 40 kcal) — free-pouring oil into an omelette pan easily adds +150 hidden kcal.',
    micros: { fiberG: 9, sodiumMg: 340, potassiumMg: 690, ironMg: 5.4, highlight: 'High Choline, Magnesium & Vitamin B12' },
    ingredients: [
      { item: 'Whole Eggs (3 large, weighed without shell)', amount: '150 g', grams: 150, unit: 'g', kcal: 215, proteinG: 19, carbsG: 1, fatG: 15, note: 'For omelette' },
      { item: 'Rolled Oats (dry weight)', amount: '70 g', grams: 70, unit: 'g', kcal: 272, proteinG: 12, carbsG: 46, fatG: 5, note: 'Weigh dry' },
      { item: 'Fresh Tomato (finely diced)', amount: '100 g', grams: 100, unit: 'g', kcal: 18, proteinG: 1, carbsG: 4, fatG: 0, note: 'For omelette' },
      { item: 'Extra-Virgin Olive Oil (measured)', amount: '5 ml', grams: 5, unit: 'ml', kcal: 40, proteinG: 0, carbsG: 0, fatG: 4.5, note: '1 level tsp' },
      { item: 'Water (for oats)', amount: '240 ml', kcal: 0, proteinG: 0, carbsG: 0, fatG: 0, note: '0 kcal' },
      { item: 'Ground Cumin, Black Pepper, Sea Salt & Cinnamon', amount: '1 tsp total', kcal: 0, proteinG: 0, carbsG: 0, fatG: 0, note: '0 kcal spices' },
    ],
    steps: [
      'Start the oats first: place a small saucepan on the scale, tare to 0, and weigh the exact dry rolled oats. Pour in 240ml water, add 1/2 tsp ground cinnamon and a tiny pinch of salt, then place on medium heat.',
      'Once the oats reach a gentle bubble (about 2 minutes), drop heat to LOW and simmer 4–5 minutes, stirring every 60 seconds with a silicone spatula until thick and creamy. Turn off heat and cover to stay warm.',
      'Prep the omelette while the oats simmer: finely dice the fresh tomato (remove excess watery seeds so the omelette stays fluffy) and crack the whole eggs into a mixing bowl.',
      'Add 1/2 tsp ground cumin, 1/4 tsp sea salt, and cracked black pepper to the eggs. Whisk briskly with a fork for 25–30 seconds until completely uniform and slightly frothy.',
      'Heat an 8-inch non-stick skillet over medium-low heat for 60 seconds. Add the measured 1 tsp (5ml) olive oil and swirl to coat the entire pan evenly.',
      'Sauté the diced tomato for 90 seconds until softened and fragrant, spreading it evenly across the skillet.',
      'Pour the whisked eggs evenly over the tomatoes. Let cook undisturbed for 90 seconds until the bottom sets, then gently tilt the pan and pull the edges inward with a spatula so runny egg flows underneath.',
      'Cook 60–90 seconds more until the top is just set and glossy (do not overcook dry), fold in half onto your plate, and serve immediately alongside the warm cinnamon rolled oats.',
    ],
  },

  // 2. GCC_MEAL_TEMPLATES: High-Protein Ful Medames & Medjool Dates
  {
    id: 'rec-ful-dates',
    title: 'High-Protein Ful Medames & Medjool Dates',
    match: /ful\s*medames/i,
    summary:
      'Classic slow-digesting Levantine/GCC fava bean bowl finished with fresh lemon, cumin, and diced tomato, paired with 2 sweet Medjool dates for steady pre-training glycogen.',
    prepMin: 4,
    cookMin: 6,
    difficulty: 'Easy',
    hiddenCalorieGuardrail:
      'Measure olive oil strictly to 1 tsp (5ml) and count dates accurately (2 Medjool dates = ~48g / 133 kcal) — traditional ful drenched in 3 tbsp oil adds +360 hidden kcal.',
    micros: { fiberG: 14, sodiumMg: 520, potassiumMg: 1080, ironMg: 5.1, highlight: 'High Folate, Iron & Prebiotic Fiber' },
    ingredients: [
      { item: 'Cooked Ful Medames (fava beans, drained)', amount: '280 g', grams: 280, unit: 'g', kcal: 308, proteinG: 21, carbsG: 50, fatG: 2, note: 'Weigh drained' },
      { item: 'Medjool Dates (pitted, ~2 large)', amount: '48 g', grams: 48, unit: 'g', kcal: 133, proteinG: 1, carbsG: 36, fatG: 0, note: 'Weigh pitted' },
      { item: 'Fresh Tomato (finely diced)', amount: '120 g', grams: 120, unit: 'g', kcal: 22, proteinG: 1, carbsG: 5, fatG: 0, note: 'Fresh topping' },
      { item: 'Extra-Virgin Olive Oil (measured)', amount: '5 ml', grams: 5, unit: 'ml', kcal: 40, proteinG: 0, carbsG: 0, fatG: 4.5, note: '1 level tsp' },
      { item: 'Fresh Lemon Juice, Garlic, Cumin, Parsley & Salt', amount: 'To taste', kcal: 5, proteinG: 0, carbsG: 1, fatG: 0, note: 'Low-cal aromatics' },
    ],
    steps: [
      'Drain and rinse the ful medames briefly in a colander, then weigh the exact gram portion into a small saucepan with 40ml (3 tbsp) of water.',
      'Place over medium-low heat and warm for 4–5 minutes, stirring occasionally so the beans heat through without sticking to the bottom.',
      'While warming, finely dice the fresh tomato, mince 1 small clove of garlic, and chop a handful of fresh flat-leaf parsley.',
      'Turn off the heat. Use a fork or potato masher to lightly mash about half the beans right in the pot — this creates a creamy base while keeping hearty whole beans.',
      'Stir in 1/2 tsp ground cumin, the minced garlic, 1 tbsp fresh lemon juice, and a pinch of sea salt until aromatic.',
      'Transfer to a warm bowl, top with the diced tomato and chopped parsley, and drizzle the exact measured 1 tsp (5ml) olive oil over the center.',
      'Pit and weigh the Medjool dates on the side and enjoy together for balanced fiber, plant protein, and quick training energy.',
    ],
  },

  // 3. GCC_MEAL_TEMPLATES: Lean GCC Chicken Machboos Bowl
  {
    id: 'rec-chicken-machboos',
    title: 'Lean GCC Chicken Machboos Bowl',
    match: /chicken.*machboos|machboos/i,
    summary:
      'Authentic Emirati/GCC spiced chicken and fragrant basmati rice infused with bzar, cardamom, and dried lime (loomi), served with fresh homemade dakos tomato salsa.',
    prepMin: 10,
    cookMin: 22,
    difficulty: 'Medium',
    hiddenCalorieGuardrail:
      'Restaurant Machboos uses 3–4 tbsp ghee (+400 kcal). Using 1 measured tsp (5ml) olive oil and weighing rice cooked vs raw strictly guarantees exact macros.',
    micros: { fiberG: 5, sodiumMg: 590, potassiumMg: 910, ironMg: 3.4, highlight: 'Rich in Niacin (B3), Vitamin B6 & Selenium' },
    ingredients: [
      { item: 'Chicken Breast (weighed grilled/cooked, ~230g raw)', amount: '180 g', grams: 180, unit: 'g', kcal: 297, proteinG: 56, carbsG: 0, fatG: 6.5, note: 'Skinless, trimmed' },
      { item: 'Steamed Basmati Rice (weighed cooked, ~85g dry)', amount: '260 g', grams: 260, unit: 'g', kcal: 338, proteinG: 7, carbsG: 74, fatG: 1, note: 'Weigh cooked' },
      { item: 'Fresh Tomato & Onion (for dakos salsa & pot)', amount: '120 g', grams: 120, unit: 'g', kcal: 24, proteinG: 1, carbsG: 5, fatG: 0, note: 'Finely diced' },
      { item: 'Olive Oil (measured)', amount: '5 ml', grams: 5, unit: 'ml', kcal: 40, proteinG: 0, carbsG: 0, fatG: 4.5, note: '1 level tsp' },
      { item: 'GCC Bzar/Baharat, 1 Dried Lime (Loomi), Cardamom, Turmeric', amount: '1.5 tsp', kcal: 0, proteinG: 0, carbsG: 0, fatG: 0, note: '0 kcal spices' },
    ],
    steps: [
      'Rinse raw basmati rice under cold water 3 times until the water runs clear, then soak in warm water for 10 minutes while prepping the chicken.',
      'Pat the skinless chicken breast completely dry with paper towels. Rub evenly with 1 tsp GCC bzar (baharat), 1/4 tsp turmeric, 1/2 tsp sea salt, and black pepper.',
      'Heat a heavy non-stick skillet or grill pan over medium-high heat for 2 minutes. Brush with 1/2 tsp of the measured olive oil and sear the chicken 5–6 minutes per side until deeply golden and internal temp reaches 74°C (no pink inside).',
      'Transfer cooked chicken to a cutting board to rest for 5 minutes (keeps juices locked inside), then weigh the exact cooked portion and slice into strips.',
      'In a medium pot over medium heat, add the remaining 1/2 tsp olive oil, half the diced onion, 3 lightly crushed cardamom pods, and 1 pierced dried lime (loomi). Sauté 2 minutes until fragrant.',
      'Drain the soaked rice, add to the pot with 1/2 tsp bzar, a pinch of salt, and 1.75x water by volume. Bring to a boil, cover tightly with a lid, drop heat to LOW, and steam 13–15 minutes without lifting the lid.',
      'While rice steams, make fresh dakos salsa: finely dice the tomato with the remaining onion, 1 minced garlic clove, 1 tbsp lemon juice, and salt.',
      'Fluff the spiced rice with a fork, weigh your exact cooked portion into a bowl, top with the sliced grilled chicken, and spoon the fresh dakos salsa on the side.',
    ],
  },

  // 4. GCC_MEAL_TEMPLATES: Grilled Shish Tawook, Basmati Rice & Lentil Soup
  {
    id: 'rec-shish-tawook-lentil',
    title: 'Grilled Shish Tawook, Basmati Rice & Lentil Soup',
    match: /shish\s*tawook.*lentil|tawook.*soup/i,
    summary:
      'Complete three-part GCC performance plate: smoky yogurt-and-lemon marinated shish tawook skewers, fluffy steamed basmati rice, and a comforting bowl of Arabic red lentil soup.',
    prepMin: 8,
    cookMin: 16,
    difficulty: 'Easy',
    hiddenCalorieGuardrail:
      'Skip heavy restaurant toum garlic mayo (+280 kcal per scoop) — the yogurt marinade already keeps the chicken tender and juicy at a fraction of the fat.',
    micros: { fiberG: 7, sodiumMg: 640, potassiumMg: 980, ironMg: 4.3, highlight: 'High Lean Protein, Folate & Potassium' },
    ingredients: [
      { item: 'Grilled Shish Tawook Chicken Skewers (cooked weight)', amount: '200 g', grams: 200, unit: 'g', kcal: 300, proteinG: 52, carbsG: 3, fatG: 8, note: 'Yogurt-lemon marinade' },
      { item: 'Steamed Basmati Rice (cooked weight, ~65g dry)', amount: '200 g', grams: 200, unit: 'g', kcal: 260, proteinG: 5, carbsG: 57, fatG: 1, note: 'Weigh cooked' },
      { item: 'Arabic Red Lentil Soup (Shorbat Adas, cooked)', amount: '200 g', grams: 200, unit: 'g', kcal: 148, proteinG: 10, carbsG: 23, fatG: 2, note: '1 small bowl' },
      { item: 'Lemon Wedges, Sumac, Cumin, Garlic & Paprika', amount: '1.5 tsp', kcal: 0, proteinG: 0, carbsG: 0, fatG: 0, note: '0 kcal spices' },
    ],
    steps: [
      'Cut raw chicken breast into uniform 3cm cubes so they cook evenly. Toss in a bowl with 1 tbsp 0% Greek yogurt, 1 tbsp lemon juice, 1/2 tsp paprika, 1/2 tsp garlic powder, 1/4 tsp white pepper, and salt.',
      'Thread the marinated chicken cubes onto metal skewers (or pre-soaked wooden skewers) leaving tiny gaps between pieces for even charring.',
      'Preheat an air fryer to 200°C or a grill pan over medium-high heat for 2 minutes. Grill skewers 10–12 minutes, turning every 3–4 minutes until lightly charred on the edges and cooked through (74°C internal temp).',
      'Meanwhile, steam or reheat your basmati rice until fluffy and weigh the exact cooked gram portion.',
      'For the Arabic red lentil soup: simmer rinsed red lentils with diced onion, 1/2 tsp cumin, 1/4 tsp turmeric, and low-sodium broth for 14 minutes until soft, then blend smooth (or warm prepared lentil soup over medium-low heat for 4 minutes).',
      'Plate the weighed steamed basmati rice, slide the hot shish tawook off the skewers onto the rice, dust with sumac, and serve alongside the warm lentil soup with a fresh squeeze of lemon.',
    ],
  },

  // 5. GCC_MEAL_TEMPLATES: High-Protein Grilled Chicken, Lentil Soup & Rice (Allergen-Free)
  {
    id: 'rec-chicken-lentil-clean',
    title: 'High-Protein Grilled Chicken, Lentil Soup & Rice',
    match: /chicken.*lentil.*rice|lentil.*soup.*rice/i,
    summary:
      'Ultra-clean, 100% allergen-free muscle-building plate pairing dry-rubbed grilled chicken breast, fluffy basmati rice, and warm spiced Arabic red lentil soup.',
    prepMin: 6,
    cookMin: 15,
    difficulty: 'Easy',
    hiddenCalorieGuardrail:
      'Zero dairy, zero gluten, zero nuts. Use dry spices + fresh lemon instead of cream or butter sauces so every gram matches your macro target.',
    micros: { fiberG: 9, sodiumMg: 560, potassiumMg: 1020, ironMg: 4.6, highlight: '100% Allergen-Free · High Iron & Niacin' },
    ingredients: [
      { item: 'Grilled Chicken Breast (cooked weight, ~240g raw)', amount: '190 g', grams: 190, unit: 'g', kcal: 314, proteinG: 59, carbsG: 0, fatG: 6.8, note: 'Dry-rubbed, skinless' },
      { item: 'Steamed Basmati Rice (cooked weight, ~72g dry)', amount: '220 g', grams: 220, unit: 'g', kcal: 286, proteinG: 6, carbsG: 63, fatG: 0.7, note: 'Weigh cooked' },
      { item: 'Arabic Red Lentil Soup (cooked, oil-free)', amount: '200 g', grams: 200, unit: 'g', kcal: 148, proteinG: 10, carbsG: 23, fatG: 2, note: '1 small bowl' },
      { item: 'Cumin, Smoked Paprika, Garlic Powder, Lemon & Sea Salt', amount: '1.5 tsp', kcal: 0, proteinG: 0, carbsG: 0, fatG: 0, note: '0 kcal spices' },
    ],
    steps: [
      'Pat the chicken breast dry with paper towels and slice horizontally into 2 even cutlets so it cooks fast and stays juicy.',
      'Season both sides evenly with 1/2 tsp smoked paprika, 1/2 tsp garlic powder, 1/2 tsp sea salt, black pepper, and a squeeze of fresh lemon juice.',
      'Preheat a non-stick grill pan over medium-high heat (or air fryer at 200°C). Lightly mist with zero-cal cooking spray and cook chicken 5–6 minutes per side until golden and internal temp hits 74°C.',
      'Rest the chicken on a cutting board for 4 minutes, then weigh the exact cooked portion and slice across the grain.',
      'Warm the Arabic red lentil soup in a small pot over medium-low heat for 4 minutes, stirring in 1/4 tsp ground cumin and a squeeze of fresh lemon right before serving.',
      'Weigh the cooked steamed basmati rice into your bowl, top with the sliced grilled chicken, and serve hot alongside the lentil soup.',
    ],
  },

  // 6. GCC_MEAL_TEMPLATES: Herb-Grilled Salmon & Basmati Rice
  {
    id: 'rec-salmon-rice',
    title: 'Herb-Grilled Salmon & Basmati Rice',
    match: /herb.*salmon|salmon.*basmati(?!.*avocado)/i,
    summary:
      'Crispy-edged omega-3 rich Atlantic salmon fillet roasted with lemon, garlic, and dill, paired with fluffy steamed basmati rice and fresh seasoned tomato.',
    prepMin: 5,
    cookMin: 13,
    difficulty: 'Easy',
    hiddenCalorieGuardrail:
      'Salmon naturally provides rich omega-3 fats — roast on parchment paper with zero extra butter or oil so fat stays right on target.',
    micros: { fiberG: 4, sodiumMg: 460, potassiumMg: 1090, ironMg: 2.3, highlight: '2,600mg Omega-3 EPA/DHA & Vitamin D' },
    ingredients: [
      { item: 'Atlantic Salmon Fillet (cooked weight, ~210g raw)', amount: '180 g', grams: 180, unit: 'g', kcal: 374, proteinG: 40, carbsG: 0, fatG: 23, note: 'Skin-on for crispness' },
      { item: 'Steamed Basmati Rice (cooked weight, ~65g dry)', amount: '200 g', grams: 200, unit: 'g', kcal: 260, proteinG: 5, carbsG: 57, fatG: 1, note: 'Weigh cooked' },
      { item: 'Fresh Tomato (sliced or diced)', amount: '100 g', grams: 100, unit: 'g', kcal: 18, proteinG: 1, carbsG: 4, fatG: 0, note: 'Fresh side' },
      { item: 'Lemon Zest & Juice, Fresh Dill, Minced Garlic & Sea Salt', amount: 'To taste', kcal: 0, proteinG: 0, carbsG: 0, fatG: 0, note: '0 kcal aromatics' },
    ],
    steps: [
      'Preheat your air fryer to 195°C (or oven to 200°C) and line the basket/tray with parchment paper so the salmon releases cleanly with zero added oil.',
      'Pat the salmon fillet completely dry with paper towels — dry skin guarantees crispy edges.',
      'Rub the flesh side with 1 minced garlic clove, 1/2 tsp lemon zest, 1 tbsp chopped fresh dill (or dried oregano), 1/2 tsp sea salt, and cracked black pepper.',
      'Place salmon skin-side down and cook for 10–12 minutes (13–14 minutes in oven) until the top is golden and the thickest center flakes easily with a fork (60–63°C internal temp).',
      'While the salmon cooks, weigh your warm steamed basmati rice into a plate and slice the fresh tomato with a pinch of salt and pepper.',
      'Plate the roasted salmon over the rice, squeeze fresh lemon juice over the fillet, and serve immediately.',
    ],
  },

  // 7. SWAP_CATALOG: Grilled Salmon + Basmati Rice & Avocado
  {
    id: 'rec-salmon-avocado',
    title: 'Grilled Salmon + Basmati Rice & Avocado',
    match: /salmon.*avocado/i,
    summary:
      'Anti-inflammatory recovery bowl combining crispy herb-seared salmon, steamed basmati rice, and weighed fresh avocado slices.',
    prepMin: 5,
    cookMin: 12,
    difficulty: 'Easy',
    hiddenCalorieGuardrail:
      'Weigh avocado on a scale (45g = ~1/3 medium avocado = 72 kcal) — eyeballing a whole avocado quietly adds +220 kcal.',
    micros: { fiberG: 6, sodiumMg: 470, potassiumMg: 1250, ironMg: 2.5, highlight: 'Omega-3 EPA/DHA, Vitamin D & Potassium' },
    ingredients: [
      { item: 'Atlantic Salmon Fillet (cooked weight)', amount: '185 g', grams: 185, unit: 'g', kcal: 385, proteinG: 41, carbsG: 0, fatG: 23.5, note: 'Baked or air-fried' },
      { item: 'Steamed Basmati Rice (cooked weight)', amount: '215 g', grams: 215, unit: 'g', kcal: 280, proteinG: 6, carbsG: 61, fatG: 1, note: 'Weigh cooked' },
      { item: 'Fresh Avocado (sliced & weighed)', amount: '45 g', grams: 45, unit: 'g', kcal: 72, proteinG: 1, carbsG: 4, fatG: 6.5, note: '~1/3 medium' },
      { item: 'Lemon Juice, Dill, Garlic & Sea Salt', amount: 'To taste', kcal: 0, proteinG: 0, carbsG: 0, fatG: 0, note: '0 kcal' },
    ],
    steps: [
      'Preheat air fryer to 195°C (or oven to 200°C) lined with parchment paper.',
      'Pat salmon dry, season with minced garlic, lemon zest, dill, sea salt, and black pepper.',
      'Cook 10–12 minutes until golden on top and flaky in the center.',
      'Weigh cooked basmati rice into a bowl, slice and weigh the avocado, and arrange next to the rice.',
      'Place hot salmon on top, squeeze fresh lemon over both salmon and avocado, and serve immediately.',
    ],
  },

  // 8. GCC_MEAL_TEMPLATES: Almarai Greek Yogurt & Medjool Dates Recovery Bowl
  {
    id: 'rec-yogurt-dates',
    title: 'Almarai Greek Yogurt & Medjool Dates Recovery Bowl',
    match: /greek\s*yogurt.*dates|almarai.*yogurt/i,
    summary:
      'Thick, chilled Almarai Greek yogurt topped with naturally sweet chopped Medjool dates and warm cinnamon — fast muscle recovery in 3 minutes flat.',
    prepMin: 3,
    cookMin: 0,
    difficulty: 'Easy',
    hiddenCalorieGuardrail:
      'Weigh the yogurt and pit & weigh the dates (2 dates = ~48g) — adding unmeasured nuts or honey can double the calories in seconds.',
    micros: { fiberG: 4, sodiumMg: 95, potassiumMg: 620, ironMg: 0.7, highlight: 'High Calcium, Probiotics & Potassium' },
    ingredients: [
      { item: 'Almarai 0% / Low-Fat Greek Yogurt', amount: '200 g', grams: 200, unit: 'g', kcal: 168, proteinG: 20, carbsG: 12, fatG: 4, note: 'Chilled, weighed' },
      { item: 'Medjool Dates (pitted & finely chopped, ~2 large)', amount: '48 g', grams: 48, unit: 'g', kcal: 133, proteinG: 1, carbsG: 36, fatG: 0, note: 'Weigh pitted' },
      { item: 'Ground Cinnamon & pinch of Sea Salt', amount: '1/2 tsp', kcal: 0, proteinG: 0, carbsG: 0, fatG: 0, note: '0 kcal flavor' },
    ],
    steps: [
      'Place a chilled bowl on your kitchen scale, tare to 0, and spoon in the exact gram weight of Almarai Greek yogurt.',
      'Pit the Medjool dates, weigh the exact pitted grams, and slice into small bite-sized pieces so you get sweetness in every spoonful.',
      'Scatter the chopped dates over the yogurt, dust with 1/2 tsp ground cinnamon and a tiny pinch of flaky sea salt to make the caramel flavor pop, and enjoy immediately.',
    ],
  },

  // 9. GCC_MEAL_TEMPLATES: High-Protein Chicken Shawarma Wrap
  {
    id: 'rec-shawarma-wrap',
    title: 'High-Protein Chicken Shawarma Wrap',
    match: /chicken\s*shawarma\s*wrap/i,
    summary:
      'Crisp, toasted Arabic flatbread stuffed with spiced grilled chicken strips, crunchy pickles, and light Greek-yogurt garlic sauce.',
    prepMin: 5,
    cookMin: 10,
    difficulty: 'Easy',
    hiddenCalorieGuardrail:
      'Using 0% Greek yogurt garlic sauce instead of oil-based restaurant toum saves 220+ hidden fat calories while keeping full shawarma flavor.',
    micros: { fiberG: 4, sodiumMg: 680, potassiumMg: 540, ironMg: 2.5, highlight: 'High Niacin (B3) & Fast Post-Gym Fuel' },
    ingredients: [
      { item: 'Grilled Chicken Breast Strips (cooked weight)', amount: '130 g', grams: 130, unit: 'g', kcal: 215, proteinG: 40, carbsG: 0, fatG: 4.7, note: 'Shawarma-spiced' },
      { item: 'Thin Arabic Flatbread / Whole-Wheat Saj', amount: '65 g', grams: 65, unit: 'g', kcal: 176, proteinG: 6, carbsG: 34, fatG: 1.5, note: '1 medium wrap' },
      { item: '0% Greek Yogurt Garlic Sauce (yogurt + garlic + lemon)', amount: '35 g', grams: 35, unit: 'g', kcal: 25, proteinG: 3.5, carbsG: 2, fatG: 0.2, note: 'Clean toum swap' },
      { item: 'Olive Oil (for searing/toasting)', amount: '5 ml', grams: 5, unit: 'ml', kcal: 40, proteinG: 0, carbsG: 0, fatG: 4.5, note: '1 level tsp' },
      { item: 'Dill Pickles, Shredded Lettuce, Tomato & Sumac', amount: '60 g', grams: 60, unit: 'g', kcal: 12, proteinG: 0.5, carbsG: 2.5, fatG: 0, note: 'Fresh crunch' },
    ],
    steps: [
      'Slice raw chicken breast into thin 1cm strips and toss with 1 tsp shawarma spice (cumin, coriander, paprika, cardamom, garlic powder), 1 tbsp lemon juice, and salt.',
      'Heat a non-stick skillet over medium-high heat with 1/2 tsp measured olive oil. Sear the chicken strips 5–6 minutes, stirring occasionally, until browned on the edges and cooked through (74°C).',
      'Whisk 35g 0% Greek yogurt with 1/2 clove grated garlic, 1 tsp lemon juice, and a pinch of salt to make your light garlic sauce.',
      'Lay the Arabic flatbread/saj flat, spread the garlic yogurt sauce down the center, then layer the hot chicken strips, sliced pickles, diced tomato, lettuce, and a pinch of sumac.',
      'Fold the bottom edge up, roll tightly into a wrap, and toast seam-side down in the skillet with the remaining 1/2 tsp olive oil for 60–90 seconds per side until golden and crisp.',
      'Slice diagonally in half and serve hot.',
    ],
  },

  // 10. GCC_MEAL_TEMPLATES: Lentil Soup & Medjool Dates Fuel Cup (Allergen-Free)
  {
    id: 'rec-lentil-dates',
    title: 'Lentil Soup & Medjool Dates Fuel Cup',
    match: /lentil\s*soup.*dates/i,
    summary:
      'Light, 100% allergen-free pre- or post-workout fuel pairing warm lemon-cumin Arabic red lentil soup with 2 sweet Medjool dates.',
    prepMin: 2,
    cookMin: 5,
    difficulty: 'Easy',
    hiddenCalorieGuardrail:
      'Count and weigh dates pitted (2 dates = ~48g) and skip fried pita croutons on the soup (+180 kcal) to keep this snack ultra-clean.',
    micros: { fiberG: 11, sodiumMg: 490, potassiumMg: 840, ironMg: 3.9, highlight: '100% Allergen-Free · High Iron & Fiber' },
    ingredients: [
      { item: 'Arabic Red Lentil Soup (cooked, oil-free)', amount: '250 g', grams: 250, unit: 'g', kcal: 185, proteinG: 12, carbsG: 29, fatG: 2.8, note: '1 warm bowl' },
      { item: 'Medjool Dates (pitted, ~2 large)', amount: '48 g', grams: 48, unit: 'g', kcal: 133, proteinG: 1, carbsG: 36, fatG: 0, note: 'Weigh pitted' },
      { item: 'Fresh Lemon Juice & Ground Cumin', amount: '1 tbsp + 1/4 tsp', kcal: 4, proteinG: 0, carbsG: 1, fatG: 0, note: 'Brightens flavor' },
    ],
    steps: [
      'Weigh the cooked Arabic red lentil soup into a small saucepan and warm over medium-low heat for 4–5 minutes, stirring occasionally so it stays velvety.',
      'Remove from heat, pour into a mug or bowl, and stir in 1/4 tsp ground cumin plus 1 tbsp fresh lemon juice.',
      'Pit and weigh the Medjool dates on the side and enjoy together for clean, sustained energy.',
    ],
  },

  // 11. SWAP_CATALOG: Greek Yogurt Protein Bowl + Berries & Honey
  {
    id: 'rec-yogurt-berries',
    title: 'Greek Yogurt Protein Bowl + Berries & Honey',
    match: /yogurt.*berries|greek\s*yogurt.*protein/i,
    summary:
      'Creamy 0% Greek yogurt whipped with vanilla whey isolate and topped with fresh antioxidant berries, weighed granola, and measured raw honey.',
    prepMin: 3,
    cookMin: 0,
    difficulty: 'Easy',
    hiddenCalorieGuardrail:
      'Weigh granola (30g) and raw honey (15g = 1 level tbsp) directly on the scale — pouring straight from the bag/bottle easily adds +220 kcal.',
    micros: { fiberG: 6, sodiumMg: 145, potassiumMg: 530, ironMg: 1.5, highlight: 'High Calcium, Probiotics & Antioxidants' },
    ingredients: [
      { item: '0% Fat Greek Yogurt', amount: '260 g', grams: 260, unit: 'g', kcal: 153, proteinG: 26, carbsG: 10, fatG: 0.5, note: 'Chilled' },
      { item: 'Whey Protein Isolate (Vanilla)', amount: '20 g', grams: 20, unit: 'g', kcal: 76, proteinG: 17, carbsG: 1, fatG: 0.4, note: '~2/3 scoop' },
      { item: 'Mixed Berries (Blueberries / Strawberries)', amount: '120 g', grams: 120, unit: 'g', kcal: 56, proteinG: 1, carbsG: 13, fatG: 0.4, note: 'Washed' },
      { item: 'Low-Sugar Rolled Oat Granola', amount: '35 g', grams: 35, unit: 'g', kcal: 154, proteinG: 4, carbsG: 22, fatG: 5.5, note: 'Weighed' },
      { item: 'Raw Honey (measured)', amount: '15 g', grams: 15, unit: 'g', kcal: 46, proteinG: 0, carbsG: 12, fatG: 0, note: '1 level tbsp' },
    ],
    steps: [
      'Place a bowl on your scale, tare to 0, and weigh 260g chilled 0% Greek yogurt.',
      'Add 20g vanilla whey isolate and whisk vigorously with a spoon for 20 seconds until completely smooth and mousse-like.',
      'Wash and pat dry 120g mixed berries, then arrange on top alongside 35g weighed granola.',
      'Tare the scale again, drizzle exactly 15g raw honey across the bowl, and serve immediately.',
    ],
  },

  // 12. SWAP_CATALOG: 3-Egg Shakshuka + Sourdough Toast
  {
    id: 'rec-shakshuka',
    title: '3-Egg Shakshuka + Sourdough Toast',
    match: /shakshuka/i,
    summary:
      'Spiced tomato-and-pepper shakshuka fortified with extra egg whites for high protein, served with crispy toasted sourdough.',
    prepMin: 5,
    cookMin: 12,
    difficulty: 'Easy',
    hiddenCalorieGuardrail:
      'Measure olive oil to 1 level tsp (5ml = 40 kcal) and weigh your sourdough slices (60g) so calories stay locked in.',
    micros: { fiberG: 7, sodiumMg: 540, potassiumMg: 820, ironMg: 4.2, highlight: 'High Choline, Lycopene & Vitamin A' },
    ingredients: [
      { item: 'Whole Eggs (3 large)', amount: '150 g', grams: 150, unit: 'g', kcal: 215, proteinG: 19, carbsG: 1, fatG: 15, note: 'Jammy yolks' },
      { item: 'Liquid Egg Whites', amount: '100 g', grams: 100, unit: 'g', kcal: 52, proteinG: 11, carbsG: 1, fatG: 0, note: 'Lean protein boost' },
      { item: 'Crushed Tomatoes (no sugar added)', amount: '200 g', grams: 200, unit: 'g', kcal: 64, proteinG: 3, carbsG: 14, fatG: 0.4, note: 'Sauce base' },
      { item: 'Red Bell Pepper & Onion (diced)', amount: '100 g', grams: 100, unit: 'g', kcal: 34, proteinG: 1, carbsG: 7, fatG: 0.2, note: 'Aromatics' },
      { item: 'Sourdough Toast (weighed)', amount: '60 g', grams: 60, unit: 'g', kcal: 156, proteinG: 5, carbsG: 31, fatG: 1, note: '1–2 thin slices' },
      { item: 'Olive Oil (measured)', amount: '5 ml', grams: 5, unit: 'ml', kcal: 40, proteinG: 0, carbsG: 0, fatG: 4.5, note: '1 level tsp' },
      { item: 'Cumin, Smoked Paprika, Garlic, Salt & Parsley', amount: '1 tsp', kcal: 0, proteinG: 0, carbsG: 0, fatG: 0, note: '0 kcal spices' },
    ],
    steps: [
      'Heat a medium non-stick skillet with a lid over medium heat and add 1 measured tsp (5ml) olive oil.',
      'Sauté 100g diced onion and red bell pepper with 1 minced garlic clove, 1/2 tsp cumin, and 1/2 tsp smoked paprika for 3–4 minutes until softened.',
      'Pour in 200g crushed tomatoes, season with sea salt and black pepper, and simmer uncovered for 4 minutes until thickened.',
      'Drizzle 100g liquid egg whites gently around the sauce, then use a spoon to make 3 small wells and crack 1 whole egg into each well.',
      'Cover tightly with a lid and cook on medium-low for 4–5 minutes until all whites are opaque and set while yolks stay jammy.',
      'Toast 60g sourdough bread until crisp, garnish the shakshuka with chopped parsley, and serve hot straight from the pan.',
    ],
  },

  // 13. SWAP_CATALOG: Whey Protein Oats + Banana & Dates
  {
    id: 'rec-whey-oats',
    title: 'Whey Protein Oats + Banana & Dates',
    match: /whey.*oats|protein.*oats|overnight.*oats/i,
    summary:
      'Creamy rolled oats folded with vanilla whey isolate, sliced banana, and chopped Medjool dates for high-energy pre-workout fuel.',
    prepMin: 3,
    cookMin: 5,
    difficulty: 'Easy',
    hiddenCalorieGuardrail:
      'Weigh rolled oats DRY (70g) before adding liquid, and cool the pot 60 seconds before mixing whey so it turns glossy instead of clumping.',
    micros: { fiberG: 9, sodiumMg: 185, potassiumMg: 680, ironMg: 3.4, highlight: 'Rich in Magnesium, Potassium & B6' },
    ingredients: [
      { item: 'Rolled Oats (dry weight)', amount: '70 g', grams: 70, unit: 'g', kcal: 272, proteinG: 12, carbsG: 46, fatG: 5, note: 'Weigh dry' },
      { item: 'Whey Protein Isolate (Vanilla)', amount: '35 g', grams: 35, unit: 'g', kcal: 133, proteinG: 30, carbsG: 2, fatG: 0.7, note: '1 level scoop' },
      { item: 'Fresh Banana (sliced)', amount: '90 g', grams: 90, unit: 'g', kcal: 80, proteinG: 1, carbsG: 21, fatG: 0.3, note: '1 small banana' },
      { item: 'Medjool Dates (pitted & chopped)', amount: '24 g', grams: 24, unit: 'g', kcal: 67, proteinG: 0.5, carbsG: 18, fatG: 0, note: '1 large date' },
      { item: 'Water + Cinnamon & pinch of Salt', amount: '260 ml', kcal: 0, proteinG: 0, carbsG: 0, fatG: 0, note: '0 kcal' },
    ],
    steps: [
      'Weigh 70g dry rolled oats into a small saucepan with 260ml water, 1/2 tsp cinnamon, and a tiny pinch of sea salt.',
      'Bring to a gentle simmer over medium heat, then reduce to LOW and cook 4–5 minutes, stirring frequently until creamy.',
      'Remove from the burner and let cool for 60 seconds (prevents whey protein from clumping).',
      'Stir in 35g whey isolate smoothly, adding 1–2 tbsp extra water if needed for a glossy texture.',
      'Top with 90g sliced banana and 24g chopped Medjool date and serve warm.',
    ],
  },

  // 14. SWAP_CATALOG: Labneh & Zaatar Protein Wrap + Boiled Eggs
  {
    id: 'rec-labneh-wrap',
    title: 'Labneh & Zaatar Protein Wrap + Boiled Eggs',
    match: /labneh|zaatar/i,
    summary:
      'Toasted Levantine breakfast wrap layered with creamy light labneh, dry aromatic zaatar, crisp veggies, and sliced boiled eggs.',
    prepMin: 5,
    cookMin: 8,
    difficulty: 'Easy',
    hiddenCalorieGuardrail:
      'Sprinkle DRY zaatar onto the labneh instead of mixing zaatar with olive oil — saves 120+ oil calories with identical aroma.',
    micros: { fiberG: 8, sodiumMg: 580, potassiumMg: 480, ironMg: 3.2, highlight: 'High Calcium, Choline & Selenium' },
    ingredients: [
      { item: 'High-Protein Tortilla / Whole-Wheat Saj', amount: '65 g', grams: 65, unit: 'g', kcal: 176, proteinG: 8, carbsG: 30, fatG: 2.5, note: '1 wrap' },
      { item: 'Light Labneh', amount: '80 g', grams: 80, unit: 'g', kcal: 108, proteinG: 7, carbsG: 5, fatG: 6.5, note: 'Weighed' },
      { item: 'Boiled Eggs (2 whole + 2 egg whites)', amount: '165 g', grams: 165, unit: 'g', kcal: 177, proteinG: 20, carbsG: 1, fatG: 10, note: 'Boiled 8 min' },
      { item: 'Dry Zaatar Spice Blend', amount: '5 g', grams: 5, unit: 'g', kcal: 16, proteinG: 0.5, carbsG: 2, fatG: 0.7, note: '1 tsp dry' },
      { item: 'Cucumber, Tomato & Fresh Mint', amount: '100 g', grams: 100, unit: 'g', kcal: 18, proteinG: 1, carbsG: 4, fatG: 0, note: 'Fresh crunch' },
    ],
    steps: [
      'Bring a small pot of water to a gentle boil, lower in the eggs with a spoon, and boil 8 minutes for firm whites and creamy yolks.',
      'Transfer eggs to cold water for 2 minutes, peel, and slice (keeping 2 whole eggs + 2 whites for lean macros).',
      'Lay the wrap flat, spread 80g light labneh edge-to-edge, and sprinkle 1 tsp dry zaatar evenly over the labneh.',
      'Layer sliced cucumber, tomato, fresh mint leaves, and the sliced boiled eggs down the center.',
      'Roll tightly and toast seam-side down in a dry non-stick skillet over medium heat for 60 seconds per side until lightly golden.',
    ],
  },

  // 15. SWAP_CATALOG: Grilled Chicken Shawarma Bowl + Garlic Yogurt
  {
    id: 'rec-shawarma-bowl',
    title: 'Grilled Chicken Shawarma Bowl + Garlic Yogurt',
    match: /shawarma\s*bowl/i,
    summary:
      'High-protein grilled chicken shawarma bowl over steamed basmati rice with crisp salad, pickles, and clean 0% Greek-yogurt garlic sauce.',
    prepMin: 8,
    cookMin: 12,
    difficulty: 'Easy',
    hiddenCalorieGuardrail:
      'Swap traditional oil-based toum (300+ kcal) for our 0% Greek yogurt garlic sauce (35 kcal) — full shawarma flavor, 8x fewer calories.',
    micros: { fiberG: 6, sodiumMg: 620, potassiumMg: 940, ironMg: 3.0, highlight: 'High Niacin (B3), B6 & Zinc' },
    ingredients: [
      { item: 'Grilled Chicken Breast (cooked weight, ~230g raw)', amount: '185 g', grams: 185, unit: 'g', kcal: 305, proteinG: 57, carbsG: 0, fatG: 6.7, note: 'Shawarma-spiced' },
      { item: 'Steamed Basmati Rice (cooked weight)', amount: '220 g', grams: 220, unit: 'g', kcal: 286, proteinG: 6, carbsG: 63, fatG: 0.7, note: 'Weigh cooked' },
      { item: '0% Greek Yogurt Garlic Sauce', amount: '60 g', grams: 60, unit: 'g', kcal: 38, proteinG: 6, carbsG: 2.5, fatG: 0.3, note: 'Yogurt + garlic + lemon' },
      { item: 'Olive Oil (measured)', amount: '5 ml', grams: 5, unit: 'ml', kcal: 40, proteinG: 0, carbsG: 0, fatG: 4.5, note: '1 level tsp' },
      { item: 'Shredded Lettuce, Tomato, Pickles & Sumac', amount: '120 g', grams: 120, unit: 'g', kcal: 22, proteinG: 1, carbsG: 4.5, fatG: 0, note: 'Fresh crunch' },
    ],
    steps: [
      'Slice raw chicken breast thinly and toss with 1.5 tsp shawarma spice, 1 tbsp lemon juice, minced garlic, and sea salt.',
      'Preheat an air fryer to 200°C (or grill pan on medium-high) with 1 measured tsp (5ml) olive oil.',
      'Cook chicken 10–12 minutes, tossing halfway, until edges are lightly charred and internal temp reaches 74°C.',
      'Whisk 60g 0% Greek yogurt with 1/2 clove grated garlic, 1 tsp lemon juice, and a pinch of salt.',
      'Assemble 220g weighed cooked rice, chopped salad, pickles, hot shawarma chicken, sumac, and drizzle the garlic yogurt sauce over top.',
    ],
  },

  // 16. SWAP_CATALOG: Lean Beef Kabsa + Cucumber Mint Salad
  {
    id: 'rec-beef-kabsa',
    title: 'Lean Beef Kabsa + Cucumber Mint Salad',
    match: /kabsa/i,
    summary:
      'Tender lean beef cubes simmered with classic Kabsa spices (cloves, cardamom, cinnamon, loomi) and fragrant basmati rice, cooled with fresh cucumber-mint salad.',
    prepMin: 10,
    cookMin: 25,
    difficulty: 'Medium',
    hiddenCalorieGuardrail:
      'Use trimmed lean beef sirloin/topside and 1 measured tsp (5ml) olive oil — skips 350+ kcal of traditional kabsa ghee.',
    micros: { fiberG: 5, sodiumMg: 610, potassiumMg: 980, ironMg: 5.2, highlight: 'High Bioavailable Iron, Zinc & Vitamin B12' },
    ingredients: [
      { item: 'Lean Beef Sirloin / Topside (cooked weight, ~230g raw)', amount: '180 g', grams: 180, unit: 'g', kcal: 335, proteinG: 52, carbsG: 0, fatG: 13, note: 'Visible fat trimmed' },
      { item: 'Spiced Basmati Rice (cooked weight, ~85g dry)', amount: '250 g', grams: 250, unit: 'g', kcal: 325, proteinG: 6.5, carbsG: 71, fatG: 1, note: 'Weigh cooked' },
      { item: 'Cucumber, Tomato, Onion & Fresh Mint Salad', amount: '140 g', grams: 140, unit: 'g', kcal: 28, proteinG: 1, carbsG: 6, fatG: 0, note: 'Fresh side' },
      { item: 'Olive Oil (measured)', amount: '5 ml', grams: 5, unit: 'ml', kcal: 40, proteinG: 0, carbsG: 0, fatG: 4.5, note: '1 level tsp' },
      { item: 'Kabsa Spice, Cardamom, Cinnamon Stick, Cloves & Loomi', amount: '1.5 tsp', kcal: 0, proteinG: 0, carbsG: 0, fatG: 0, note: '0 kcal spices' },
    ],
    steps: [
      'Rinse raw basmati rice until water runs clear and soak 10 minutes. Trim all visible fat from beef and cut into 2.5cm cubes.',
      'Heat 1 tsp (5ml) olive oil in a heavy pot over medium-high heat. Sear beef cubes 4–5 minutes until deeply browned on all sides.',
      'Add diced onion, 1.5 tsp Kabsa spice, 3 crushed cardamom pods, 1 cinnamon stick, 2 cloves, and 1 pierced dried lime. Sauté 2 minutes until fragrant.',
      'Add diced tomato and 350ml hot low-sodium beef broth; cover and simmer 12 minutes until beef is tender.',
      'Stir in drained soaked rice, bring to a gentle boil, cover tightly, and simmer on LOW for 15 minutes until liquid is absorbed.',
      'Rest 5 minutes covered, fluff gently with a fork, and serve alongside diced cucumber-tomato-mint salad tossed with lemon juice.',
    ],
  },

  // 17. SWAP_CATALOG: Shish Tawook Platter + Roasted Potatoes
  {
    id: 'rec-tawook-potatoes',
    title: 'Shish Tawook Platter + Roasted Potatoes',
    match: /tawook.*potato/i,
    summary:
      'Char-grilled garlic-lemon shish tawook skewers served with crispy air-fried herb potatoes and clean garlic yogurt dip.',
    prepMin: 8,
    cookMin: 18,
    difficulty: 'Easy',
    hiddenCalorieGuardrail:
      'Air-fry weighed potato cubes with 1 measured tsp olive oil instead of deep-fried restaurant fries (saves 300+ kcal!).',
    micros: { fiberG: 7, sodiumMg: 580, potassiumMg: 1420, ironMg: 3.1, highlight: 'High Potassium, Vitamin C & Lean Protein' },
    ingredients: [
      { item: 'Grilled Shish Tawook Chicken (cooked weight)', amount: '195 g', grams: 195, unit: 'g', kcal: 293, proteinG: 51, carbsG: 3, fatG: 7.8, note: 'Skewered & grilled' },
      { item: 'White / Baby Potatoes (raw weight, cubed)', amount: '310 g', grams: 310, unit: 'g', kcal: 239, proteinG: 6, carbsG: 54, fatG: 0.3, note: 'Air-fried crisp' },
      { item: '0% Greek Yogurt Garlic Dip', amount: '50 g', grams: 50, unit: 'g', kcal: 32, proteinG: 5, carbsG: 2, fatG: 0.2, note: 'Clean dip' },
      { item: 'Olive Oil (measured)', amount: '5 ml', grams: 5, unit: 'ml', kcal: 40, proteinG: 0, carbsG: 0, fatG: 4.5, note: '1 level tsp' },
      { item: 'Garlic Powder, Paprika, Oregano, Lemon & Sea Salt', amount: '1.5 tsp', kcal: 0, proteinG: 0, carbsG: 0, fatG: 0, note: '0 kcal' },
    ],
    steps: [
      'Wash and cube 310g raw potatoes into uniform 2cm chunks. Toss with 1 tsp measured olive oil, 1/2 tsp paprika, 1/2 tsp oregano, and sea salt.',
      'Air-fry potatoes at 200°C for 16–18 minutes, shaking the basket halfway, until golden and crisp outside.',
      'Meanwhile, thread marinated shish tawook chicken cubes onto skewers and grill over medium-high heat 10–12 minutes (turning every 3 minutes) until lightly charred and 74°C inside.',
      'Whisk 50g 0% Greek yogurt with grated garlic, lemon juice, and salt.',
      'Plate crispy potatoes alongside the hot shish tawook skewers and garlic yogurt dip.',
    ],
  },

  // 18. SWAP_CATALOG: 220g Ribeye / Sirloin Steak + Sweet Potato Mash
  {
    id: 'rec-steak-sweet-potato',
    title: 'Lean Sirloin Steak + Sweet Potato Mash',
    match: /steak|ribeye|sirloin/i,
    summary:
      'Seared lean sirloin steak rich in natural iron and creatine, paired with velvety sweet potato mash and garlic-sautéed greens.',
    prepMin: 6,
    cookMin: 15,
    difficulty: 'Easy',
    hiddenCalorieGuardrail:
      'Trim outer fat cap before cooking and skip butter-basting — sear with 1 measured tsp (5ml) olive oil, rosemary, and garlic for steakhouse crust.',
    micros: { fiberG: 8, sodiumMg: 510, potassiumMg: 1290, ironMg: 5.5, highlight: 'High Bioavailable Iron, Zinc, Vitamin A & B12' },
    ingredients: [
      { item: 'Lean Sirloin Steak (raw trimmed weight, ~175g cooked)', amount: '220 g', grams: 220, unit: 'g', kcal: 363, proteinG: 50, carbsG: 0, fatG: 17, note: 'Weigh raw, trimmed' },
      { item: 'Sweet Potato (raw peeled & cubed)', amount: '270 g', grams: 270, unit: 'g', kcal: 232, proteinG: 4.3, carbsG: 54, fatG: 0.3, note: 'Boiled & mashed' },
      { item: 'Green Beans or Baby Spinach', amount: '120 g', grams: 120, unit: 'g', kcal: 36, proteinG: 2.5, carbsG: 7, fatG: 0.2, note: 'Pan-sautéed' },
      { item: 'Olive Oil (measured)', amount: '5 ml', grams: 5, unit: 'ml', kcal: 40, proteinG: 0, carbsG: 0, fatG: 4.5, note: '1 level tsp' },
      { item: 'Sea Salt, Cracked Pepper, Rosemary, Garlic & Cinnamon', amount: 'To taste', kcal: 0, proteinG: 0, carbsG: 0, fatG: 0, note: '0 kcal' },
    ],
    steps: [
      'Peel and cube 270g sweet potato into 2cm pieces. Boil in lightly salted water for 10–12 minutes until fork-tender, drain, and mash smooth with a pinch of sea salt and cinnamon.',
      'Pat 220g trimmed sirloin steak completely dry with paper towels and season generously on both sides with coarse sea salt and cracked black pepper.',
      'Heat a cast-iron or heavy skillet over high heat until lightly smoking. Add 1 tsp measured olive oil and lay the steak away from you.',
      'Sear 3–4 minutes per side (for 2.5cm thick steak, medium-rare ~57°C), tossing in a smashed garlic clove and rosemary sprig during the final minute.',
      'Transfer steak to a warm cutting board and rest a full 5 minutes so juices redistribute before slicing against the grain.',
      'Toss 120g green beans or spinach into the hot skillet for 2 minutes until bright green and crisp-tender, then plate alongside the sweet potato mash and sliced steak.',
    ],
  },

  // 19. SWAP_CATALOG: Grilled Sea Bass + Quinoa & Lemon Greens
  {
    id: 'rec-sea-bass-quinoa',
    title: 'Grilled Sea Bass + Quinoa & Lemon Greens',
    match: /sea\s*bass|quinoa/i,
    summary:
      'Delicate, flaky sea bass fillets seared crisp with lemon and herbs over nutty tri-color quinoa and steamed green veggies.',
    prepMin: 6,
    cookMin: 14,
    difficulty: 'Easy',
    hiddenCalorieGuardrail:
      'Weigh quinoa DRY (70g) before simmering and measure olive oil to 1 tsp (5ml) so this lean-cut meal stays exact.',
    micros: { fiberG: 7, sodiumMg: 460, potassiumMg: 1050, ironMg: 3.9, highlight: 'High Complete Plant+Marine Protein & Magnesium' },
    ingredients: [
      { item: 'Sea Bass Fillet (raw weight, skin-on)', amount: '220 g', grams: 220, unit: 'g', kcal: 214, proteinG: 41, carbsG: 0, fatG: 4.5, note: 'Weigh raw' },
      { item: 'Quinoa (dry weight, yields ~210g cooked)', amount: '75 g', grams: 75, unit: 'g', kcal: 276, proteinG: 10.5, carbsG: 48, fatG: 4.5, note: 'Weigh dry, rinse' },
      { item: 'Broccoli / Asparagus / Green Beans', amount: '150 g', grams: 150, unit: 'g', kcal: 51, proteinG: 4, carbsG: 10, fatG: 0.5, note: 'Steamed crisp' },
      { item: 'Olive Oil (measured)', amount: '5 ml', grams: 5, unit: 'ml', kcal: 40, proteinG: 0, carbsG: 0, fatG: 4.5, note: '1 level tsp' },
      { item: 'Lemon Zest & Juice, Garlic, Parsley & Sea Salt', amount: 'To taste', kcal: 0, proteinG: 0, carbsG: 0, fatG: 0, note: '0 kcal' },
    ],
    steps: [
      'Rinse 75g dry quinoa thoroughly in a fine-mesh strainer, then simmer in 160ml salted water covered on LOW for 13–14 minutes until fluffy.',
      'Pat 220g sea bass fillets completely dry and season with sea salt, black pepper, garlic powder, and lemon zest.',
      'Heat a non-stick skillet over medium-high heat with 1 tsp measured olive oil. Place fillets skin-side down, pressing gently for 20 seconds so the skin stays flat.',
      'Sear skin-side down 4 minutes until crisp, flip carefully, and cook 2–3 minutes more until opaque and flaky.',
      'Steam 150g greens for 3 minutes until bright green, toss with lemon juice, and plate with fluffy quinoa and crispy sea bass.',
    ],
  },

  // 20. SWAP_CATALOG: High-Protein Chicken Alfredo Pasta (Light)
  {
    id: 'rec-chicken-alfredo',
    title: 'High-Protein Chicken Alfredo Pasta (Light)',
    match: /alfredo|pasta/i,
    summary:
      'Velvety garlic-parmesan chicken pasta powered by blended low-fat cottage cheese instead of heavy cream — massive protein, half the calories.',
    prepMin: 6,
    cookMin: 14,
    difficulty: 'Easy',
    hiddenCalorieGuardrail:
      'Weigh pasta DRY (85g) before boiling and blend low-fat cottage cheese instead of heavy cream (saves 320+ fat calories!).',
    micros: { fiberG: 5, sodiumMg: 590, potassiumMg: 780, ironMg: 3.1, highlight: 'High Glycogen Reload & Calcium' },
    ingredients: [
      { item: 'Dry Pasta (Penne or Fettuccine)', amount: '85 g', grams: 85, unit: 'g', kcal: 306, proteinG: 11, carbsG: 62, fatG: 1.5, note: 'Weigh dry' },
      { item: 'Chicken Breast (raw, diced)', amount: '185 g', grams: 185, unit: 'g', kcal: 222, proteinG: 42, carbsG: 0, fatG: 4.8, note: 'Weigh raw' },
      { item: 'Low-Fat Cottage Cheese (blended smooth)', amount: '80 g', grams: 80, unit: 'g', kcal: 66, proteinG: 9, carbsG: 3, fatG: 1.8, note: 'Creamy sauce base' },
      { item: 'Parmesan Cheese (finely grated)', amount: '15 g', grams: 15, unit: 'g', kcal: 65, proteinG: 5.5, carbsG: 0.5, fatG: 4.3, note: 'Weighed' },
      { item: 'Garlic, Italian Herbs, Black Pepper & Pasta Water', amount: '60 ml', kcal: 0, proteinG: 0, carbsG: 0, fatG: 0, note: 'Emulsifies sauce' },
    ],
    steps: [
      'Boil 85g dry pasta in generously salted water until al dente (9–10 minutes). Before draining, scoop out 60ml (1/4 cup) of starchy pasta water.',
      'Season 185g diced raw chicken breast with Italian herbs, garlic powder, salt, and pepper. Sear in a non-stick skillet misted with spray over medium-high heat for 6–7 minutes until golden and 74°C inside.',
      'Blend 80g low-fat cottage cheese, 15g grated parmesan, 1 small garlic clove, cracked black pepper, and 60ml warm pasta water for 30 seconds until completely silky.',
      'Turn skillet heat down to LOW (important: high heat curdles cottage cheese!). Add drained pasta and pour in the blended sauce.',
      'Toss continuously for 60–90 seconds until the sauce clings glossily to every piece of pasta and chicken. Serve immediately.',
    ],
  },

  // 21. SWAP_CATALOG: Tandoori Chicken Skewers + Warm Flatbread
  {
    id: 'rec-tandoori-flatbread',
    title: 'Tandoori Chicken Skewers + Warm Flatbread',
    match: /tandoori/i,
    summary:
      'Smoky, spiced tandoori yogurt-marinated chicken skewers served with warm whole-wheat flatbread and cooling cucumber mint raita.',
    prepMin: 8,
    cookMin: 12,
    difficulty: 'Easy',
    hiddenCalorieGuardrail:
      'Use 0% Greek yogurt for both the tandoori marinade and raita dip, and weigh your flatbread (100g) instead of ordering buttered restaurant naan (+280 kcal).',
    micros: { fiberG: 6, sodiumMg: 610, potassiumMg: 890, ironMg: 3.4, highlight: 'High Niacin (B3), Calcium & Turmeric' },
    ingredients: [
      { item: 'Chicken Breast Cubes (raw weight)', amount: '220 g', grams: 220, unit: 'g', kcal: 264, proteinG: 49.5, carbsG: 0, fatG: 5.7, note: 'Weigh raw' },
      { item: 'Whole-Wheat Flatbread / Tandoori Roti', amount: '100 g', grams: 100, unit: 'g', kcal: 265, proteinG: 9, carbsG: 51, fatG: 2.5, note: 'Warmed' },
      { item: '0% Greek Yogurt (marinade + cucumber raita)', amount: '80 g', grams: 80, unit: 'g', kcal: 47, proteinG: 8, carbsG: 3, fatG: 0.2, note: 'Divided' },
      { item: 'Olive Oil (measured)', amount: '5 ml', grams: 5, unit: 'ml', kcal: 40, proteinG: 0, carbsG: 0, fatG: 4.5, note: '1 level tsp' },
      { item: 'Cucumber, Red Onion, Tandoori Masala, Ginger, Garlic & Lemon', amount: '90 g', grams: 90, unit: 'g', kcal: 18, proteinG: 0.8, carbsG: 4, fatG: 0, note: 'Aromatics & crunch' },
    ],
    steps: [
      'Mix 40g of the 0% Greek yogurt with 1.5 tsp tandoori masala, 1 tsp grated ginger-garlic, 1 tbsp lemon juice, and 1/2 tsp sea salt.',
      'Toss 220g raw chicken cubes in the marinade, thread onto skewers, and brush lightly with 1 tsp measured olive oil.',
      'Air-fry at 200°C (or grill on medium-high) for 10–12 minutes, turning halfway, until lightly charred and 74°C inside.',
      'Mix the remaining 40g Greek yogurt with finely diced cucumber, chopped mint, a pinch of cumin, and salt for cooling raita.',
      'Warm the flatbread for 30 seconds in a dry pan and serve with hot tandoori skewers, sliced red onion, lemon, and raita.',
    ],
  },

  // 22. SWAP_CATALOG: Double Whey Shake + 3 Medjool Dates
  {
    id: 'rec-whey-shake-dates',
    title: 'Double Whey Shake + 3 Medjool Dates',
    match: /double\s*whey|whey\s*shake/i,
    summary:
      'Ultra-fast post-workout muscle-synthesis combo delivering 45g+ whey isolate protein with 3 natural Medjool dates for rapid glycogen refill.',
    prepMin: 2,
    cookMin: 0,
    difficulty: 'Easy',
    hiddenCalorieGuardrail:
      'Use level scoops (weigh 50g powder on a scale — heaped scoops vary by 25%) and count exactly 3 pitted dates (~55g).',
    micros: { fiberG: 4, sodiumMg: 190, potassiumMg: 640, ironMg: 0.8, highlight: '5g+ Natural Leucine Trigger' },
    ingredients: [
      { item: 'Whey Protein Isolate (1.5–2 level scoops)', amount: '52 g', grams: 52, unit: 'g', kcal: 198, proteinG: 45, carbsG: 3, fatG: 1, note: 'Weighed level' },
      { item: 'Medjool Dates (pitted, 3 small/medium)', amount: '55 g', grams: 55, unit: 'g', kcal: 152, proteinG: 1, carbsG: 41, fatG: 0, note: 'Weigh pitted' },
      { item: 'Cold Water + Ice Cubes', amount: '350 ml', kcal: 0, proteinG: 0, carbsG: 0, fatG: 0, note: '0 kcal' },
    ],
    steps: [
      'Pour 350ml ice-cold water into a shaker bottle first (prevents powder sticking to the bottom).',
      'Weigh 52g whey protein isolate, add to the shaker with 3–4 ice cubes, seal tightly, and shake vigorously for 20 seconds.',
      'Enjoy immediately alongside 3 pitted Medjool dates within 60 minutes of finishing your workout.',
    ],
  },

  // 23. SWAP_CATALOG: Almarai High-Protein Milk + Handful Almonds
  {
    id: 'rec-protein-milk-almonds',
    title: 'Almarai High-Protein Milk + Handful Almonds',
    match: /protein\s*milk|almarai.*milk|almonds/i,
    summary:
      'Zero-prep portable snack combining chilled GCC high-protein milk with weighed roasted almonds for sustained satiety and Vitamin E.',
    prepMin: 1,
    cookMin: 0,
    difficulty: 'Easy',
    hiddenCalorieGuardrail:
      'Weigh almonds strictly to 18g (~15 almonds = 104 kcal) — eating straight from the bag easily turns a 100 kcal handful into 350 kcal.',
    micros: { fiberG: 3, sodiumMg: 180, potassiumMg: 620, ironMg: 0.9, highlight: 'High Calcium, Vitamin E & Magnesium' },
    ingredients: [
      { item: 'Almarai High-Protein Milk (1 bottle)', amount: '330 ml', grams: 330, unit: 'ml', kcal: 215, proteinG: 27, carbsG: 20, fatG: 3, note: 'Served chilled' },
      { item: 'Raw or Dry-Roasted Almonds (weighed)', amount: '18 g', grams: 18, unit: 'g', kcal: 104, proteinG: 3.8, carbsG: 3.8, fatG: 9, note: '~15 almonds' },
    ],
    steps: [
      'Shake the chilled 330ml Almarai High-Protein Milk bottle well for 10 seconds.',
      'Weigh exactly 18g almonds into a small cup (about 15 whole almonds) rather than eating from the bag.',
      'Enjoy together as a zero-prep desk, car, or post-gym snack.',
    ],
  },

  // 24. SWAP_CATALOG: Cottage Cheese + Pineapple & Honey
  {
    id: 'rec-cottage-pineapple',
    title: 'Cottage Cheese + Pineapple & Honey',
    match: /cottage\s*cheese/i,
    summary:
      'Slow-digesting pre-sleep casein protein bowl with enzyme-rich fresh pineapple chunks and a measured drizzle of raw honey.',
    prepMin: 3,
    cookMin: 0,
    difficulty: 'Easy',
    hiddenCalorieGuardrail:
      'Use low-fat (1–2%) cottage cheese and weigh honey strictly to 10g (2 tsp) for exact evening macros.',
    micros: { fiberG: 2, sodiumMg: 540, potassiumMg: 340, ironMg: 0.5, highlight: 'Slow-Release Casein & Bromelain' },
    ingredients: [
      { item: 'Low-Fat Cottage Cheese (1–2%)', amount: '240 g', grams: 240, unit: 'g', kcal: 197, proteinG: 27, carbsG: 8, fatG: 5, note: 'Rich in casein' },
      { item: 'Fresh Pineapple Chunks (weighed)', amount: '120 g', grams: 120, unit: 'g', kcal: 60, proteinG: 0.6, carbsG: 16, fatG: 0.1, note: 'Fresh, not syrup' },
      { item: 'Raw Honey (measured)', amount: '10 g', grams: 10, unit: 'g', kcal: 30, proteinG: 0, carbsG: 8, fatG: 0, note: '2 level tsp' },
    ],
    steps: [
      'Weigh 240g chilled low-fat cottage cheese into a bowl.',
      'Top with 120g fresh diced pineapple chunks (avoid canned-in-syrup pineapple which adds hidden sugar).',
      'Drizzle exactly 10g raw honey over top, add a light pinch of cinnamon if desired, and enjoy 30–60 minutes before bed.',
    ],
  },
];

function computeBaseTotals(ingredients: RecipeIngredient[]) {
  const proteinG = ingredients.reduce((s, i) => s + i.proteinG, 0);
  const carbsG = ingredients.reduce((s, i) => s + i.carbsG, 0);
  const fatG = ingredients.reduce((s, i) => s + i.fatG, 0);
  const kcal = Math.round(proteinG * 4 + carbsG * 4 + fatG * 9);
  return {
    kcal,
    proteinG: Number(proteinG.toFixed(1)),
    carbsG: Number(carbsG.toFixed(1)),
    fatG: Number(fatG.toFixed(1)),
  };
}

const BASE_META: Record<string, { category: RecipeCategory; tags: string[] }> = {
  'rec-eggs-oats': { category: 'breakfast', tags: ['GCC Classic', 'Dairy-Free', 'Pre-Workout'] },
  'rec-ful-dates': { category: 'breakfast', tags: ['GCC Classic', 'High Fiber', 'Dairy-Free', 'Egg-Free'] },
  'rec-chicken-machboos': { category: 'gcc', tags: ['GCC Classic', 'High Protein', 'Dairy-Free', 'Egg-Free'] },
  'rec-shish-tawook-lentil': { category: 'gcc', tags: ['GCC Classic', 'High Protein', 'Egg-Free'] },
  'rec-chicken-lentil-clean': { category: 'mains', tags: ['High Protein', 'Dairy-Free', 'Egg-Free', 'High Fiber'] },
  'rec-salmon-avocado': { category: 'mains', tags: ['High Protein', 'Omega-3', 'Dairy-Free', 'Egg-Free'] },
  'rec-salmon-rice': { category: 'mains', tags: ['High Protein', 'Omega-3', 'Dairy-Free', 'Egg-Free'] },
  'rec-yogurt-dates': { category: 'snacks', tags: ['Quick 10m', 'GCC Classic', 'Cut-Friendly', 'Egg-Free'] },
  'rec-shawarma-bowl': { category: 'gcc', tags: ['GCC Classic', 'High Protein', 'Egg-Free'] },
  'rec-shawarma-wrap': { category: 'gcc', tags: ['GCC Classic', 'High Protein', 'Quick 10m', 'Egg-Free'] },
  'rec-lentil-dates': { category: 'snacks', tags: ['GCC Classic', 'Ramadan', 'Dairy-Free', 'Egg-Free', 'Cut-Friendly'] },
  'rec-yogurt-berries': { category: 'breakfast', tags: ['High Protein', 'Quick 10m', 'Egg-Free'] },
  'rec-shakshuka': { category: 'breakfast', tags: ['GCC Classic', 'Dairy-Free'] },
  'rec-whey-oats': { category: 'breakfast', tags: ['High Protein', 'Pre-Workout', 'Egg-Free'] },
  'rec-labneh-wrap': { category: 'breakfast', tags: ['GCC Classic', 'Quick 10m'] },
  'rec-beef-kabsa': { category: 'gcc', tags: ['GCC Classic', 'High Protein', 'Mass Gain', 'Dairy-Free', 'Egg-Free'] },
  'rec-tawook-potatoes': { category: 'gcc', tags: ['GCC Classic', 'High Protein', 'Egg-Free'] },
  'rec-steak-sweet-potato': { category: 'mains', tags: ['High Protein', 'Mass Gain', 'Dairy-Free', 'Egg-Free'] },
  'rec-sea-bass-quinoa': { category: 'mains', tags: ['High Protein', 'Cut-Friendly', 'Dairy-Free', 'Egg-Free'] },
  'rec-chicken-alfredo': { category: 'mains', tags: ['High Protein', 'Mass Gain', 'Egg-Free'] },
  'rec-tandoori-flatbread': { category: 'mains', tags: ['High Protein', 'Egg-Free'] },
  'rec-whey-shake-dates': { category: 'snacks', tags: ['Quick 10m', 'High Protein', 'Egg-Free', 'Cut-Friendly'] },
  'rec-protein-milk-almonds': { category: 'snacks', tags: ['Quick 10m', 'Cut-Friendly', 'Egg-Free'] },
  'rec-cottage-pineapple': { category: 'snacks', tags: ['Quick 10m', 'Cut-Friendly', 'Egg-Free'] },
};

function resolveMeta(base: BaseRecipeDef): { category: RecipeCategory; tags: string[] } {
  if (base.category) return { category: base.category, tags: base.tags ?? [] };
  return BASE_META[base.id] ?? { category: 'mains', tags: ['High Protein'] };
}

function scaleRecipeToTarget(base: BaseRecipeDef, targetKcal: number): MealRecipe {
  const baseTotals = computeBaseTotals(base.ingredients);
  const rawScale = baseTotals.kcal > 0 && targetKcal > 0 ? targetKcal / baseTotals.kcal : 1;
  // Clamp scaling to realistic culinary bounds (0.55x to 1.8x)
  const scale = Math.min(1.8, Math.max(0.55, rawScale));

  const scaledIngredients: RecipeIngredient[] = base.ingredients.map((ing) => {
    if (ing.kcal === 0 && !ing.grams) return ing;
    const scaledGrams = ing.grams ? Math.max(5, Math.round((ing.grams * scale) / 5) * 5) : undefined;
    const exactRatio = ing.grams && scaledGrams ? scaledGrams / ing.grams : scale;
    const proteinG = Number((ing.proteinG * exactRatio).toFixed(1));
    const carbsG = Number((ing.carbsG * exactRatio).toFixed(1));
    const fatG = Number((ing.fatG * exactRatio).toFixed(1));
    const kcal = Math.round(proteinG * 4 + carbsG * 4 + fatG * 9);
    const amount = scaledGrams && ing.unit ? `${scaledGrams} ${ing.unit}` : ing.amount;
    return {
      ...ing,
      grams: scaledGrams,
      amount,
      kcal,
      proteinG,
      carbsG,
      fatG,
    };
  });

  const totals = computeBaseTotals(scaledIngredients);
  const meta = resolveMeta(base);

  return {
    id: base.id,
    title: base.title,
    category: meta.category,
    tags: meta.tags,
    summary: base.summary,
    prepMin: base.prepMin,
    cookMin: base.cookMin,
    difficulty: base.difficulty,
    hiddenCalorieGuardrail: base.hiddenCalorieGuardrail,
    verifiedTotals: {
      kcal: totals.kcal,
      proteinG: Math.round(totals.proteinG),
      carbsG: Math.round(totals.carbsG),
      fatG: Math.round(totals.fatG),
    },
    micros: {
      fiberG: Math.max(1, Math.round(base.micros.fiberG * scale)),
      sodiumMg: Math.round(base.micros.sodiumMg * scale),
      potassiumMg: Math.round(base.micros.potassiumMg * scale),
      ironMg: Number((base.micros.ironMg * scale).toFixed(1)),
      highlight: base.micros.highlight,
    },
    ingredients: scaledIngredients,
    steps: base.steps,
  };
}

const ALL_BASE_RECIPES: BaseRecipeDef[] = [...BASE_RECIPES, ...EXTRA_LIBRARY_RECIPES];

export const ALL_RECIPES_LIBRARY: MealRecipe[] = ALL_BASE_RECIPES.map((base) => {
  const totals = computeBaseTotals(base.ingredients);
  const meta = resolveMeta(base);
  return {
    id: base.id,
    title: base.title,
    category: meta.category,
    tags: meta.tags,
    summary: base.summary,
    prepMin: base.prepMin,
    cookMin: base.cookMin,
    difficulty: base.difficulty,
    hiddenCalorieGuardrail: base.hiddenCalorieGuardrail,
    verifiedTotals: {
      kcal: totals.kcal,
      proteinG: Math.round(totals.proteinG),
      carbsG: Math.round(totals.carbsG),
      fatG: Math.round(totals.fatG),
    },
    micros: base.micros,
    ingredients: base.ingredients.map((ing) => ({
      ...ing,
      kcal: Math.round(ing.proteinG * 4 + ing.carbsG * 4 + ing.fatG * 9),
    })),
    steps: base.steps,
  };
});

export function getRecipeForMeal(nameEn: string, kcal: number, proteinG: number, carbsG: number, fatG: number): MealRecipe {
  const norm = nameEn.trim().toLowerCase();
  const exact = ALL_BASE_RECIPES.find((r) => r.title.toLowerCase() === norm);
  if (exact) {
    return scaleRecipeToTarget(exact, kcal);
  }
  const found = ALL_BASE_RECIPES.find((r) => r.match.test(nameEn));
  if (found) {
    return scaleRecipeToTarget(found, kcal);
  }

  // Exact macro-verified fallback for custom user meals
  const safeP = Math.max(10, Math.round(proteinG));
  const safeC = Math.max(10, Math.round(carbsG));
  const safeF = Math.max(3, Math.round(fatG));
  const rawProteinG = Math.max(90, Math.round((safeP / 0.225) / 5) * 5);
  const dryCarbG = Math.max(35, Math.round((safeC / 0.78) / 5) * 5);
  const oilMl = safeF >= 10 ? 5 : 0;

  const fallbackIngredients: RecipeIngredient[] = [
    {
      item: 'Lean Protein Source (raw weight)',
      amount: `${rawProteinG} g`,
      grams: rawProteinG,
      unit: 'g',
      kcal: Math.round(safeP * 4 + Math.max(0, safeF - (oilMl ? 4.5 : 0)) * 9),
      proteinG: safeP,
      carbsG: 0,
      fatG: Math.max(0, Number((safeF - (oilMl ? 4.5 : 0)).toFixed(1))),
      note: 'Weigh raw',
    },
    {
      item: 'Complex Carb Base (dry weight)',
      amount: `${dryCarbG} g`,
      grams: dryCarbG,
      unit: 'g',
      kcal: Math.round(safeC * 4),
      proteinG: 0,
      carbsG: safeC,
      fatG: 0,
      note: 'Weigh dry',
    },
    { item: 'Fresh Vegetables / Greens', amount: '130 g', grams: 130, unit: 'g', kcal: 24, proteinG: 1.5, carbsG: 4.5, fatG: 0, note: 'Steamed or fresh' },
    ...(oilMl
      ? [{ item: 'Measured Olive Oil', amount: `${oilMl} ml`, grams: oilMl, unit: 'ml' as const, kcal: 40, proteinG: 0, carbsG: 0, fatG: 4.5, note: '1 level tsp' }]
      : []),
    { item: 'Dry Spices, Lemon, Garlic & Sea Salt', amount: 'To taste', kcal: 0, proteinG: 0, carbsG: 0, fatG: 0, note: '0 kcal' },
  ];

  const totals = computeBaseTotals(fallbackIngredients);
  return {
    id: 'rec-custom',
    title: nameEn,
    category: 'mains',
    tags: ['Custom'],
    summary: `${nameEn} — portioned on a digital scale to hit ${totals.kcal} kcal (${Math.round(totals.proteinG)}g protein, ${Math.round(totals.carbsG)}g carbs, ${Math.round(totals.fatG)}g fat) with zero hidden calories.`,
    prepMin: 7,
    cookMin: 14,
    difficulty: 'Easy',
    hiddenCalorieGuardrail:
      'Weigh proteins RAW and grains DRY on a digital kitchen scale. Measure cooking oil with a 1 tsp spoon (5ml = 40 kcal) — never free-pour.',
    verifiedTotals: {
      kcal: totals.kcal,
      proteinG: Math.round(totals.proteinG),
      carbsG: Math.round(totals.carbsG),
      fatG: Math.round(totals.fatG),
    },
    micros: {
      fiberG: Math.max(4, Math.round(safeC * 0.1)),
      sodiumMg: 510,
      potassiumMg: 780,
      ironMg: 3.2,
      highlight: 'Balanced Electrolytes & Complete Amino Profile',
    },
    ingredients: fallbackIngredients,
    steps: [
      `Weigh ${rawProteinG}g raw lean protein on a digital scale, pat dry with paper towels, and season generously with dry spices, garlic powder, lemon juice, and sea salt.`,
      `Weigh ${dryCarbG}g dry carb base (rice, oats, or pasta) and cook in salted water until tender with zero added butter.`,
      `Preheat a non-stick skillet over medium-high heat (or air fryer to 200°C)${oilMl ? ` with ${oilMl}ml (1 measured tsp) olive oil` : ' misted with zero-cal spray'}.`,
      'Cook protein 5–6 minutes per side until deeply golden and fully cooked through (74°C for poultry). Let rest 4 minutes before slicing.',
      'Steam or prep 130g fresh vegetables, plate alongside your cooked carb base and sliced protein, and serve immediately.',
    ],
  };
}
