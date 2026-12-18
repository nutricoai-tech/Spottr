export interface MealRecipe {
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
  ingredients: Array<{ item: string; amount: string; note?: string }>;
  steps: string[];
}

const RECIPES: Array<{ match: RegExp; recipe: MealRecipe }> = [
  {
    match: /oats|whey|protein.*oat|overnight/i,
    recipe: {
      summary:
        'Slow-digesting rolled oats paired with fast-absorbing whey isolate and natural Medjool dates for steady gym energy without a mid-morning crash.',
      prepMin: 3,
      cookMin: 5,
      difficulty: 'Easy',
      hiddenCalorieGuardrail:
        'Weigh oats DRY (70g) before cooking and avoid extra peanut butter or unmeasured honey — 1 extra tablespoon of PB adds +100 kcal.',
      micros: { fiberG: 9, sodiumMg: 185, potassiumMg: 620, ironMg: 3.4, highlight: 'Rich in Magnesium & B6' },
      ingredients: [
        { item: 'Rolled Oats (dry weight)', amount: '70 g', note: 'Weigh dry' },
        { item: 'Whey Protein Isolate (Vanilla)', amount: '35 g', note: '1 level scoop' },
        { item: 'Low-Fat Milk or Unsweetened Almond Milk', amount: '220 ml' },
        { item: 'Fresh Banana (sliced)', amount: '90 g', note: '~1 small banana' },
        { item: 'Medjool Dates (pitted & chopped)', amount: '25 g', note: '2 small dates' },
        { item: 'Cinnamon & pinch of sea salt', amount: '1/2 tsp', note: '0 kcal flavor' },
      ],
      steps: [
        'Weigh 70g dry rolled oats into a small pot with 220ml milk + 60ml water and a pinch of salt.',
        'Simmer on medium-low heat for 4–5 minutes, stirring until creamy (do not boil dry).',
        'Remove from heat and let cool for 60 seconds so the whey does not clump.',
        'Stir in 35g whey protein isolate and cinnamon until glossy and smooth.',
        'Top with 90g sliced banana and 25g chopped dates. Serve immediately.',
      ],
    },
  },
  {
    match: /shakshuka|egg/i,
    recipe: {
      summary:
        'High-protein GCC-style spiced tomato shakshuka with whole eggs + extra egg whites to maximize protein while keeping saturated fat tightly controlled.',
      prepMin: 5,
      cookMin: 12,
      difficulty: 'Easy',
      hiddenCalorieGuardrail:
        'Measure exactly 1 tsp (5ml) olive oil for the pan — free-pouring oil into shakshuka easily adds +180 hidden kcal.',
      micros: { fiberG: 7, sodiumMg: 540, potassiumMg: 780, ironMg: 4.1, highlight: 'High Choline, Lycopene & Vitamin A' },
      ingredients: [
        { item: 'Whole Eggs', amount: '3 large', note: '~150 g' },
        { item: 'Liquid Egg Whites', amount: '120 g', note: 'Pure lean protein' },
        { item: 'Crushed Tomatoes (no sugar added)', amount: '200 g' },
        { item: 'Red Bell Pepper & Onion (diced)', amount: '100 g' },
        { item: 'Extra-Virgin Olive Oil', amount: '5 ml', note: '1 measured tsp' },
        { item: 'Sourdough Toast (weighed)', amount: '60 g', note: '1–2 thin slices' },
        { item: 'Cumin, Smoked Paprika, Garlic, Salt', amount: '1 tsp', note: '0 kcal' },
      ],
      steps: [
        'Heat a non-stick skillet over medium heat and add 1 measured teaspoon (5ml) of olive oil.',
        'Sauté 100g diced onion and bell pepper with garlic, cumin, and paprika for 3 minutes.',
        'Pour in 200g crushed tomatoes and simmer for 4 minutes until thickened.',
        'Pour in 120g egg whites gently, then make 3 wells and crack the 3 whole eggs inside.',
        'Cover with a lid and cook 4–5 minutes until whites are set and yolks are jammy. Serve with 60g toasted sourdough.',
      ],
    },
  },
  {
    match: /yogurt|greek/i,
    recipe: {
      summary:
        'Ultra-lean 0% Greek yogurt bowl loaded with antioxidant berries and measured raw honey — 42g complete protein in 3 minutes flat.',
      prepMin: 3,
      cookMin: 0,
      difficulty: 'Easy',
      hiddenCalorieGuardrail:
        'Use 0% fat Greek yogurt and weigh granola/honey strictly — unmeasured granola adds 200+ kcal in seconds.',
      micros: { fiberG: 6, sodiumMg: 140, potassiumMg: 510, ironMg: 1.5, highlight: 'High Calcium & Probiotics' },
      ingredients: [
        { item: '0% Fat Greek Yogurt', amount: '280 g' },
        { item: 'Whey Isolate (Vanilla/Berry)', amount: '20 g', note: '~2/3 scoop' },
        { item: 'Mixed Berries (Blueberries/Strawberries)', amount: '120 g' },
        { item: 'Low-Sugar Rolled Oat Granola', amount: '30 g', note: 'Weighed' },
        { item: 'Raw Honey', amount: '15 g', note: '1 measured tbsp' },
      ],
      steps: [
        'Weigh 280g 0% Greek yogurt into a chilled bowl.',
        'Whisk in 20g whey isolate until thick and pudding-like.',
        'Top with 120g washed berries and 30g weighed granola.',
        'Drizzle exactly 15g (1 tbsp) raw honey over top and enjoy.',
      ],
    },
  },
  {
    match: /labneh|wrap|zaatar/i,
    recipe: {
      summary:
        'Fast Levantine high-protein breakfast wrap combining creamy light labneh, aromatic zaatar, fresh crunch, and boiled eggs.',
      prepMin: 5,
      cookMin: 7,
      difficulty: 'Easy',
      hiddenCalorieGuardrail:
        'Do NOT soak the zaatar in olive oil — sprinkle dry zaatar directly onto the labneh to save 120+ oil calories.',
      micros: { fiberG: 8, sodiumMg: 580, potassiumMg: 460, ironMg: 3.1, highlight: 'High Calcium & Selenium' },
      ingredients: [
        { item: 'High-Protein Tortilla / Whole-Wheat Saj', amount: '65 g', note: '1 wrap' },
        { item: 'Light Labneh', amount: '80 g' },
        { item: 'Boiled Eggs', amount: '3 large', note: '2 whole + 1 white' },
        { item: 'Dry Zaatar Spice Blend', amount: '5 g', note: '1 tsp dry' },
        { item: 'Cucumber, Tomato & Fresh Mint', amount: '100 g' },
      ],
      steps: [
        'Boil eggs for 7–8 minutes for firm whites and creamy yolks, then peel and slice.',
        'Spread 80g light labneh evenly across the 65g protein wrap.',
        'Sprinkle 1 tsp dry zaatar (no extra oil), then layer cucumber, tomato, mint, and sliced eggs.',
        'Roll tightly and toast in a dry skillet for 60 seconds per side until golden.',
      ],
    },
  },
  {
    match: /machboos|kabsa/i,
    recipe: {
      summary:
        'Authentic GCC spiced chicken/beef rice engineered for athletes — full baharat, loomi, and cardamom flavor with zero excess ghee.',
      prepMin: 10,
      cookMin: 25,
      difficulty: 'Medium',
      hiddenCalorieGuardrail:
        'Traditional restaurant Machboos/Kabsa uses 3–4 tbsp ghee (+400 kcal). Cooking at home with 1 tsp olive oil keeps the exact target calories!',
      micros: { fiberG: 5, sodiumMg: 620, potassiumMg: 890, ironMg: 3.8, highlight: 'High Vitamin B3, B12 & Selenium' },
      ingredients: [
        { item: 'Chicken Breast or Lean Beef (raw weight)', amount: '220 g', note: 'Weigh raw, trimmed' },
        { item: 'Basmati Rice (raw weight)', amount: '85 g', note: 'Yields ~240g cooked' },
        { item: 'Onion & Tomato (finely diced)', amount: '120 g' },
        { item: 'Olive Oil', amount: '5 ml', note: '1 measured tsp' },
        { item: 'Baharat, Dried Lime (Loomi), Cardamom, Turmeric', amount: '1.5 tsp', note: '0 kcal' },
        { item: 'Low-Sodium Chicken Broth / Water', amount: '220 ml' },
      ],
      steps: [
        'Rinse 85g raw basmati rice until water runs clear and soak for 10 minutes.',
        'Season 220g raw chicken breast/lean beef cubes with baharat, turmeric, salt, and black pepper.',
        'Heat 1 tsp (5ml) olive oil in a heavy pot on medium-high; sear protein 4 minutes until browned.',
        'Add diced onion, tomato, crushed cardamom, and pierced loomi; sauté 3 minutes.',
        'Pour in 220ml broth and drained rice. Bring to a boil, cover tightly, and simmer on LOW for 15 minutes.',
        'Rest 5 minutes covered, fluff with a fork, and serve with fresh cucumber-mint salad.',
      ],
    },
  },
  {
    match: /shawarma|tawook|chicken/i,
    recipe: {
      summary:
        'High-protein grilled chicken shawarma / shish tawook bowl with creamy garlic Greek-yogurt sauce instead of heavy mayo toum.',
      prepMin: 8,
      cookMin: 12,
      difficulty: 'Easy',
      hiddenCalorieGuardrail:
        'Swap traditional restaurant toum (300+ kcal oil-based mayo) for our 0% Greek yogurt garlic sauce (35 kcal) — identical flavor, 8x fewer calories!',
      micros: { fiberG: 6, sodiumMg: 610, potassiumMg: 920, ironMg: 2.9, highlight: 'High Niacin (B3) & Zinc' },
      ingredients: [
        { item: 'Chicken Breast (raw, sliced thin)', amount: '220 g', note: 'Weigh raw' },
        { item: 'Cooked Basmati Rice or Roasted Potatoes', amount: '220 g', note: 'Weigh cooked' },
        { item: '0% Greek Yogurt + Crushed Garlic + Lemon', amount: '60 g', note: 'Clean garlic sauce' },
        { item: 'Olive Oil Spray or 1 tsp Olive Oil', amount: '5 ml' },
        { item: 'Shawarma / Tawook Spice + Sumac + Pickles', amount: '1.5 tsp', note: '0 kcal' },
        { item: 'Shredded Lettuce, Tomato & Parsley', amount: '120 g' },
      ],
      steps: [
        'Toss 220g raw sliced chicken breast with shawarma/tawook spice, lemon juice, garlic powder, and salt.',
        'Preheat an air fryer to 200°C (or grill pan on medium-high) with 1 tsp measured oil.',
        'Cook chicken 10–12 minutes (turning halfway) until charred edges and internal temp reaches 74°C.',
        'Whisk 60g 0% Greek yogurt with minced garlic, lemon juice, and salt for your clean garlic sauce.',
        'Assemble 220g cooked rice/potatoes, fresh salad, pickles, grilled chicken, and drizzle garlic sauce.',
      ],
    },
  },
  {
    match: /salmon|sea bass|fish/i,
    recipe: {
      summary:
        'Omega-3 powerhouse fillet seared crisp with steamed basmati rice/quinoa and fresh citrus greens to lower training inflammation.',
      prepMin: 5,
      cookMin: 12,
      difficulty: 'Easy',
      hiddenCalorieGuardrail:
        'Salmon already has natural healthy fats — cook on parchment or with zero-cal spray instead of butter to stay right on macro target.',
      micros: { fiberG: 5, sodiumMg: 480, potassiumMg: 1040, ironMg: 2.4, highlight: '2,400mg Omega-3 EPA/DHA & Vitamin D' },
      ingredients: [
        { item: 'Fresh Salmon or Sea Bass Fillet (raw)', amount: '200 g', note: 'Weigh raw' },
        { item: 'Cooked Basmati Rice or Quinoa', amount: '210 g', note: 'Weigh cooked' },
        { item: 'Avocado (measured) or Olive Oil', amount: '40 g', note: '~1/4 avocado' },
        { item: 'Broccoli / Asparagus / Green Beans', amount: '140 g' },
        { item: 'Lemon Juice, Dill, Garlic, Black Pepper', amount: 'To taste', note: '0 kcal' },
      ],
      steps: [
        'Pat the 200g fish fillet completely dry with paper towels; season with lemon zest, garlic, dill, and salt.',
        'Air-fry at 195°C for 10–12 minutes (or bake at 200°C for 13 minutes) until flaky and golden.',
        'Steam or microwave 140g green veggies for 3 minutes until bright green and crisp-tender.',
        'Plate 210g cooked rice/quinoa, veggies, seared fillet, 40g sliced avocado, and fresh lemon juice.',
      ],
    },
  },
  {
    match: /steak|ribeye|sirloin|beef/i,
    recipe: {
      summary:
        'Iron- and creatine-rich lean sirloin steak paired with silky sweet potato mash for maximum post-lifting muscle glycogen reload.',
      prepMin: 5,
      cookMin: 14,
      difficulty: 'Easy',
      hiddenCalorieGuardrail:
        'Trim visible fat cap before weighing raw (220g) and skip butter-basting — use rosemary, garlic, and sea salt for steakhouse flavor.',
      micros: { fiberG: 7, sodiumMg: 520, potassiumMg: 1120, ironMg: 5.4, highlight: 'High Bioavailable Iron, Zinc & B12' },
      ingredients: [
        { item: 'Lean Sirloin Steak (raw, trimmed)', amount: '220 g', note: 'Weigh raw' },
        { item: 'Sweet Potato (peeled & cubed)', amount: '240 g', note: 'Weigh raw' },
        { item: 'Olive Oil', amount: '5 ml', note: '1 measured tsp' },
        { item: 'Green Beans / Baby Spinach', amount: '120 g' },
        { item: 'Sea Salt, Cracked Pepper, Rosemary, Garlic', amount: 'To taste', note: '0 kcal' },
      ],
      steps: [
        'Boil or microwave 240g cubed sweet potato for 10 minutes until fork-tender, then mash with salt and cinnamon.',
        'Pat 220g steak dry and season generously with salt and cracked black pepper.',
        'Sear in a ripping-hot cast-iron skillet with 1 tsp oil for 3–4 minutes per side (medium-rare ~57°C).',
        'Rest steak on a board for 5 full minutes so juices stay locked inside, then slice against the grain.',
        'Sauté 120g greens in the same pan for 2 minutes and plate with sweet potato mash.',
      ],
    },
  },
  {
    match: /pasta|alfredo/i,
    recipe: {
      summary:
        'High-protein creamy chicken pasta built with blended cottage cheese / light cream cheese instead of heavy cream — huge volume, clean macros.',
      prepMin: 6,
      cookMin: 14,
      difficulty: 'Easy',
      hiddenCalorieGuardrail:
        'Weigh pasta DRY (85g) before boiling and use blended low-fat cottage cheese instead of heavy cream (saves 320+ kcal!).',
      micros: { fiberG: 5, sodiumMg: 590, potassiumMg: 740, ironMg: 3.0, highlight: 'High Glycogen Carb Reload & Calcium' },
      ingredients: [
        { item: 'Dry Pasta (Penne or Fettuccine)', amount: '85 g', note: 'Weigh dry' },
        { item: 'Chicken Breast (raw, diced)', amount: '190 g' },
        { item: 'Low-Fat Cottage Cheese or Light Cream Cheese', amount: '70 g', note: 'Blended smooth' },
        { item: 'Parmesan Cheese (grated)', amount: '15 g', note: 'Weighed' },
        { item: 'Garlic, Italian Herbs, Pasta Water', amount: '60 ml', note: 'Silky sauce' },
      ],
      steps: [
        'Boil 85g dry pasta in salted water until al dente; save 60ml starchy pasta water before draining.',
        'Season and sear 190g diced chicken breast in a non-stick pan with zero-cal spray for 6–7 minutes.',
        'Blend 70g low-fat cottage cheese with 15g parmesan, garlic, and 60ml warm pasta water until silky.',
        'Turn heat to LOW, toss drained pasta and chicken with the sauce for 60 seconds until glossy.',
      ],
    },
  },
  {
    match: /shake|milk|cottage|snack|date/i,
    recipe: {
      summary:
        'Rapid-absorption protein + clean carb snack engineered to bridge long gaps between meals and keep muscle protein synthesis peaked.',
      prepMin: 2,
      cookMin: 0,
      difficulty: 'Easy',
      hiddenCalorieGuardrail:
        'Count dates/nuts strictly (3 dates = 75 kcal; 15g almonds = 90 kcal) — mindless handfuls can quietly add 250+ kcal.',
      micros: { fiberG: 4, sodiumMg: 160, potassiumMg: 580, ironMg: 1.4, highlight: 'Fast Leucine Trigger (3.5g+)' },
      ingredients: [
        { item: 'Whey Protein Isolate or High-Protein Milk', amount: '40 g / 330 ml' },
        { item: 'Medjool Dates or Fresh Fruit', amount: '45 g', note: '3 small dates' },
        { item: 'Ice Cubes + Cold Water', amount: '250 ml' },
      ],
      steps: [
        'Add 250ml cold water + ice to a shaker bottle.',
        'Measure 1 level scoop (or 330ml protein milk) and shake vigorously for 20 seconds.',
        'Pair with 3 measured Medjool dates (or weighed fruit) for instant workout fuel.',
      ],
    },
  },
];

export function getRecipeForMeal(nameEn: string, kcal: number, proteinG: number, carbsG: number, fatG: number): MealRecipe {
  const found = RECIPES.find((r) => r.match.test(nameEn));
  if (found) return found.recipe;

  const rawProteinG = Math.max(120, Math.round(proteinG * 3.8));
  const dryCarbG = Math.max(50, Math.round(carbsG * 1.25));
  return {
    summary: `${nameEn} — precision-portioned to deliver exactly ${kcal} kcal (${proteinG}g protein, ${carbsG}g carbs, ${fatG}g fat) with zero hidden cooking calories.`,
    prepMin: 7,
    cookMin: 14,
    difficulty: 'Easy',
    hiddenCalorieGuardrail:
      'Weigh proteins RAW and grains DRY on a digital kitchen scale. Measure cooking oil with a 1 tsp spoon (5ml = 40 kcal) — never free-pour.',
    micros: {
      fiberG: Math.max(4, Math.round(carbsG * 0.1)),
      sodiumMg: 520,
      potassiumMg: 780,
      ironMg: 3.2,
      highlight: 'Balanced Electrolytes & Complete Amino Profile',
    },
    ingredients: [
      { item: 'Primary Lean Protein (raw weight)', amount: `${rawProteinG} g`, note: 'Weigh raw' },
      { item: 'Complex Carb Base (dry weight)', amount: `${dryCarbG} g`, note: 'Weigh dry' },
      { item: 'Fresh Vegetables / Greens', amount: '130 g' },
      { item: 'Measured Olive Oil', amount: '5 ml', note: '1 tsp max' },
      { item: 'Dry Spices, Lemon, Garlic & Sea Salt', amount: 'To taste', note: '0 kcal' },
    ],
    steps: [
      `Weigh ${rawProteinG}g raw protein and season generously with zero-calorie dry spices, garlic, and lemon.`,
      `Cook ${dryCarbG}g dry carb base in salted water/broth until tender (no butter or extra oil).`,
      'Heat a non-stick skillet or air fryer at 200°C with 1 measured teaspoon (5ml) of olive oil.',
      'Cook protein 10–12 minutes until golden and fully cooked through.',
      'Plate with 130g steamed/fresh vegetables and serve immediately to hit your exact planned macros.',
    ],
  };
}
