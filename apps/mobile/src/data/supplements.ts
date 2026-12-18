export interface SupplementItem {
  id: string;
  name: string;
  category: 'Performance' | 'Vitamins & Minerals' | 'Recovery & Sleep' | 'Protein & Hydration';
  dose: string;
  timing: string;
  tier: 'Tier 1 · Gold Standard' | 'Tier 2 · High Value';
  benefits: string;
  howToTake: string;
  caution: string;
  defaultInStack: boolean;
}

export const SUPPLEMENT_CATALOG: SupplementItem[] = [
  {
    id: 'supp-creatine',
    name: 'Creatine Monohydrate',
    category: 'Performance',
    dose: '5g daily',
    timing: 'Anytime (or post-workout with carbs)',
    tier: 'Tier 1 · Gold Standard',
    benefits: 'Increases ATP power output, rep strength, lean muscle fullness, and cognitive focus under fatigue.',
    howToTake: 'Take 5g every single day (including rest days). No loading phase required. Drink an extra 500ml water daily.',
    caution: 'Expect 0.5–1.5 kg intracellular water gain in week 1 — that is muscle hydration, not fat.',
    defaultInStack: true,
  },
  {
    id: 'supp-vit-d3k2',
    name: 'Vitamin D3 + K2',
    category: 'Vitamins & Minerals',
    dose: '2,000–4,000 IU D3 + 100mcg K2',
    timing: 'With breakfast or largest fat-containing meal',
    tier: 'Tier 1 · Gold Standard',
    benefits: 'Supports testosterone/hormone balance, bone density, mood, and immunity — especially critical with indoor GCC AC lifestyles.',
    howToTake: 'Always take with a meal containing healthy fats (eggs, olive oil, salmon) for maximum absorption.',
    caution: 'Verify blood 25(OH)D levels every 6–12 months with your doctor before exceeding 4,000 IU/day.',
    defaultInStack: true,
  },
  {
    id: 'supp-omega3',
    name: 'Omega-3 Fish Oil (EPA/DHA)',
    category: 'Recovery & Sleep',
    dose: '2,000–3,000mg combined EPA + DHA',
    timing: 'With lunch or dinner',
    tier: 'Tier 1 · Gold Standard',
    benefits: 'Reduces joint inflammation from heavy lifting, supports cardiovascular health, and aids muscle recovery.',
    howToTake: 'Check the back label for combined EPA + DHA (not just total fish oil). Choose Halal-certified fish gelatin capsules.',
    caution: 'Consult a physician if you take blood-thinning medications.',
    defaultInStack: true,
  },
  {
    id: 'supp-magnesium',
    name: 'Magnesium Glycinate',
    category: 'Recovery & Sleep',
    dose: '300–400mg elemental magnesium',
    timing: '45 minutes before sleep',
    tier: 'Tier 1 · Gold Standard',
    benefits: 'Improves deep sleep quality, nervous system relaxation, HRV recovery, and prevents nighttime muscle cramps.',
    howToTake: 'Use Magnesium Glycinate (gentle on digestion, calming). Avoid Magnesium Oxide which absorbs poorly.',
    caution: 'Keep total supplemental magnesium under 400mg unless advised by a doctor.',
    defaultInStack: true,
  },
  {
    id: 'supp-whey',
    name: 'Whey Protein Isolate (Halal)',
    category: 'Protein & Hydration',
    dose: '1 scoop (25–30g protein)',
    timing: 'Post-workout or convenient protein gap filler',
    tier: 'Tier 1 · Gold Standard',
    benefits: 'Fast-digesting complete leucine-rich protein to hit daily protein targets cleanly without excess calories.',
    howToTake: 'Mix 1 scoop with 250ml cold water or blend into oats/smoothies. It is food convenience, not magic.',
    caution: 'Choose Whey Isolate if lactose-sensitive, or Pea/Rice blend if dairy-free.',
    defaultInStack: true,
  },
  {
    id: 'supp-electrolytes',
    name: 'Electrolytes (Na / K / Mg)',
    category: 'Protein & Hydration',
    dose: '1,000mg Na · 200mg K · 60mg Mg',
    timing: 'Intra-workout (or Suhoor in Ramadan)',
    tier: 'Tier 2 · High Value',
    benefits: 'Prevents dehydration, headaches, and strength drop-off during heavy sweat sessions and hot UAE/GCC summers.',
    howToTake: 'Mix 1 sugar-free packet into 750ml cold water and sip throughout training.',
    caution: 'Adjust sodium intake if you have high blood pressure.',
    defaultInStack: true,
  },
  {
    id: 'supp-zinc',
    name: 'Zinc Picolinate + Vitamin C',
    category: 'Vitamins & Minerals',
    dose: '15–25mg Zinc + 500mg Vitamin C',
    timing: 'With dinner (never empty stomach)',
    tier: 'Tier 2 · High Value',
    benefits: 'Supports immune resilience, skin/tissue repair, and healthy metabolic & hormone function for hard-training athletes.',
    howToTake: 'Always take with food to avoid nausea; avoid stacking at the exact same minute as high-dose calcium.',
    caution: 'Do not exceed 40mg elemental zinc daily long-term.',
    defaultInStack: false,
  },
  {
    id: 'supp-caffeine',
    name: 'Caffeine / Clean Pre-Workout',
    category: 'Performance',
    dose: '150–250mg (or 1–2 espresso shots)',
    timing: '30 min pre-workout (strict 8h+ before sleep)',
    tier: 'Tier 1 · Gold Standard',
    benefits: 'Sharpens focus, lowers perceived exertion (RPE), and boosts top-set strength output.',
    howToTake: 'Use strategically on heavy lower/upper days. Never take within 8 hours of bedtime so HRV and deep sleep stay protected.',
    caution: 'Keep total daily caffeine below 400mg; skip if pregnant or caffeine-sensitive.',
    defaultInStack: false,
  },
];
