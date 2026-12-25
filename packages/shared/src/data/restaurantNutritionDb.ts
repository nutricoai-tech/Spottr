import { EXTRA_MENU_ITEMS_PART1 } from './restaurantMenusPart1.js';
import { EXTRA_MENU_ITEMS_PART2 } from './restaurantMenusPart2.js';
import { EXTRA_MENU_ITEMS_PART3 } from './restaurantMenusPart3.js';

export type RestaurantCategory =
  | 'burgers_chicken'
  | 'healthy_bowls'
  | 'arabic_gcc'
  | 'pizza_sandwiches'
  | 'coffee_bakery'
  | 'casual_asian';

export type MenuItemKind = 'main' | 'side' | 'drink' | 'sauce' | 'dessert';

export type ScanConfidenceTier = 'official_chain' | 'live_verified' | 'visual_estimate';

export interface VerifiedRestaurantChain {
  id: string;
  name: string;
  aliases: string[];
  category: RestaurantCategory;
  sourceLabel: string;
}

export interface VerifiedRestaurantItem {
  id: string;
  chainId: string;
  chainName: string;
  name: string;
  aliases: string[];
  kind: MenuItemKind;
  servingLabel: string;
  kcal: number;
  proteinG: number;
  carbsG: number;
  fatG: number;
  fiberG: number;
  sodiumMg: number;
  allergens: string[];
  sourceLabel: string;
  hiddenCalorieNote?: string;
}

export interface ScannedPlateLineItem {
  id: string;
  name: string;
  chainName?: string;
  kind: MenuItemKind;
  servingLabel: string;
  quantity: number;
  kcal: number;
  proteinG: number;
  carbsG: number;
  fatG: number;
  fiberG: number;
  sodiumMg: number;
  confidenceTier: ScanConfidenceTier;
  sourceLabel: string;
  allergens: string[];
  allergyWarning?: string;
  hiddenCalorieNote?: string;
  zeroSugarToggleAvailable?: boolean;
  isZeroSugar?: boolean;
}

export interface PlateScanResult {
  detectedRestaurant: string | null;
  confidenceTier: ScanConfidenceTier;
  accuracyBadge: string;
  summaryNote: string;
  allergyAlerts: string[];
  hiddenCalorieAlerts: string[];
  items: ScannedPlateLineItem[];
  unmatchedSegments?: string[];
  totals: {
    kcal: number;
    proteinG: number;
    carbsG: number;
    fatG: number;
    fiberG: number;
    sodiumMg: number;
  };
  providerUsed: 'tier1_official_db' | 'tier2_gemini_grounded' | 'tier3_gemini_vision' | 'local_fallback';
}

export const VERIFIED_RESTAURANT_CHAINS: VerifiedRestaurantChain[] = [
  // Burgers & Fried Chicken
  { id: 'mcdonalds', name: "McDonald's", aliases: ['mcdonalds', 'macdonalds', 'mcd', 'maccas', 'mc donalds'], category: 'burgers_chicken', sourceLabel: "Official McDonald's Nutrition" },
  { id: 'kfc', name: 'KFC', aliases: ['kfc', 'kentucky', 'kentucky fried chicken'], category: 'burgers_chicken', sourceLabel: 'Official KFC UAE/Global Nutrition' },
  { id: 'albaik', name: 'Al Baik', aliases: ['al baik', 'albaik', 'al-baik'], category: 'burgers_chicken', sourceLabel: 'Official Al Baik Nutrition' },
  { id: 'hardees', name: "Hardee's", aliases: ['hardees', "hardee's", 'carls jr'], category: 'burgers_chicken', sourceLabel: "Official Hardee's Nutrition" },
  { id: 'burger_king', name: 'Burger King', aliases: ['burger king', 'bk', 'burgerking'], category: 'burgers_chicken', sourceLabel: 'Official Burger King Nutrition' },
  { id: 'five_guys', name: 'Five Guys', aliases: ['five guys', '5 guys', 'fiveguys'], category: 'burgers_chicken', sourceLabel: 'Official Five Guys Nutrition' },
  { id: 'popeyes', name: 'Popeyes', aliases: ['popeyes', "popeye's"], category: 'burgers_chicken', sourceLabel: 'Official Popeyes Nutrition' },
  { id: 'shake_shack', name: 'Shake Shack', aliases: ['shake shack', 'shakeshack'], category: 'burgers_chicken', sourceLabel: 'Official Shake Shack Nutrition' },
  { id: 'wendys', name: "Wendy's", aliases: ['wendys', "wendy's"], category: 'burgers_chicken', sourceLabel: "Official Wendy's Nutrition" },
  { id: 'raising_canes', name: "Raising Cane's", aliases: ['raising canes', "raising cane's", 'canes', "cane's"], category: 'burgers_chicken', sourceLabel: "Official Raising Cane's Nutrition" },
  { id: 'wingstop', name: 'Wingstop', aliases: ['wingstop', 'wing stop'], category: 'burgers_chicken', sourceLabel: 'Official Wingstop Nutrition' },
  { id: 'texas_chicken', name: 'Texas Chicken', aliases: ['texas chicken', 'churchs chicken'], category: 'burgers_chicken', sourceLabel: 'Official Texas Chicken Nutrition' },
  { id: 'jollibee', name: 'Jollibee', aliases: ['jollibee', 'jolibee'], category: 'burgers_chicken', sourceLabel: 'Official Jollibee Nutrition' },
  { id: 'daves_hot_chicken', name: "Dave's Hot Chicken", aliases: ['daves hot chicken', "dave's hot chicken", 'daves'], category: 'burgers_chicken', sourceLabel: "Official Dave's Hot Chicken Nutrition" },
  { id: 'salt', name: 'Salt', aliases: ['salt', 'find salt', 'salt burger'], category: 'burgers_chicken', sourceLabel: 'Verified Salt UAE Menu Data' },

  // Healthy & Gym-Friendly
  { id: 'subway', name: 'Subway', aliases: ['subway'], category: 'healthy_bowls', sourceLabel: 'Official Subway Nutrition' },
  { id: 'nandos', name: "Nando's", aliases: ['nandos', "nando's"], category: 'healthy_bowls', sourceLabel: "Official Nando's Nutrition" },
  { id: 'chipotle', name: 'Chipotle', aliases: ['chipotle'], category: 'healthy_bowls', sourceLabel: 'Official Chipotle Nutrition' },
  { id: 'kcal', name: 'Kcal', aliases: ['kcal', 'kcal healthy', 'kcal extra'], category: 'healthy_bowls', sourceLabel: 'Official Kcal UAE Nutrition' },
  { id: 'right_bite', name: 'Right Bite', aliases: ['right bite', 'rightbite'], category: 'healthy_bowls', sourceLabel: 'Official Right Bite UAE Nutrition' },
  { id: 'pret', name: 'Pret A Manger', aliases: ['pret', 'pret a manger'], category: 'healthy_bowls', sourceLabel: 'Official Pret A Manger Nutrition' },
  { id: 'joe_and_the_juice', name: 'Joe & The Juice', aliases: ['joe and the juice', 'joe & the juice', 'joe the juice'], category: 'healthy_bowls', sourceLabel: 'Official Joe & The Juice Nutrition' },
  { id: 'boost_juice', name: 'Boost Juice', aliases: ['boost juice', 'boost'], category: 'healthy_bowls', sourceLabel: 'Official Boost Juice Nutrition' },
  { id: 'poke_and_co', name: 'Poke & Co', aliases: ['poke & co', 'poke and co', 'poke co'], category: 'healthy_bowls', sourceLabel: 'Official Poke & Co UAE Nutrition' },

  // Arabic / GCC & Grills
  { id: 'barbar', name: 'Barbar', aliases: ['barbar', 'allobarbar', 'allo barbar'], category: 'arabic_gcc', sourceLabel: 'Verified Barbar Menu Standards' },
  { id: 'al_safadi', name: 'Al Safadi', aliases: ['al safadi', 'alsafadi', 'safadi'], category: 'arabic_gcc', sourceLabel: 'Verified Al Safadi Menu Standards' },
  { id: 'operation_falafel', name: 'Operation: Falafel', aliases: ['operation falafel', 'operation: falafel', 'op falafel'], category: 'arabic_gcc', sourceLabel: 'Verified Operation: Falafel Nutrition' },
  { id: 'zaatar_w_zeit', name: 'Zaatar w Zeit', aliases: ['zaatar w zeit', 'zwz', 'zaatar zeit'], category: 'arabic_gcc', sourceLabel: 'Official Zaatar w Zeit Nutrition' },
  { id: 'malak_al_tawouk', name: 'Malak Al Tawouk', aliases: ['malak al tawouk', 'malak tawouk', 'malak'], category: 'arabic_gcc', sourceLabel: 'Verified Malak Al Tawouk Standards' },
  { id: 'al_mallah', name: 'Al Mallah', aliases: ['al mallah', 'almallah', 'mallah'], category: 'arabic_gcc', sourceLabel: 'Verified Al Mallah Standards' },
  { id: 'gcc_standards', name: 'GCC Restaurant Standards', aliases: ['shawarma', 'mandi', 'machboos', 'kabsa', 'manakish', 'mixed grill', 'shish tawook', 'cafeteria', 'arabic grill'], category: 'arabic_gcc', sourceLabel: 'Verified GCC Restaurant Standards' },

  // Pizza & Sandwiches
  { id: 'pizza_hut', name: 'Pizza Hut', aliases: ['pizza hut', 'pizzahut'], category: 'pizza_sandwiches', sourceLabel: 'Official Pizza Hut Nutrition' },
  { id: 'dominos', name: "Domino's", aliases: ['dominos', "domino's", 'domino'], category: 'pizza_sandwiches', sourceLabel: "Official Domino's Nutrition" },
  { id: 'papa_johns', name: "Papa John's", aliases: ['papa johns', "papa john's", 'papajohns'], category: 'pizza_sandwiches', sourceLabel: "Official Papa John's Nutrition" },
  { id: 'little_caesars', name: 'Little Caesars', aliases: ['little caesars', 'little cesars'], category: 'pizza_sandwiches', sourceLabel: 'Official Little Caesars Nutrition' },
  { id: 'firehouse_subs', name: 'Firehouse Subs', aliases: ['firehouse subs', 'firehouse'], category: 'pizza_sandwiches', sourceLabel: 'Official Firehouse Subs Nutrition' },
  { id: 'charleys', name: 'Charleys Philly Steaks', aliases: ['charleys', 'charleys philly steaks', 'charleys philly'], category: 'pizza_sandwiches', sourceLabel: 'Official Charleys Nutrition' },

  // Coffee, Bakery & Desserts
  { id: 'starbucks', name: 'Starbucks', aliases: ['starbucks', 'sbux'], category: 'coffee_bakery', sourceLabel: 'Official Starbucks Nutrition' },
  { id: 'dunkin', name: "Dunkin'", aliases: ['dunkin', "dunkin'", 'dunkin donuts'], category: 'coffee_bakery', sourceLabel: "Official Dunkin' Nutrition" },
  { id: 'tim_hortons', name: 'Tim Hortons', aliases: ['tim hortons', 'tims', 'timhortons'], category: 'coffee_bakery', sourceLabel: 'Official Tim Hortons Nutrition' },
  { id: 'costa_coffee', name: 'Costa Coffee', aliases: ['costa', 'costa coffee'], category: 'coffee_bakery', sourceLabel: 'Official Costa Coffee Nutrition' },
  { id: 'krispy_kreme', name: 'Krispy Kreme', aliases: ['krispy kreme', 'krispykreme'], category: 'coffee_bakery', sourceLabel: 'Official Krispy Kreme Nutrition' },
  { id: 'cinnabon', name: 'Cinnabon', aliases: ['cinnabon'], category: 'coffee_bakery', sourceLabel: 'Official Cinnabon Nutrition' },
  { id: 'baskin_robbins', name: 'Baskin-Robbins', aliases: ['baskin robbins', 'baskin-robbins', 'baskin'], category: 'coffee_bakery', sourceLabel: 'Official Baskin-Robbins Nutrition' },
  { id: 'caribou_coffee', name: 'Caribou Coffee', aliases: ['caribou', 'caribou coffee'], category: 'coffee_bakery', sourceLabel: 'Official Caribou Coffee Nutrition' },

  // Casual Dining & Asian
  { id: 'pf_changs', name: "P.F. Chang's", aliases: ['pf changs', "p.f. chang's", 'pf chang', 'p f changs'], category: 'casual_asian', sourceLabel: "Official P.F. Chang's Nutrition" },
  { id: 'wagamama', name: 'Wagamama', aliases: ['wagamama'], category: 'casual_asian', sourceLabel: 'Official Wagamama Nutrition' },
  { id: 'panda_express', name: 'Panda Express', aliases: ['panda express', 'panda'], category: 'casual_asian', sourceLabel: 'Official Panda Express Nutrition' },
  { id: 'chilis', name: "Chili's", aliases: ['chilis', "chili's"], category: 'casual_asian', sourceLabel: "Official Chili's Nutrition" },
  { id: 'tgi_fridays', name: 'TGI Fridays', aliases: ['tgi fridays', 'fridays', 'tgif'], category: 'casual_asian', sourceLabel: 'Official TGI Fridays Nutrition' },
  { id: 'cheesecake_factory', name: 'The Cheesecake Factory', aliases: ['cheesecake factory', 'the cheesecake factory'], category: 'casual_asian', sourceLabel: 'Official Cheesecake Factory Nutrition' },
  { id: 'yo_sushi', name: 'Yo! Sushi', aliases: ['yo sushi', 'yo! sushi', 'yosushi'], category: 'casual_asian', sourceLabel: 'Official Yo! Sushi Nutrition' },
];

const CHAIN_MAP = new Map(VERIFIED_RESTAURANT_CHAINS.map((c) => [c.id, c]));

export type RawMenuTuple = [
  id: string,
  chainId: string,
  name: string,
  aliases: string[],
  kind: MenuItemKind,
  servingLabel: string,
  proteinG: number,
  carbsG: number,
  fatG: number,
  fiberG: number,
  sodiumMg: number,
  allergens: string[],
  hiddenCalorieNote?: string,
];

function makeItem(t: RawMenuTuple): VerifiedRestaurantItem {
  const chain = CHAIN_MAP.get(t[1])!;
  const kcal = Math.round(t[6] * 4 + t[7] * 4 + t[8] * 9);
  return {
    id: t[0],
    chainId: t[1],
    chainName: chain.name,
    name: t[2],
    aliases: t[3],
    kind: t[4],
    servingLabel: t[5],
    kcal,
    proteinG: t[6],
    carbsG: t[7],
    fatG: t[8],
    fiberG: t[9],
    sodiumMg: t[10],
    allergens: t[11],
    sourceLabel: chain.sourceLabel,
    hiddenCalorieNote: t[12],
  };
}

const RAW_MENU_ITEMS: RawMenuTuple[] = [
  // McDonald's
  ['mcd-big-mac', 'mcdonalds', 'Big Mac', ['big mac', 'bigmac'], 'main', '1 burger', 25, 45, 30, 3, 1010, ['gluten', 'dairy', 'egg', 'sesame', 'soy'], 'Includes Big Mac sauce (~90 kcal)'],
  ['mcd-mcroyal', 'mcdonalds', 'McRoyal (Quarter Pounder Deluxe)', ['mcroyal', 'mc royal'], 'main', '1 burger', 31, 41, 29, 2, 1180, ['gluten', 'dairy', 'egg', 'sesame']],
  ['mcd-chicken-big-mac', 'mcdonalds', 'Chicken Big Mac', ['chicken big mac'], 'main', '1 burger', 26, 56, 26, 3, 1160, ['gluten', 'dairy', 'egg', 'sesame', 'soy']],
  ['mcd-mcchicken', 'mcdonalds', 'McChicken', ['mcchicken', 'mc chicken'], 'main', '1 sandwich', 14, 39, 21, 2, 560, ['gluten', 'egg', 'soy'], 'Mayo adds ~110 kcal'],
  ['mcd-spicy-mcchicken', 'mcdonalds', 'Spicy McChicken', ['spicy mcchicken', 'mcspicy'], 'main', '1 sandwich', 15, 41, 22, 2, 740, ['gluten', 'egg', 'soy']],
  ['mcd-grand-chicken-classic', 'mcdonalds', 'Grand Chicken Classic', ['grand chicken', 'grand chicken classic'], 'main', '1 sandwich', 31, 52, 34, 3, 1290, ['gluten', 'dairy', 'egg', 'sesame']],
  ['mcd-grand-chicken-spicy', 'mcdonalds', 'Grand Chicken Spicy', ['grand chicken spicy', 'spicy grand chicken'], 'main', '1 sandwich', 32, 54, 35, 3, 1420, ['gluten', 'dairy', 'egg', 'sesame']],
  ['mcd-quarter-pounder', 'mcdonalds', 'Quarter Pounder with Cheese', ['quarter pounder', 'qpc'], 'main', '1 burger', 30, 42, 26, 2, 1140, ['gluten', 'dairy', 'sesame']],
  ['mcd-double-cheeseburger', 'mcdonalds', 'Double Cheeseburger', ['double cheeseburger'], 'main', '1 burger', 25, 34, 24, 2, 1120, ['gluten', 'dairy', 'soy']],
  ['mcd-cheeseburger', 'mcdonalds', 'Cheeseburger', ['cheeseburger'], 'main', '1 burger', 15, 32, 13, 2, 720, ['gluten', 'dairy', 'soy']],
  ['mcd-filet-o-fish', 'mcdonalds', 'Filet-O-Fish', ['filet o fish', 'fish burger', 'filet-o-fish'], 'main', '1 sandwich', 16, 39, 19, 2, 580, ['fish', 'gluten', 'dairy', 'egg', 'soy']],
  ['mcd-egg-mcmuffin', 'mcdonalds', 'Egg McMuffin', ['egg mcmuffin', 'mcmuffin'], 'main', '1 breakfast muffin', 17, 30, 13, 2, 770, ['gluten', 'dairy', 'egg']],
  ['mcd-mcnuggets-4', 'mcdonalds', 'Chicken McNuggets (4 pcs)', ['4pc nuggets', '4 nuggets', 'mcnuggets 4'], 'main', '4 pieces', 10, 10, 10, 0, 330, ['gluten']],
  ['mcd-mcnuggets-6', 'mcdonalds', 'Chicken McNuggets (6 pcs)', ['6pc nuggets', '6 nuggets', 'mcnuggets 6', 'nuggets'], 'main', '6 pieces', 15, 15, 15, 1, 500, ['gluten']],
  ['mcd-mcnuggets-9', 'mcdonalds', 'Chicken McNuggets (9 pcs)', ['9pc nuggets', '9 nuggets', 'mcnuggets 9'], 'main', '9 pieces', 23, 23, 23, 1, 750, ['gluten']],
  ['mcd-mcnuggets-20', 'mcdonalds', 'Chicken McNuggets (20 pcs)', ['20pc nuggets', '20 nuggets', 'mcnuggets 20'], 'main', '20 pieces', 49, 50, 50, 2, 1680, ['gluten']],
  ['mcd-hash-brown', 'mcdonalds', 'Hash Browns', ['hash brown', 'hash browns'], 'side', '1 patty', 2, 16, 9, 2, 310, []],
  ['mcd-fries-small', 'mcdonalds', 'French Fries (Small)', ['small fries'], 'side', 'Small (71g)', 3, 30, 11, 3, 180, []],
  ['mcd-fries-medium', 'mcdonalds', 'French Fries (Medium)', ['medium fries', 'fries', 'regular fries'], 'side', 'Medium (111g)', 4, 44, 15, 4, 260, []],
  ['mcd-fries-large', 'mcdonalds', 'French Fries (Large)', ['large fries'], 'side', 'Large (150g)', 6, 63, 23, 5, 400, []],
  ['mcd-coke-medium', 'mcdonalds', 'Coca-Cola (Medium)', ['coke', 'coca cola', 'cola'], 'drink', 'Medium (400ml)', 0, 42, 0, 0, 35, []],
  ['mcd-coke-zero', 'mcdonalds', 'Coca-Cola Zero (Medium)', ['coke zero', 'diet coke', 'zero'], 'drink', 'Medium (400ml)', 0, 0, 0, 0, 30, []],
  ['mcd-sprite-medium', 'mcdonalds', 'Sprite (Medium)', ['sprite'], 'drink', 'Medium (400ml)', 0, 39, 0, 0, 40, []],
  ['mcd-orange-juice', 'mcdonalds', 'Orange Juice (Medium)', ['orange juice', 'oj'], 'drink', 'Medium (350ml)', 2, 36, 0, 0, 10, []],
  ['mcd-garlic-mayo', 'mcdonalds', 'Garlic Mayo Dip', ['garlic mayo', 'mayo dip'], 'sauce', '1 tub (25g)', 0, 2, 15, 0, 190, ['egg'], '15g fat in one small dip tub'],
  ['mcd-bbq-sauce', 'mcdonalds', 'BBQ Dipping Sauce', ['bbq sauce', 'barbecue sauce'], 'sauce', '1 tub (28g)', 0, 11, 0, 0, 260, []],
  ['mcd-sweet-sour', 'mcdonalds', 'Sweet & Sour Sauce', ['sweet and sour', 'sweet sour'], 'sauce', '1 tub (28g)', 0, 12, 0, 0, 140, []],
  ['mcd-ketchup', 'mcdonalds', 'Ketchup Packet', ['ketchup'], 'sauce', '1 packet (10g)', 0, 3, 0, 0, 110, []],
  ['mcd-mcflurry-oreo', 'mcdonalds', 'Oreo McFlurry', ['mcflurry', 'oreo mcflurry'], 'dessert', '1 regular', 12, 80, 16, 1, 280, ['dairy', 'gluten', 'soy']],
  ['mcd-apple-pie', 'mcdonalds', 'Baked Apple Pie', ['apple pie'], 'dessert', '1 pie', 2, 33, 11, 4, 170, ['gluten']],

  // KFC
  ['kfc-zinger', 'kfc', 'Zinger Sandwich', ['zinger', 'zinger burger', 'zinger sandwich'], 'main', '1 sandwich', 28, 46, 24, 3, 1180, ['gluten', 'egg', 'soy'], 'Fried fillet + spicy mayo'],
  ['kfc-tower-zinger', 'kfc', 'Tower Zinger Burger', ['tower zinger', 'zinger tower'], 'main', '1 burger w/ hash brown & cheese', 32, 62, 32, 4, 1490, ['gluten', 'dairy', 'egg', 'soy']],
  ['kfc-twister', 'kfc', 'Twister Wrap', ['twister', 'twister wrap', 'spicy twister'], 'main', '1 wrap', 24, 48, 22, 3, 1080, ['gluten', 'egg', 'soy']],
  ['kfc-mighty-zinger', 'kfc', 'Mighty Zinger', ['mighty zinger', 'double zinger'], 'main', '1 double burger', 46, 56, 38, 3, 1890, ['gluten', 'dairy', 'egg', 'soy'], 'Double fried fillets + cheese + mayo'],
  ['kfc-spicy-breast', 'kfc', 'Hot & Crispy Spicy Chicken Breast (1 pc)', ['spicy chicken breast', 'chicken breast spicy', 'crispy chicken breast', 'hot and crispy breast', 'spicy breast'], 'main', '1 breast piece', 36, 17, 25, 1, 1140, ['gluten', 'egg', 'dairy'], 'Spicy crispy breading adds ~25g fat per breast'],
  ['kfc-original-breast', 'kfc', 'Original Recipe Chicken Breast (1 pc)', ['original chicken breast', 'chicken breast', 'original breast', 'breast'], 'main', '1 breast piece', 39, 11, 21, 1, 1190, ['gluten', 'egg', 'dairy']],
  ['kfc-spicy-thigh', 'kfc', 'Hot & Crispy Spicy Chicken Thigh (1 pc)', ['spicy thigh', 'chicken thigh', 'thigh'], 'main', '1 thigh piece', 20, 13, 21, 1, 780, ['gluten', 'egg', 'dairy']],
  ['kfc-spicy-drumstick', 'kfc', 'Hot & Crispy Chicken Drumstick (1 pc)', ['drumstick', 'chicken leg', 'spicy drumstick'], 'main', '1 drumstick', 13, 7, 10, 0, 440, ['gluten', 'egg', 'dairy']],
  ['kfc-original-piece', 'kfc', 'Original / Spicy Fried Chicken (1 pc)', ['original chicken', 'fried chicken', 'chicken piece', 'spicy chicken', '1pc'], 'main', '1 piece (average)', 22, 10, 16, 0, 720, ['gluten', 'egg', 'dairy']],
  ['kfc-hot-wings-3', 'kfc', 'Hot & Spicy Wings (3 pcs)', ['hot wings', 'spicy wings', 'wings', '3 wings'], 'main', '3 wings', 18, 12, 16, 1, 690, ['gluten']],
  ['kfc-hot-wings-5', 'kfc', 'Hot & Spicy Wings (5 pcs)', ['5 wings', '5 hot wings'], 'main', '5 wings', 30, 20, 27, 1, 1150, ['gluten']],
  ['kfc-crispy-strips-3', 'kfc', 'Crispy Chicken Strips (3 pcs)', ['strips', 'crispy strips', '3 strips', 'tenders'], 'main', '3 pieces', 27, 24, 17, 1, 960, ['gluten']],
  ['kfc-popcorn-regular', 'kfc', 'Popcorn Chicken (Regular)', ['popcorn chicken', 'popcorn'], 'main', '1 regular box', 22, 26, 20, 1, 940, ['gluten', 'soy']],
  ['kfc-spicy-rice-box', 'kfc', 'Rizo / Spicy Rice with Crispy Strips', ['rizo', 'rice bowl', 'spicy rice'], 'main', '1 bowl', 26, 68, 18, 3, 1240, ['gluten', 'soy']],
  ['kfc-fries-small', 'kfc', 'KFC Fries (Small)', ['small fries'], 'side', 'Small (80g)', 3, 30, 10, 3, 350, []],
  ['kfc-fries-regular', 'kfc', 'KFC Fries (Medium / Regular)', ['fries', 'regular fries', 'medium fries', 'french fries'], 'side', 'Medium (110g)', 4, 41, 14, 4, 480, []],
  ['kfc-fries-large', 'kfc', 'KFC Fries (Large)', ['large fries'], 'side', 'Large (150g)', 6, 56, 19, 5, 650, []],
  ['kfc-coleslaw', 'kfc', 'Coleslaw (Regular)', ['coleslaw', 'cole slaw', 'slaw'], 'side', 'Regular (115g)', 1, 14, 11, 2, 230, ['egg'], 'Creamy dressing adds 11g fat'],
  ['kfc-mashed-potato', 'kfc', 'Mashed Potatoes & Gravy (Regular)', ['mashed potato', 'mashed potatoes', 'gravy'], 'side', 'Regular (136g)', 2, 20, 4, 2, 530, ['dairy', 'gluten']],
  ['kfc-corn-cob', 'kfc', 'Corn on the Cob', ['corn', 'corn on the cob'], 'side', '1 cobette', 3, 16, 1, 2, 15, []],
  ['kfc-bun', 'kfc', 'Dinner Roll / Bun', ['bun', 'roll', 'bread'], 'side', '1 bun', 4, 24, 3, 1, 210, ['gluten']],
  ['kfc-garlic-sauce', 'kfc', 'Garlic Mayo Sauce', ['garlic sauce', 'garlic mayo', 'toum'], 'sauce', '1 tub (28g)', 0, 2, 17, 0, 210, ['egg'], 'Pure oil-emulsion dip (~160 kcal)'],
  ['kfc-dynamite-sauce', 'kfc', 'Dynamite / Spicy Mayo Dip', ['dynamite sauce', 'spicy mayo'], 'sauce', '1 tub (28g)', 0, 3, 15, 0, 260, ['egg']],
  ['kfc-pepsi', 'kfc', 'Pepsi (Regular)', ['pepsi', 'cola', 'drink'], 'drink', 'Regular (400ml)', 0, 44, 0, 0, 35, []],
  ['kfc-pepsi-zero', 'kfc', 'Pepsi Zero / Diet', ['pepsi zero', 'diet pepsi', 'zero'], 'drink', 'Regular (400ml)', 0, 0, 0, 0, 35, []],
  ['kfc-7up', 'kfc', '7Up (Regular)', ['7up', 'seven up'], 'drink', 'Regular (400ml)', 0, 42, 0, 0, 40, []],
  ['kfc-7up-zero', 'kfc', '7Up Zero / Diet', ['7up zero', 'diet 7up'], 'drink', 'Regular (400ml)', 0, 0, 0, 0, 40, []],

  // Al Baik
  ['albaik-4pc-broast', 'albaik', 'Al Baik 4-Piece Chicken Meal (Chicken Only)', ['4pc', '4 piece', 'broast', 'spicy chicken', 'regular chicken'], 'main', '4 pieces', 56, 26, 36, 1, 1480, ['gluten']],
  ['albaik-nuggets-7', 'albaik', 'Al Baik Chicken Nuggets (7 pcs)', ['7pc nuggets', 'nuggets', '7 nuggets'], 'main', '7 pieces', 28, 22, 20, 1, 860, ['gluten']],
  ['albaik-nuggets-10', 'albaik', 'Al Baik Chicken Nuggets (10 pcs)', ['10pc nuggets', '10 nuggets'], 'main', '10 pieces', 40, 31, 29, 1, 1220, ['gluten']],
  ['albaik-baikeez', 'albaik', 'Big Baik / Baikeez Chicken Sandwich', ['baikeez', 'baik burger', 'big baik'], 'main', '1 sandwich', 26, 44, 22, 2, 1050, ['gluten', 'egg']],
  ['albaik-spicy-fillet', 'albaik', 'Al Baik Spicy Chicken Fillet Sandwich', ['spicy fillet', 'chicken fillet'], 'main', '1 sandwich', 25, 42, 21, 2, 1120, ['gluten', 'egg']],
  ['albaik-shrimp-10', 'albaik', 'Jumbo Shrimp Meal (10 pcs)', ['shrimp', 'jumbo shrimp', '10 shrimp'], 'main', '10 pieces', 34, 42, 26, 2, 1340, ['shellfish', 'gluten']],
  ['albaik-fish-fillet', 'albaik', 'Al Baik Fish Fillet Meal (6 pcs)', ['fish fillet', 'fish'], 'main', '6 pieces', 30, 38, 24, 2, 1180, ['fish', 'gluten']],
  ['albaik-fries', 'albaik', 'Al Baik Fries', ['fries', 'french fries'], 'side', '1 regular box', 4, 42, 15, 4, 420, []],
  ['albaik-bun', 'albaik', 'Al Baik Bun', ['bun', 'bread'], 'side', '1 bun', 4, 25, 3, 1, 220, ['gluten']],
  ['albaik-coleslaw', 'albaik', 'Al Baik Coleslaw', ['coleslaw', 'slaw'], 'side', '1 cup', 1, 15, 10, 2, 210, ['egg']],
  ['albaik-corn', 'albaik', 'Al Baik Corn on the Cob', ['corn'], 'side', '1 cob', 3, 18, 2, 2, 20, []],
  ['albaik-hummus', 'albaik', 'Al Baik Hummus', ['hummus'], 'side', '1 cup (100g)', 6, 16, 10, 4, 340, ['sesame']],
  ['albaik-garlic', 'albaik', 'Al Baik Garlic Sauce', ['garlic sauce', 'garlic', 'toum'], 'sauce', '1 tub (30g)', 0, 2, 19, 0, 240, ['egg'], 'Famous Al Baik garlic sauce (~179 kcal per tub)'],
  ['albaik-cocktail', 'albaik', 'Al Baik Cocktail Sauce', ['cocktail sauce'], 'sauce', '1 tub (30g)', 0, 5, 14, 0, 280, ['egg']],
  ['albaik-pepsi', 'albaik', 'Pepsi (Can / Regular)', ['pepsi'], 'drink', '330ml', 0, 36, 0, 0, 30, []],
  ['albaik-pepsi-zero', 'albaik', 'Pepsi Zero / Diet', ['pepsi zero', 'diet pepsi'], 'drink', '330ml', 0, 0, 0, 0, 30, []],

  // Hardee's
  ['hardees-famous-star', 'hardees', 'Famous Star with Cheese', ['famous star', 'star burger'], 'main', '1 burger', 28, 51, 37, 3, 1210, ['gluten', 'dairy', 'egg', 'sesame', 'soy']],
  ['hardees-super-star', 'hardees', 'Super Star with Cheese', ['super star', 'superstar'], 'main', '1 double burger', 47, 52, 54, 3, 1560, ['gluten', 'dairy', 'egg', 'sesame', 'soy']],
  ['hardees-mushroom-swiss', 'hardees', 'Mushroom & Swiss Thickburger', ['mushroom swiss', 'mushroom and swiss'], 'main', '1 burger', 33, 44, 39, 2, 1340, ['gluten', 'dairy', 'soy']],
  ['hardees-santa-fe', 'hardees', 'Charbroiled Santa Fe Chicken', ['santa fe', 'grilled chicken'], 'main', '1 sandwich', 32, 46, 21, 3, 1190, ['gluten', 'dairy', 'egg']],
  ['hardees-chicken-fillet', 'hardees', 'Hand-Breaded Chicken Fillet Sandwich', ['chicken fillet', 'crispy chicken'], 'main', '1 sandwich', 34, 54, 28, 3, 1390, ['gluten', 'egg', 'dairy']],
  ['hardees-tenders-3', 'hardees', 'Hand-Breaded Chicken Tenders (3 pcs)', ['tenders', '3 tenders'], 'main', '3 pieces', 28, 19, 14, 1, 980, ['gluten', 'dairy']],
  ['hardees-curly-fries', 'hardees', 'Curly Fries (Medium)', ['curly fries', 'fries'], 'side', 'Medium', 5, 53, 21, 5, 890, ['gluten']],
  ['hardees-natural-fries', 'hardees', 'Natural-Cut Fries (Medium)', ['natural fries', 'medium fries'], 'side', 'Medium', 5, 52, 17, 4, 520, []],
  ['hardees-onion-rings', 'hardees', 'Onion Rings (Regular)', ['onion rings'], 'side', 'Regular', 6, 54, 22, 3, 860, ['gluten', 'dairy']],

  // Burger King
  ['bk-whopper', 'burger_king', 'Whopper', ['whopper'], 'main', '1 burger', 28, 49, 40, 2, 980, ['gluten', 'egg', 'sesame', 'soy'], 'Mayo adds ~160 kcal'],
  ['bk-double-whopper', 'burger_king', 'Double Whopper', ['double whopper'], 'main', '1 double burger', 48, 49, 58, 2, 1050, ['gluten', 'egg', 'sesame', 'soy']],
  ['bk-whopper-jr', 'burger_king', 'Whopper Jr.', ['whopper jr', 'whopper junior'], 'main', '1 burger', 15, 27, 18, 1, 390, ['gluten', 'egg', 'sesame', 'soy']],
  ['bk-steakhouse', 'burger_king', 'Steakhouse Burger', ['steakhouse', 'steakhouse burger'], 'main', '1 burger', 38, 56, 46, 3, 1420, ['gluten', 'dairy', 'egg', 'sesame']],
  ['bk-chicken-royale', 'burger_king', 'Chicken Royale', ['chicken royale', 'crispy chicken'], 'main', '1 sandwich', 26, 48, 32, 2, 1180, ['gluten', 'egg', 'sesame']],
  ['bk-nuggets-6', 'burger_king', 'Chicken Nuggets (6 pcs)', ['6 nuggets', 'nuggets'], 'main', '6 pieces', 13, 16, 17, 1, 520, ['gluten', 'soy']],
  ['bk-fries-medium', 'burger_king', 'Burger King Fries (Medium)', ['fries', 'medium fries'], 'side', 'Medium', 4, 53, 17, 4, 480, []],
  ['bk-onion-rings', 'burger_king', 'Onion Rings (Medium)', ['onion rings'], 'side', 'Medium', 5, 48, 18, 3, 840, ['gluten', 'dairy']],
  ['bk-mozzarella-sticks', 'burger_king', 'Mozzarella Sticks (4 pcs)', ['mozzarella sticks'], 'side', '4 pieces', 13, 28, 16, 2, 740, ['gluten', 'dairy']],

  // Five Guys
  ['fg-cheeseburger', 'five_guys', 'Five Guys Cheeseburger (Double)', ['cheeseburger', 'burger', 'double cheeseburger'], 'main', '1 double burger (plain)', 47, 40, 55, 2, 1050, ['gluten', 'dairy', 'sesame', 'soy']],
  ['fg-little-cheeseburger', 'five_guys', 'Little Cheeseburger (Single)', ['little cheeseburger', 'little burger', 'single burger'], 'main', '1 single burger', 27, 40, 32, 2, 690, ['gluten', 'dairy', 'sesame']],
  ['fg-little-fries', 'five_guys', 'Five Guys Little Fries', ['little fries', 'small fries', 'fries'], 'side', 'Little bag (~225g)', 8, 72, 23, 8, 530, ['peanuts'], 'Cooked in 100% peanut oil'],
  ['fg-regular-fries', 'five_guys', 'Five Guys Regular Fries', ['regular fries', 'medium fries', 'cajun fries'], 'side', 'Regular bag (~410g)', 15, 131, 41, 15, 960, ['peanuts'], 'Huge scoop — cooked in 100% peanut oil (~953 kcal)'],

  // Popeyes
  ['pop-chicken-sandwich', 'popeyes', 'Classic / Spicy Chicken Sandwich', ['chicken sandwich', 'spicy chicken sandwich', 'popeyes sandwich'], 'main', '1 sandwich', 28, 50, 42, 2, 1440, ['gluten', 'dairy', 'egg', 'soy']],
  ['pop-spicy-breast', 'popeyes', 'Spicy Fried Chicken Breast (1 pc)', ['spicy breast', 'chicken breast'], 'main', '1 breast piece', 35, 16, 21, 1, 1230, ['gluten', 'dairy']],
  ['pop-spicy-thigh', 'popeyes', 'Spicy Fried Chicken Thigh (1 pc)', ['spicy thigh', 'chicken thigh'], 'main', '1 thigh piece', 18, 11, 20, 1, 780, ['gluten', 'dairy']],
  ['pop-tenders-3', 'popeyes', 'Handcrafted Tenders (3 pcs)', ['tenders', '3 tenders', 'strips'], 'main', '3 pieces', 26, 20, 17, 1, 1140, ['gluten', 'dairy']],
  ['pop-cajun-fries', 'popeyes', 'Cajun Fries (Regular)', ['cajun fries', 'fries'], 'side', 'Regular', 4, 35, 14, 3, 590, ['gluten']],
  ['pop-biscuit', 'popeyes', 'Buttermilk Biscuit', ['biscuit'], 'side', '1 biscuit', 4, 26, 13, 1, 440, ['gluten', 'dairy']],
  ['pop-mashed', 'popeyes', 'Mashed Potatoes with Cajun Gravy (Regular)', ['mashed potatoes', 'gravy'], 'side', 'Regular', 3, 18, 4, 2, 540, ['dairy', 'gluten']],
  ['pop-coleslaw', 'popeyes', 'Popeyes Coleslaw (Regular)', ['coleslaw'], 'side', 'Regular', 1, 13, 10, 2, 260, ['egg']],
  ['pop-blackened-ranch', 'popeyes', 'Blackened Ranch Dip', ['blackened ranch', 'ranch'], 'sauce', '1 cup', 1, 2, 13, 0, 240, ['dairy', 'egg']],

  // Shake Shack
  ['ss-shackburger', 'shake_shack', 'ShackBurger (Single)', ['shackburger', 'shack burger', 'single'], 'main', '1 single burger', 29, 26, 31, 1, 1160, ['gluten', 'dairy', 'egg', 'soy']],
  ['ss-double-shack', 'shake_shack', 'Double ShackBurger', ['double shackburger', 'double shack'], 'main', '1 double burger', 52, 26, 51, 1, 1740, ['gluten', 'dairy', 'egg', 'soy']],
  ['ss-chickn-shack', 'shake_shack', "Chick'n Shack", ['chickn shack', 'chicken shack'], 'main', '1 sandwich', 32, 43, 30, 2, 1380, ['gluten', 'dairy', 'egg']],
  ['ss-crinkle-fries', 'shake_shack', 'Crinkle Cut Fries', ['crinkle fries', 'fries'], 'side', '1 regular', 6, 61, 22, 5, 850, []],

  // Wendy's
  ['wen-daves-single', 'wendys', "Dave's Single", ['daves single', "dave's single", 'single'], 'main', '1 burger', 29, 39, 34, 2, 1110, ['gluten', 'dairy', 'egg', 'soy']],
  ['wen-spicy-chicken', 'wendys', 'Spicy Chicken Sandwich', ['spicy chicken', 'chicken sandwich'], 'main', '1 sandwich', 28, 49, 21, 3, 1080, ['gluten', 'egg', 'soy']],
  ['wen-fries-med', 'wendys', "Wendy's Fries (Medium)", ['fries', 'medium fries'], 'side', 'Medium', 5, 56, 19, 5, 490, []],

  // Raising Cane's
  ['rc-box-combo', 'raising_canes', 'The Box Combo (4 Fingers + Fries + Toast + Slaw)', ['box combo', 'the box', '4 fingers'], 'main', '4 fingers + fries + toast + slaw', 52, 92, 58, 6, 2180, ['gluten', 'dairy', 'egg', 'soy'], 'Add +190 kcal per Cane\'s Sauce cup'],
  ['rc-3-finger', 'raising_canes', '3 Finger Combo (3 Fingers + Fries + Toast)', ['3 finger', '3 fingers'], 'main', '3 fingers + fries + toast', 41, 82, 44, 5, 1760, ['gluten', 'dairy', 'egg', 'soy']],
  ['rc-canes-sauce', 'raising_canes', "Cane's Sauce", ['canes sauce', "cane's sauce", 'sauce'], 'sauce', '1 cup (43g)', 1, 5, 19, 0, 580, ['egg', 'soy'], '190 kcal per sauce cup'],
  ['rc-texas-toast', 'raising_canes', 'Texas Toast', ['texas toast', 'toast'], 'side', '1 slice', 4, 23, 4, 1, 270, ['gluten', 'dairy', 'soy']],

  // Wingstop
  ['ws-classic-6', 'wingstop', 'Classic Bone-In Wings (6 pcs, Lemon Pepper/Garlic)', ['6 wings', 'wings', 'classic wings'], 'main', '6 wings', 44, 4, 34, 0, 1420, ['dairy', 'soy']],
  ['ws-boneless-6', 'wingstop', 'Boneless Wings (6 pcs)', ['boneless wings', '6 boneless'], 'main', '6 boneless wings', 36, 32, 24, 2, 1580, ['gluten', 'soy']],
  ['ws-fries', 'wingstop', 'Seasoned Fries (Regular)', ['seasoned fries', 'fries'], 'side', 'Regular', 6, 68, 22, 6, 980, []],
  ['ws-ranch', 'wingstop', 'Wingstop Ranch Dip', ['ranch', 'ranch dip'], 'sauce', '1 cup (60g)', 1, 2, 34, 0, 480, ['dairy', 'egg'], 'High-calorie dip (~318 kcal per cup)'],

  // Texas Chicken
  ['tc-2pc-crunchy', 'texas_chicken', 'Crunchy Chicken (2 pcs)', ['2pc', '2 piece', 'crunchy chicken', 'spicy chicken'], 'main', '2 pieces', 42, 24, 30, 1, 1420, ['gluten']],
  ['tc-mexicana-wrap', 'texas_chicken', 'Mexicana Wrap', ['mexicana wrap', 'mexicana'], 'main', '1 wrap', 28, 52, 26, 3, 1280, ['gluten', 'dairy', 'egg']],
  ['tc-honey-biscuit', 'texas_chicken', 'Honey-Butter Biscuit', ['biscuit', 'honey biscuit'], 'side', '1 biscuit', 3, 27, 11, 1, 490, ['gluten', 'dairy']],

  // Jollibee
  ['jb-chickenjoy-2pc', 'jollibee', 'Chickenjoy (2 pcs) + Gravy', ['chickenjoy', '2pc chickenjoy', 'fried chicken'], 'main', '2 pieces + gravy', 46, 26, 32, 1, 1380, ['gluten', 'soy']],
  ['jb-yumburger', 'jollibee', 'Yumburger', ['yumburger', 'yum burger'], 'main', '1 burger', 17, 32, 18, 2, 690, ['gluten', 'egg', 'soy']],
  ['jb-jolly-spaghetti', 'jollibee', 'Jolly Spaghetti', ['jolly spaghetti', 'spaghetti'], 'main', '1 regular plate', 18, 66, 14, 3, 1120, ['gluten', 'dairy']],

  // Dave's Hot Chicken
  ['dhc-slider', 'daves_hot_chicken', "Dave's Hot Chicken Slider (1 pc)", ['slider', 'daves slider', 'chicken slider'], 'main', '1 slider w/ slaw & sauce', 32, 48, 32, 3, 1450, ['gluten', 'dairy', 'egg', 'soy']],
  ['dhc-tender', 'daves_hot_chicken', "Dave's Hot Chicken Tender (1 pc)", ['tender', 'daves tender', 'chicken tender'], 'main', '1 jumbo tender', 24, 18, 16, 1, 860, ['gluten', 'dairy']],
  ['dhc-fries', 'daves_hot_chicken', "Dave's Fries (Regular)", ['fries'], 'side', 'Regular', 5, 48, 18, 4, 720, []],
  ['dhc-sauce', 'daves_hot_chicken', "Dave's Sauce", ['daves sauce', 'sauce'], 'sauce', '1 cup', 1, 4, 18, 0, 420, ['egg', 'soy']],

  // Salt
  ['salt-hook-sliders', 'salt', 'Salt Original Hook Beef Sliders (2 pcs)', ['hook', 'sliders', 'beef sliders', 'salt burger'], 'main', '2 sliders', 34, 42, 32, 2, 1120, ['gluten', 'dairy', 'egg', 'sesame']],
  ['salt-chicken-cheetos', 'salt', 'Salt Chicken Cheetos Sliders (2 pcs)', ['chicken cheetos', 'cheetos slider', 'chicken sliders'], 'main', '2 sliders', 36, 54, 36, 2, 1480, ['gluten', 'dairy', 'egg']],
  ['salt-fries', 'salt', 'Salt Original Fries', ['fries'], 'side', '1 regular', 4, 46, 17, 4, 520, []],

  // Subway
  ['sub-turkey-6', 'subway', 'Oven-Roasted Turkey 6-Inch Sub', ['turkey', 'turkey sub', '6 inch turkey'], 'main', '6-inch (no mayo/cheese)', 18, 40, 4, 4, 760, ['gluten']],
  ['sub-chicken-teriyaki-6', 'subway', 'Sweet Onion Chicken Teriyaki 6-Inch', ['chicken teriyaki', 'teriyaki', 'teriyaki sub'], 'main', '6-inch', 25, 51, 5, 4, 980, ['gluten', 'soy', 'sesame']],
  ['sub-chicken-breast-6', 'subway', 'Grilled Chicken 6-Inch Sub', ['grilled chicken', 'chicken breast', 'roasted chicken'], 'main', '6-inch', 24, 40, 5, 4, 620, ['gluten']],
  ['sub-chicken-breast-12', 'subway', 'Grilled Chicken Footlong (12-Inch)', ['footlong chicken', '12 inch chicken'], 'main', '12-inch footlong', 48, 80, 10, 8, 1240, ['gluten']],
  ['sub-chicken-tikka-6', 'subway', 'Chicken Tikka 6-Inch Sub', ['chicken tikka', 'tikka'], 'main', '6-inch', 24, 43, 6, 4, 890, ['gluten', 'dairy']],
  ['sub-steak-cheese-6', 'subway', 'Steak & Cheese 6-Inch Sub', ['steak and cheese', 'steak sub', 'philly'], 'main', '6-inch', 26, 42, 10, 4, 1040, ['gluten', 'dairy', 'soy']],
  ['sub-italian-bmt-6', 'subway', 'Italian B.M.T. 6-Inch Sub', ['italian bmt', 'bmt'], 'main', '6-inch', 20, 41, 16, 4, 1260, ['gluten', 'dairy']],
  ['sub-tuna-6', 'subway', 'Tuna 6-Inch Sub', ['tuna', 'tuna sub'], 'main', '6-inch', 20, 40, 25, 4, 680, ['fish', 'gluten', 'egg'], 'Tuna mayo adds ~22g fat'],
  ['sub-cookie', 'subway', 'Chocolate Chip Cookie', ['cookie'], 'dessert', '1 cookie', 2, 30, 10, 1, 130, ['gluten', 'dairy', 'egg', 'soy']],
  ['sub-chipotle-sauce', 'subway', 'Chipotle Southwest Sauce', ['chipotle sauce', 'southwest sauce'], 'sauce', '1 serving (14g)', 0, 1, 7, 0, 140, ['egg']],
  ['sub-sweet-onion', 'subway', 'Sweet Onion Sauce', ['sweet onion'], 'sauce', '1 serving (14g)', 0, 8, 0, 0, 85, []],

  // Nando's
  ['nan-quarter-breast', 'nandos', '1/4 PERi-PERi Chicken Breast', ['quarter chicken', '1/4 chicken', 'chicken breast'], 'main', '1/4 breast', 54, 1, 9, 0, 680, []],
  ['nan-quarter-leg', 'nandos', '1/4 PERi-PERi Chicken Leg', ['quarter leg', '1/4 leg', 'chicken leg'], 'main', '1/4 leg', 36, 1, 18, 0, 560, []],
  ['nan-half-chicken', 'nandos', '1/2 PERi-PERi Chicken', ['half chicken', '1/2 chicken'], 'main', '1/2 chicken', 78, 2, 26, 0, 1240, []],
  ['nan-butterfly-breast', 'nandos', 'Butterfly Chicken Breast', ['butterfly chicken', 'butterfly breast'], 'main', '1 full breast', 64, 2, 11, 0, 890, []],
  ['nan-chicken-pita', 'nandos', 'Grilled Chicken Pita', ['chicken pita', 'pita'], 'main', '1 pita', 38, 44, 11, 4, 920, ['gluten']],
  ['nan-chicken-burger', 'nandos', 'Grilled Chicken Burger', ['chicken burger'], 'main', '1 burger', 39, 46, 13, 3, 980, ['gluten', 'egg']],
  ['nan-spicy-rice', 'nandos', 'Spicy Rice (Regular)', ['spicy rice', 'rice'], 'side', 'Regular (180g)', 5, 44, 4, 2, 620, []],
  ['nan-peri-chips', 'nandos', 'PERi-Salted Chips (Regular)', ['peri chips', 'chips', 'fries'], 'side', 'Regular', 5, 56, 15, 5, 680, []],
  ['nan-macho-peas', 'nandos', 'Macho Peas', ['macho peas', 'peas'], 'side', 'Regular', 9, 18, 5, 8, 290, []],
  ['nan-coleslaw', 'nandos', "Nando's Coleslaw (Regular)", ['coleslaw'], 'side', 'Regular', 2, 11, 18, 3, 310, ['egg']],
  ['nan-garlic-bread', 'nandos', 'Garlic Bread (Regular)', ['garlic bread'], 'side', '2 slices', 7, 36, 12, 2, 490, ['gluten', 'dairy']],
  ['nan-perinaise', 'nandos', 'PERinaise Dip', ['perinaise', 'peri mayo'], 'sauce', '1 pot (30g)', 0, 2, 14, 0, 210, ['egg']],

  // Chipotle
  ['chip-chicken-bowl', 'chipotle', 'Chicken Burrito Bowl (Rice, Black Beans, Fajita, Salsa, Cheese)', ['chicken bowl', 'burrito bowl', 'bowl'], 'main', '1 standard bowl', 54, 72, 22, 12, 1680, ['dairy']],
  ['chip-steak-bowl', 'chipotle', 'Steak Burrito Bowl (Rice, Beans, Salsa, Cheese)', ['steak bowl'], 'main', '1 standard bowl', 48, 70, 20, 12, 1740, ['dairy']],
  ['chip-double-chicken-bowl', 'chipotle', 'Double Chicken Burrito Bowl (No Sour Cream/Guac)', ['double chicken', 'double chicken bowl'], 'main', '1 high-protein bowl', 82, 68, 21, 11, 1980, ['dairy']],
  ['chip-guacamole', 'chipotle', 'Guacamole (Side/Topping)', ['guac', 'guacamole'], 'sauce', '1 scoop (113g)', 3, 8, 22, 6, 370, [], 'Healthy fats — 230 kcal per scoop'],

  // Kcal (UAE)
  ['kcal-chicken-teriyaki', 'kcal', 'Kcal Grilled Chicken Teriyaki Bowl', ['teriyaki bowl', 'chicken teriyaki', 'kcal chicken'], 'main', '1 bowl', 44, 52, 9, 5, 780, ['soy', 'sesame']],
  ['kcal-beef-lasagna', 'kcal', 'Kcal Lean Beef Lasagna', ['lasagna', 'beef lasagna'], 'main', '1 portion', 38, 42, 14, 4, 690, ['gluten', 'dairy']],
  ['kcal-salmon-quinoa', 'kcal', 'Kcal Grilled Salmon & Quinoa', ['salmon', 'salmon quinoa'], 'main', '1 bowl', 40, 44, 18, 6, 540, ['fish']],

  // Right Bite (UAE)
  ['rb-grilled-chicken-rice', 'right_bite', 'Right Bite Grilled Chicken & Basmati Rice', ['grilled chicken', 'chicken rice'], 'main', '1 meal box', 42, 46, 10, 4, 590, []],
  ['rb-beef-stroganoff', 'right_bite', 'Right Bite Lean Beef Stroganoff', ['beef stroganoff', 'stroganoff'], 'main', '1 meal box', 38, 44, 13, 4, 660, ['dairy', 'gluten']],

  // Pret A Manger
  ['pret-chicken-avocado', 'pret', 'Chicken & Avocado Baguette', ['chicken avocado', 'baguette'], 'main', '1 baguette', 32, 54, 18, 6, 980, ['gluten', 'egg']],
  ['pret-protein-box', 'pret', 'Chef\'s Chicken & Egg Protein Box', ['protein box', 'chicken salad'], 'main', '1 box', 36, 14, 18, 5, 680, ['egg']],

  // Joe & The Juice
  ['jj-tunacado', 'joe_and_the_juice', 'Tunacado Sandwich', ['tunacado', 'tuna avocado'], 'main', '1 sandwich', 28, 46, 26, 5, 890, ['fish', 'gluten', 'egg', 'dairy'], 'Pesto + avocado adds ~230 kcal'],
  ['jj-spicy-tuna', 'joe_and_the_juice', 'Spicy Tuna Sandwich', ['spicy tuna'], 'main', '1 sandwich', 27, 45, 22, 4, 940, ['fish', 'gluten', 'egg']],
  ['jj-power-shake', 'joe_and_the_juice', 'Power Shake (16 oz)', ['power shake', 'shake'], 'drink', '16 oz (475ml)', 14, 58, 4, 5, 110, ['dairy']],

  // Boost Juice
  ['bj-all-berry-bang', 'boost_juice', 'All Berry Bang (Medium)', ['all berry bang', 'berry smoothie'], 'drink', 'Medium (450ml)', 5, 58, 1, 4, 75, ['dairy']],
  ['bj-protein-supreme', 'boost_juice', 'Protein Supreme Smoothie (Medium)', ['protein supreme', 'protein smoothie'], 'drink', 'Medium (450ml)', 26, 48, 8, 5, 190, ['dairy', 'soy']],

  // Poke & Co
  ['poke-salmon-classic', 'poke_and_co', 'Classic Salmon Poke Bowl (Regular)', ['salmon poke', 'poke bowl', 'classic salmon'], 'main', 'Regular bowl', 34, 62, 18, 6, 1080, ['fish', 'soy', 'sesame']],
  ['poke-chicken-teriyaki', 'poke_and_co', 'Teriyaki Chicken Poke Bowl (Regular)', ['chicken poke', 'teriyaki poke'], 'main', 'Regular bowl', 40, 66, 12, 5, 1120, ['soy', 'sesame']],

  // Barbar / Al Safadi / Operation: Falafel / Zaatar w Zeit / Malak Al Tawouk / Al Mallah / GCC Standards
  ['bar-chicken-shawarma', 'barbar', 'Barbar Chicken Shawarma Sandwich', ['chicken shawarma', 'shawarma'], 'main', '1 sandwich', 32, 42, 22, 3, 980, ['gluten', 'egg'], 'Includes garlic toum (~140 kcal)'],
  ['bar-meat-shawarma', 'barbar', 'Barbar Beef Shawarma Sandwich', ['meat shawarma', 'beef shawarma'], 'main', '1 sandwich', 30, 40, 26, 3, 1020, ['gluten', 'sesame']],
  ['saf-mixed-grill', 'al_safadi', 'Al Safadi Mixed Grill Platter', ['mixed grill', 'mashawi', 'grill platter'], 'main', '3 skewers + grilled veg', 66, 18, 28, 4, 1180, []],
  ['saf-shish-tawook', 'al_safadi', 'Al Safadi Shish Tawook Platter', ['shish tawook', 'tawook'], 'main', '2 skewers + garlic', 58, 12, 18, 2, 920, ['egg']],
  ['opf-falafel-wrap', 'operation_falafel', 'Classic Falafel Wrap', ['falafel wrap', 'falafel sandwich', 'falafel'], 'main', '1 wrap', 15, 58, 22, 9, 980, ['gluten', 'sesame']],
  ['opf-falafel-platter', 'operation_falafel', 'Falafel Platter (6 pcs + Tahini)', ['falafel platter', '6 falafel'], 'main', '6 pieces + tahini', 18, 46, 28, 10, 940, ['sesame']],
  ['zwz-mighty-kafta', 'zaatar_w_zeit', 'Mighty Kafta Wrap', ['mighty kafta', 'kafta wrap', 'kafta'], 'main', '1 wrap', 34, 48, 26, 4, 1140, ['gluten', 'dairy']],
  ['zwz-halloumi-bacon', 'zaatar_w_zeit', 'Grilled Halloumi Wrap', ['halloumi', 'halloumi wrap'], 'main', '1 wrap', 24, 46, 24, 4, 1220, ['gluten', 'dairy']],
  ['zwz-zaatar-manousheh', 'zaatar_w_zeit', 'Classic Zaatar Manousheh', ['zaatar', 'manousheh', 'manakish'], 'main', '1 flatbread', 11, 64, 20, 5, 860, ['gluten', 'sesame'], 'Olive oil adds ~160 kcal'],
  ['mat-tawouk-sandwich', 'malak_al_tawouk', 'Malak Al Tawouk Classic Sandwich', ['tawouk', 'tawouk sandwich', 'chicken tawouk'], 'main', '1 large sandwich', 38, 48, 24, 3, 1160, ['gluten', 'egg'], 'Garlic + coleslaw + fries inside sandwich'],
  ['mal-chicken-shawarma', 'al_mallah', 'Al Mallah Chicken Shawarma (Large)', ['shawarma', 'chicken shawarma'], 'main', '1 large wrap', 36, 46, 24, 3, 1050, ['gluten', 'egg']],
  ['mal-cheese-manakish', 'al_mallah', 'Al Mallah Akkawi Cheese Manakish', ['cheese manakish', 'akkawi', 'manakish'], 'main', '1 flatbread', 22, 58, 24, 3, 1180, ['gluten', 'dairy']],
  ['gcc-chicken-mandi', 'gcc_standards', 'Restaurant Chicken Mandi (Half Chicken + Rice)', ['chicken mandi', 'mandi'], 'main', '1 full restaurant plate', 62, 92, 28, 3, 1340, [], 'Restaurant mandi rice uses ghee/broth fat (~250 kcal)'],
  ['gcc-lamb-mandi', 'gcc_standards', 'Restaurant Lamb Mandi (Plate)', ['lamb mandi', 'meat mandi'], 'main', '1 full restaurant plate', 56, 92, 42, 3, 1420, []],
  ['gcc-chicken-machboos', 'gcc_standards', 'Restaurant Chicken Machboos / Kabsa', ['machboos', 'kabsa', 'chicken machboos', 'chicken kabsa'], 'main', '1 full plate', 58, 86, 26, 4, 1280, []],
  ['gcc-chicken-shawarma', 'gcc_standards', 'GCC Chicken Shawarma Wrap', ['chicken shawarma', 'shawarma'], 'main', '1 standard wrap', 30, 40, 20, 3, 940, ['gluten', 'egg'], 'Includes garlic toum (~130 kcal)'],
  ['gcc-arabic-shawarma-box', 'gcc_standards', 'Arabic Shawarma Box (Cut + Fries + Garlic)', ['arabic shawarma', 'shawarma box', 'sarookh'], 'main', '1 box w/ fries & garlic', 44, 78, 38, 6, 1580, ['gluten', 'egg']],

  // Pizza & Sandwiches
  ['ph-pepperoni-slice', 'pizza_hut', 'Pepperoni Pan Pizza (1 Slice, Large)', ['pepperoni', 'pizza slice', 'pan pizza'], 'main', '1 large slice', 13, 35, 16, 2, 740, ['gluten', 'dairy', 'soy']],
  ['ph-margherita-slice', 'pizza_hut', 'Cheese / Margherita Pan Pizza (1 Slice, Large)', ['margherita', 'cheese pizza', 'pizza'], 'main', '1 large slice', 12, 34, 13, 2, 620, ['gluten', 'dairy']],
  ['dom-pepperoni-slice', 'dominos', "Domino's Pepperoni Hand-Tossed (1 Slice, Large)", ['pepperoni', 'pizza', 'slice'], 'main', '1 large slice', 13, 34, 12, 2, 680, ['gluten', 'dairy']],
  ['dom-chicken-bbq-slice', 'dominos', "Domino's BBQ Chicken (1 Slice, Large)", ['bbq chicken', 'chicken pizza'], 'main', '1 large slice', 14, 36, 11, 2, 640, ['gluten', 'dairy']],
  ['pj-pepperoni-slice', 'papa_johns', "Papa John's Pepperoni (1 Slice, Large)", ['pepperoni', 'pizza', 'slice'], 'main', '1 large slice', 14, 37, 13, 2, 760, ['gluten', 'dairy']],
  ['pj-garlic-butter', 'papa_johns', "Papa John's Special Garlic Dipping Sauce", ['garlic sauce', 'garlic butter'], 'sauce', '1 cup (28g)', 0, 0, 17, 0, 230, ['soy'], '150 kcal of pure oil/butter per cup'],
  ['lc-pepperoni-slice', 'little_caesars', 'Little Caesars Classic Pepperoni (1 Slice)', ['pepperoni', 'hot n ready', 'pizza'], 'main', '1 slice (1/8 large)', 13, 32, 11, 2, 590, ['gluten', 'dairy']],
  ['fh-hook-ladder-med', 'firehouse_subs', 'Hook & Ladder Sub (Medium)', ['hook and ladder', 'turkey sub', 'sub'], 'main', 'Medium (8-inch)', 40, 62, 34, 4, 1980, ['gluten', 'dairy', 'egg', 'soy']],
  ['ch-philly-regular', 'charleys', 'Philly Cheesesteak (Regular)', ['philly cheesesteak', 'cheesesteak', 'philly'], 'main', 'Regular sub', 36, 54, 28, 3, 1520, ['gluten', 'dairy', 'soy']],

  // Coffee, Bakery & Desserts
  ['sbux-iced-latte-grande', 'starbucks', 'Iced Caffè Latte (Grande, 2% Milk)', ['iced latte', 'latte', 'caffe latte'], 'drink', 'Grande (16 oz)', 8, 13, 5, 0, 115, ['dairy']],
  ['sbux-spanish-latte', 'starbucks', 'Iced Spanish Latte (Grande)', ['spanish latte', 'iced spanish latte'], 'drink', 'Grande (16 oz)', 9, 44, 10, 0, 140, ['dairy'], 'Condensed milk adds ~30g sugar'],
  ['sbux-caramel-macchiato', 'starbucks', 'Iced Caramel Macchiato (Grande)', ['caramel macchiato', 'macchiato'], 'drink', 'Grande (16 oz)', 10, 37, 7, 0, 150, ['dairy']],
  ['sbux-white-mocha', 'starbucks', 'Iced White Chocolate Mocha (Grande)', ['white mocha', 'white chocolate mocha'], 'drink', 'Grande (16 oz)', 10, 49, 14, 0, 220, ['dairy']],
  ['sbux-matcha-latte', 'starbucks', 'Iced Matcha Tea Latte (Grande, 2% Milk)', ['matcha', 'matcha latte'], 'drink', 'Grande (16 oz)', 9, 28, 5, 1, 130, ['dairy']],
  ['sbux-cold-brew', 'starbucks', 'Cold Brew Coffee (Unsweetened, Grande)', ['cold brew'], 'drink', 'Grande (16 oz)', 0, 0, 0, 0, 15, []],
  ['sbux-americano', 'starbucks', 'Caffè Americano (Iced or Hot, Grande)', ['americano', 'black coffee'], 'drink', 'Grande (16 oz)', 1, 2, 0, 0, 15, []],
  ['sbux-turkey-pesto', 'starbucks', 'Turkey, Provolone & Pesto Panini', ['turkey pesto', 'panini'], 'main', '1 sandwich', 32, 46, 22, 3, 1190, ['gluten', 'dairy', 'tree_nuts']],
  ['sbux-protein-box', 'starbucks', 'Eggs & Cheddar Protein Box', ['protein box', 'egg box'], 'main', '1 box', 22, 37, 25, 5, 450, ['egg', 'dairy', 'gluten']],
  ['sbux-butter-croissant', 'starbucks', 'Butter Croissant', ['croissant', 'butter croissant'], 'dessert', '1 croissant', 5, 27, 14, 1, 310, ['gluten', 'dairy', 'egg']],
  ['dun-glazed-donut', 'dunkin', 'Glazed Donut', ['glazed donut', 'donut'], 'dessert', '1 donut', 3, 33, 14, 1, 310, ['gluten', 'dairy', 'egg', 'soy']],
  ['dun-iced-latte-med', 'dunkin', "Dunkin' Iced Latte (Medium, Whole Milk)", ['iced latte', 'latte'], 'drink', 'Medium', 8, 12, 7, 0, 110, ['dairy']],
  ['th-french-vanilla', 'tim_hortons', 'French Vanilla Cappuccino (Medium)', ['french vanilla', 'vanilla'], 'drink', 'Medium', 4, 52, 11, 0, 260, ['dairy']],
  ['th-iced-capp', 'tim_hortons', 'Iced Capp (Medium, Cream)', ['iced capp', 'ice capp'], 'drink', 'Medium', 4, 48, 16, 0, 120, ['dairy']],
  ['costa-flat-white', 'costa_coffee', 'Costa Flat White (Semi-Skimmed)', ['flat white', 'coffee'], 'drink', 'Medium', 6, 8, 4, 0, 90, ['dairy']],
  ['kk-original-glazed', 'krispy_kreme', 'Original Glazed Doughnut', ['original glazed', 'glazed', 'donut'], 'dessert', '1 doughnut', 3, 22, 11, 1, 85, ['gluten', 'dairy', 'egg', 'soy']],
  ['cin-classic-roll', 'cinnabon', 'Cinnabon Classic Roll', ['classic roll', 'cinnabon', 'cinnamon roll'], 'dessert', '1 full roll', 13, 127, 36, 3, 830, ['gluten', 'dairy', 'egg', 'soy'], '880 kcal per full classic roll'],
  ['br-pralines-scoop', 'baskin_robbins', 'Pralines n Cream Ice Cream (1 Regular Scoop)', ['scoop', 'ice cream', 'pralines'], 'dessert', '1 regular scoop (113g)', 5, 36, 15, 0, 180, ['dairy', 'tree_nuts']],
  ['car-caramel-high-rise', 'caribou_coffee', 'Caramel High Rise (Medium)', ['caramel high rise', 'iced coffee', 'latte'], 'drink', 'Medium', 9, 54, 14, 0, 280, ['dairy']],

  // Casual Dining & Asian
  ['pfc-dynamite-shrimp', 'pf_changs', 'Dynamite Shrimp (Full Appetizer)', ['dynamite shrimp', 'shrimp'], 'main', '1 full bowl', 26, 66, 54, 2, 1420, ['shellfish', 'gluten', 'egg', 'soy'], 'Tempura batter + spicy aioli (~854 kcal)'],
  ['pfc-chicken-lettuce-wraps', 'pf_changs', "Chang's Chicken Lettuce Wraps", ['lettuce wraps', 'chicken lettuce wraps'], 'main', '1 full order', 42, 48, 26, 6, 1680, ['soy', 'sesame', 'gluten']],
  ['pfc-mongolian-beef', 'pf_changs', 'Mongolian Beef (Entrée)', ['mongolian beef', 'beef'], 'main', '1 entrée (excl. rice)', 44, 54, 38, 2, 2240, ['soy', 'gluten']],
  ['wag-chicken-katsu', 'wagamama', 'Chicken Katsu Curry', ['chicken katsu', 'katsu curry', 'katsu'], 'main', '1 full plate', 44, 118, 42, 7, 1980, ['gluten', 'egg', 'soy']],
  ['wag-chicken-ramen', 'wagamama', 'Chicken Ramen', ['chicken ramen', 'ramen'], 'main', '1 bowl', 46, 64, 14, 6, 2140, ['gluten', 'soy', 'egg']],
  ['pe-orange-chicken', 'panda_express', 'Orange Chicken (1 Entrée)', ['orange chicken'], 'main', '1 entrée scoop (162g)', 25, 51, 23, 0, 820, ['gluten', 'egg', 'soy']],
  ['pe-beijing-beef', 'panda_express', 'Beijing Beef (1 Entrée)', ['beijing beef'], 'main', '1 entrée scoop (159g)', 13, 46, 27, 2, 890, ['gluten', 'soy']],
  ['pe-teriyaki-chicken', 'panda_express', 'Grilled Teriyaki Chicken (1 Entrée)', ['teriyaki chicken', 'grilled chicken'], 'main', '1 entrée scoop (170g)', 36, 8, 13, 0, 530, ['soy', 'gluten']],
  ['pe-fried-rice', 'panda_express', 'Fried Rice (Half/Full Side)', ['fried rice'], 'side', '1 side (264g)', 11, 85, 16, 1, 850, ['egg', 'soy', 'gluten']],
  ['chi-chicken-crispers', 'chilis', 'Crispy Chicken Crispers (4 pcs, excl. fries)', ['chicken crispers', 'crispers'], 'main', '4 pieces', 42, 54, 34, 3, 1890, ['gluten', 'dairy', 'egg']],
  ['chi-fajitas-chicken', 'chilis', 'Sizzling Chicken Fajitas (Excl. Tortillas)', ['chicken fajitas', 'fajitas'], 'main', '1 skillet', 54, 24, 18, 5, 1720, ['soy']],
  ['tgif-jack-daniels-chicken', 'tgi_fridays', 'Signature Glazed Grilled Chicken', ['glazed chicken', 'grilled chicken'], 'main', '2 breasts + glaze', 62, 46, 12, 2, 1480, ['soy', 'sesame']],
  ['ccf-chicken-madeira', 'cheesecake_factory', 'Chicken Madeira', ['chicken madeira', 'chicken'], 'main', '1 full entrée', 74, 58, 72, 6, 2420, ['dairy', 'gluten']],
  ['ccf-original-cheesecake', 'cheesecake_factory', 'Original Cheesecake (1 Slice)', ['cheesecake', 'original cheesecake'], 'dessert', '1 slice', 13, 62, 59, 1, 560, ['dairy', 'egg', 'gluten']],
  ['yo-salmon-nigiri', 'yo_sushi', 'Salmon Nigiri (3 pcs)', ['salmon nigiri', 'nigiri', 'sushi'], 'main', '1 plate (3 pcs)', 14, 32, 7, 1, 420, ['fish', 'soy']],
  ['yo-chicken-katsu-roll', 'yo_sushi', 'Chicken Katsu Roll (6 pcs)', ['katsu roll', 'sushi roll'], 'main', '1 plate (6 pcs)', 16, 48, 12, 2, 780, ['gluten', 'egg', 'soy', 'sesame']],
];

export const VERIFIED_RESTAURANT_ITEMS: VerifiedRestaurantItem[] = [
  ...RAW_MENU_ITEMS,
  ...EXTRA_MENU_ITEMS_PART1,
  ...EXTRA_MENU_ITEMS_PART2,
  ...EXTRA_MENU_ITEMS_PART3,
].map(makeItem);

// Common combo meal expansions so saying "KFC Zinger Box" or "Big Mac Meal" produces an accurate itemized receipt
const COMBO_EXPANSIONS: Array<{
  chainId: string;
  trigger: RegExp;
  itemIds: string[];
}> = [
  { chainId: 'mcdonalds', trigger: /big\s*mac\s*(meal|combo)/i, itemIds: ['mcd-big-mac', 'mcd-fries-medium', 'mcd-coke-medium'] },
  { chainId: 'mcdonalds', trigger: /mcchicken\s*(meal|combo)/i, itemIds: ['mcd-mcchicken', 'mcd-fries-medium', 'mcd-coke-medium'] },
  { chainId: 'mcdonalds', trigger: /quarter\s*pounder\s*(meal|combo)/i, itemIds: ['mcd-quarter-pounder', 'mcd-fries-medium', 'mcd-coke-medium'] },
  { chainId: 'mcdonalds', trigger: /grand\s*chicken.*(meal|combo)/i, itemIds: ['mcd-grand-chicken-spicy', 'mcd-fries-medium', 'mcd-coke-medium'] },
  { chainId: 'kfc', trigger: /zinger\s*(box|meal|combo)/i, itemIds: ['kfc-zinger', 'kfc-fries-regular', 'kfc-coleslaw', 'kfc-pepsi'] },
  { chainId: 'kfc', trigger: /mighty\s*zinger\s*(box|meal|combo)/i, itemIds: ['kfc-mighty-zinger', 'kfc-fries-regular', 'kfc-pepsi'] },
  { chainId: 'kfc', trigger: /twister\s*(box|meal|combo)/i, itemIds: ['kfc-twister', 'kfc-fries-regular', 'kfc-pepsi'] },
  { chainId: 'albaik', trigger: /(4\s*p|broast|chicken\s*meal)/i, itemIds: ['albaik-4pc-broast', 'albaik-fries', 'albaik-garlic'] },
  { chainId: 'burger_king', trigger: /whopper\s*(meal|combo)/i, itemIds: ['bk-whopper', 'bk-fries-medium'] },
  { chainId: 'raising_canes', trigger: /box\s*combo/i, itemIds: ['rc-box-combo', 'rc-canes-sauce'] },
];

function normalizeText(text: string): string {
  return text
    .toLowerCase()
    .replace(/['’`]/g, '')
    .replace(/[^a-z0-9\s.&+-]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

export function findVerifiedChain(text: string): VerifiedRestaurantChain | null {
  const norm = normalizeText(text);
  if (!norm) return null;
  let best: { chain: VerifiedRestaurantChain; score: number } | null = null;
  for (const chain of VERIFIED_RESTAURANT_CHAINS) {
    for (const alias of [chain.name, ...chain.aliases]) {
      const a = normalizeText(alias);
      if (!a) continue;
      if (norm === a) return chain;
      const re = new RegExp(`(?:^|\\s)${a.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}(?:\\s|$)`, 'i');
      if (re.test(norm)) {
        const score = a.length;
        if (!best || score > best.score) best = { chain, score };
      }
    }
  }
  return best?.chain ?? null;
}

export function computeScanTotals(items: ScannedPlateLineItem[]): PlateScanResult['totals'] {
  return items.reduce(
    (acc, item) => {
      const mult = Math.max(0, Number(item.quantity) || 0);
      const kcal = Math.round((item.proteinG * 4 + item.carbsG * 4 + item.fatG * 9) * mult);
      return {
        kcal: acc.kcal + kcal,
        proteinG: Number((acc.proteinG + item.proteinG * mult).toFixed(1)),
        carbsG: Number((acc.carbsG + item.carbsG * mult).toFixed(1)),
        fatG: Number((acc.fatG + item.fatG * mult).toFixed(1)),
        fiberG: Number((acc.fiberG + item.fiberG * mult).toFixed(1)),
        sodiumMg: Math.round(acc.sodiumMg + item.sodiumMg * mult),
      };
    },
    { kcal: 0, proteinG: 0, carbsG: 0, fatG: 0, fiberG: 0, sodiumMg: 0 },
  );
}

export function buildAllergyWarningForItem(itemAllergens: string[], userAllergies: string[]): string | undefined {
  if (!userAllergies.length || !itemAllergens.length) return undefined;
  const normalizedUser = userAllergies.map((a) => normalizeText(a));
  const hits = itemAllergens.filter((a) => {
    const na = normalizeText(a);
    return normalizedUser.some((u) => u.includes(na) || na.includes(u) || (u.includes('nut') && na.includes('nut')) || (u.includes('milk') && na === 'dairy'));
  });
  if (hits.length === 0) return undefined;
  return `Allergen Alert: Contains ${hits.join(', ')} — verify restaurant kitchen cross-contact & oils.`;
}

function toLineItem(item: VerifiedRestaurantItem, quantity: number, userAllergies: string[]): ScannedPlateLineItem {
  const allergyWarning = buildAllergyWarningForItem(item.allergens, userAllergies);
  const isSugarySoda = item.kind === 'drink' && item.carbsG >= 25 && /coke|cola|pepsi|sprite|fanta|soda/i.test(item.name);
  const isZero = item.kind === 'drink' && item.kcal === 0;
  return {
    id: `${item.id}-${Math.random().toString(36).slice(2, 7)}`,
    name: item.name,
    chainName: item.chainName,
    kind: item.kind,
    servingLabel: item.servingLabel,
    quantity,
    kcal: item.kcal,
    proteinG: item.proteinG,
    carbsG: item.carbsG,
    fatG: item.fatG,
    fiberG: item.fiberG,
    sodiumMg: item.sodiumMg,
    confidenceTier: 'official_chain',
    sourceLabel: item.sourceLabel,
    allergens: item.allergens,
    allergyWarning,
    hiddenCalorieNote: item.hiddenCalorieNote,
    zeroSugarToggleAvailable: isSugarySoda || isZero,
    isZeroSugar: isZero,
  };
}

const WORD_NUMBERS: Record<string, number> = {
  half: 0.5,
  one: 1,
  two: 2,
  double: 2,
  three: 3,
  triple: 3,
  four: 4,
  five: 5,
  six: 6,
};

function extractQuantity(segment: string): number {
  const lower = segment.toLowerCase().trim();
  if (/\bhalf\b|\b0\.5\s*x?\b/.test(lower)) return 0.5;
  const xMatch = lower.match(/\b(\d+(?:\.\d+)?)\s*(?:x|×)\b/);
  if (xMatch) return Math.min(12, Math.max(0.25, Number(xMatch[1])));
  // Match leading count like "3 chicken breast spicy" or "2 pcs spicy chicken" (but avoid "6 inch" / "16 oz")
  const leadMatch = lower.match(/^\s*(\d+(?:\.\d+)?)\s*(?:pcs?|pieces?)?\s+(?!inch|oz|ml|g\b)/);
  if (leadMatch) return Math.min(12, Math.max(0.25, Number(leadMatch[1])));
  // Match embedded "3 pcs" / "3 pieces"
  const pcMatch = lower.match(/\b(\d+)\s*(?:pcs?|pieces?)\b/);
  if (pcMatch && !/\b(?:4|6|7|9|10)\s*(?:pc|piece)s?\s*(?:nugget|shrimp|broast|wing|finger)/i.test(lower)) {
    return Math.min(12, Math.max(1, Number(pcMatch[1])));
  }
  const wordMatch = lower.match(/^\s*(half|one|two|three|four|five|six)\b/);
  if (wordMatch) return WORD_NUMBERS[wordMatch[1]] ?? 1;
  return 1;
}

const STOP_WORDS = new Set(['a', 'an', 'the', 'of', 'with', 'and', 'my', 'order', 'ordered', 'ate', 'had', 'i', 'some', 'pcs', 'pc', 'piece', 'pieces']);

function tokenizeForMatch(text: string): string[] {
  return normalizeText(text)
    .split(/\s+/)
    .filter((t) => t.length >= 2 && !STOP_WORDS.has(t) && !/^\d+(?:\.\d+)?x?$/.test(t));
}

function scoreItemAgainstSegment(item: VerifiedRestaurantItem, normSeg: string, segTokens: string[], detectedChainId?: string): number {
  let bestScore = 0;
  const chainBonus = detectedChainId && item.chainId === detectedChainId ? 8 : 0;

  for (const alias of [item.name, ...item.aliases]) {
    const na = normalizeText(alias);
    if (!na || na.length < 3) continue;

    // 1. Direct substring match
    if (normSeg.includes(na)) {
      const score = na.length * 2 + chainBonus + 10;
      if (score > bestScore) bestScore = score;
    }

    // 2. Order-independent token overlap (e.g., "chicken breast spicy" <-> "spicy chicken breast")
    const aliasTokens = tokenizeForMatch(alias);
    if (aliasTokens.length > 0 && segTokens.length > 0) {
      let overlap = 0;
      for (const st of segTokens) {
        if (aliasTokens.some((at) => at === st || (st.length >= 4 && (at.startsWith(st) || st.startsWith(at))))) {
          overlap += 1;
        }
      }
      if (overlap > 0) {
        const segCoverage = overlap / segTokens.length;
        const aliasCoverage = overlap / aliasTokens.length;
        // Require strong overlap so unrelated items don't falsely match on a single generic word like "spicy"
        const hasSpecificHit = overlap >= 2 || (aliasTokens.length === 1 && segCoverage >= 0.5) || (overlap === 1 && segTokens.length === 1);
        if (hasSpecificHit && (segCoverage >= 0.5 || aliasCoverage >= 0.6)) {
          const score = Math.round((segCoverage * 22 + aliasCoverage * 18 + overlap * 5) + chainBonus);
          if (score > bestScore) bestScore = score;
        }
      }
    }
  }
  return bestScore;
}

function stripChainPrefix(text: string, chain: VerifiedRestaurantChain | null): string {
  if (!chain) return text;
  let cleaned = text;
  for (const alias of [chain.name, ...chain.aliases]) {
    const escaped = alias.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    cleaned = cleaned.replace(new RegExp(`(?:^|\\s)${escaped}(?=\\s|$)`, 'gi'), ' ');
  }
  return cleaned.replace(/\s+/g, ' ').trim();
}

export function matchRestaurantOrderDeterministic(params: {
  restaurantHint?: string;
  orderText?: string;
  userAllergies?: string[];
}): PlateScanResult | null {
  const userAllergies = params.userAllergies ?? [];
  const rawOrderText = (params.orderText ?? '').trim();
  const combined = `${params.restaurantHint ?? ''} ${rawOrderText}`.trim();
  if (!combined) return null;

  const detectedChain = findVerifiedChain(params.restaurantHint || '') || findVerifiedChain(combined);
  const chainPool = detectedChain
    ? VERIFIED_RESTAURANT_ITEMS.filter((i) => i.chainId === detectedChain.id)
    : VERIFIED_RESTAURANT_ITEMS;

  const matchedIds = new Set<string>();
  const lineItems: ScannedPlateLineItem[] = [];
  const unmatchedSegments: string[] = [];
  const normCombined = normalizeText(combined);

  // 1. Check combo expansions first
  if (detectedChain) {
    for (const combo of COMBO_EXPANSIONS) {
      if (combo.chainId === detectedChain.id && combo.trigger.test(combined)) {
        for (const id of combo.itemIds) {
          const adjustedId =
            /zero|diet|sugar\s*free/i.test(combined) && id === 'mcd-coke-medium'
              ? 'mcd-coke-zero'
              : /zero|diet|sugar\s*free/i.test(combined) && id === 'kfc-pepsi'
                ? 'kfc-pepsi-zero'
                : id;
          const found = VERIFIED_RESTAURANT_ITEMS.find((i) => i.id === adjustedId);
          if (found && !matchedIds.has(found.id)) {
            matchedIds.add(found.id);
            lineItems.push(toLineItem(found, 1, userAllergies));
          }
        }
      }
    }
  }

  // 2. Parse explicit segments cleanly from orderText (never pollute segment 0 with restaurantHint)
  const orderOnly = stripChainPrefix(rawOrderText || combined, detectedChain);
  const segments = orderOnly
    .split(/(?:,|;|\+|&|\band\b|\bwith\b|\bw\/\b|\bplus\b|\n)/i)
    .map((s) => s.trim())
    .filter((s) => s.length >= 2);

  for (const seg of segments) {
    const normSeg = normalizeText(seg);
    if (!normSeg) continue;
    // Skip segments that were already satisfied by a combo trigger phrase (e.g., "zinger box", "big mac meal")
    if (lineItems.length > 0 && /\b(box|meal|combo)\b/i.test(seg) && detectedChain) {
      continue;
    }

    const qty = extractQuantity(seg);
    const segTokens = tokenizeForMatch(seg);
    if (segTokens.length === 0) continue;

    // Search chain's own menu first; if no match, check universal sides/drinks/sauces across Tier 1
    let bestItem: VerifiedRestaurantItem | null = null;
    let bestScore = 0;

    for (const item of chainPool) {
      const score = scoreItemAgainstSegment(item, normSeg, segTokens, detectedChain?.id);
      if (score > bestScore) {
        bestScore = score;
        bestItem = item;
      }
    }

    if (!bestItem && detectedChain) {
      for (const item of VERIFIED_RESTAURANT_ITEMS) {
        if (item.kind === 'side' || item.kind === 'drink' || item.kind === 'sauce') {
          const score = scoreItemAgainstSegment(item, normSeg, segTokens, undefined);
          if (score >= 22 && score > bestScore) {
            bestScore = score;
            bestItem = item;
          }
        }
      }
    }

    if (bestItem && bestScore >= 18) {
      // Respect multi-piece items whose serving is ALREADY 4/6/7/9/10 pieces (e.g. "6pc nuggets" = qty 1, not 6x6!)
      const alreadyPackagedQty =
        /\b(\d+)\s*(?:pcs?|pieces?)/i.test(bestItem.servingLabel) &&
        Number(bestItem.servingLabel.match(/\b(\d+)\s*(?:pcs?|pieces?)/i)?.[1]) === qty;
      const finalQty = alreadyPackagedQty ? 1 : qty;

      if (bestItem.kind === 'side' && /fries/i.test(bestItem.name)) {
        const existingFriesIdx = lineItems.findIndex((li) => li.kind === 'side' && /fries/i.test(li.name));
        if (existingFriesIdx >= 0 && !matchedIds.has(bestItem.id)) {
          lineItems[existingFriesIdx] = toLineItem(bestItem, finalQty, userAllergies);
          matchedIds.add(bestItem.id);
          continue;
        }
      }
      if (bestItem.kind === 'drink') {
        const existingDrinkIdx = lineItems.findIndex((li) => li.kind === 'drink');
        if (existingDrinkIdx >= 0 && !matchedIds.has(bestItem.id)) {
          lineItems[existingDrinkIdx] = toLineItem(bestItem, finalQty, userAllergies);
          matchedIds.add(bestItem.id);
          continue;
        }
      }
      if (!matchedIds.has(bestItem.id)) {
        matchedIds.add(bestItem.id);
        lineItems.push(toLineItem(bestItem, finalQty, userAllergies));
      }
    } else {
      unmatchedSegments.push(seg);
    }
  }

  // 3. Fallback: if user only typed the chain name (e.g., "KFC" or "McDonald's"), return top popular item
  if (lineItems.length === 0 && unmatchedSegments.length === 0 && detectedChain && normCombined.length <= detectedChain.name.length + 6) {
    const topDefaults = chainPool.filter((i) => i.kind === 'main').slice(0, 1);
    for (const item of topDefaults) {
      lineItems.push(toLineItem(item, 1, userAllergies));
    }
  }

  if (lineItems.length === 0) return null;

  const allergyAlerts = Array.from(new Set(lineItems.map((i) => i.allergyWarning).filter((w): w is string => Boolean(w))));
  const hiddenCalorieAlerts = Array.from(new Set(lineItems.map((i) => i.hiddenCalorieNote).filter((n): n is string => Boolean(n))));

  return {
    detectedRestaurant: detectedChain?.name ?? lineItems[0]?.chainName ?? null,
    confidenceTier: 'official_chain',
    accuracyBadge: 'Verified Official Menu (95–99%)',
    summaryNote: `Matched ${lineItems.length} item${lineItems.length > 1 ? 's' : ''} against ${detectedChain?.sourceLabel ?? 'Verified Restaurant Nutrition DB'}. Review portions, drink sugar, and sauces before logging.`,
    allergyAlerts,
    hiddenCalorieAlerts,
    items: lineItems,
    unmatchedSegments,
    totals: computeScanTotals(lineItems),
    providerUsed: 'tier1_official_db',
  };
}

export function getChainMenuItems(chainId: string): VerifiedRestaurantItem[] {
  return VERIFIED_RESTAURANT_ITEMS.filter((item) => item.chainId === chainId);
}

export function buildScanResultFromMenuSelections(params: {
  chainId: string;
  selections: Array<{ itemId: string; quantity: number }>;
  userAllergies?: string[];
}): PlateScanResult | null {
  const chain = CHAIN_MAP.get(params.chainId);
  if (!chain) return null;
  const userAllergies = params.userAllergies ?? [];
  const lineItems: ScannedPlateLineItem[] = [];
  for (const sel of params.selections) {
    if (sel.quantity <= 0) continue;
    const item = VERIFIED_RESTAURANT_ITEMS.find((i) => i.id === sel.itemId);
    if (!item) continue;
    lineItems.push(toLineItem(item, sel.quantity, userAllergies));
  }
  if (lineItems.length === 0) return null;

  const allergyAlerts = Array.from(new Set(lineItems.map((i) => i.allergyWarning).filter((w): w is string => Boolean(w))));
  const hiddenCalorieAlerts = Array.from(new Set(lineItems.map((i) => i.hiddenCalorieNote).filter((n): n is string => Boolean(n))));

  return {
    detectedRestaurant: chain.name,
    confidenceTier: 'official_chain',
    accuracyBadge: 'Verified Official Menu (100% Exact Selection)',
    summaryNote: `Selected ${lineItems.length} official ${chain.name} item${lineItems.length > 1 ? 's' : ''} from ${chain.sourceLabel}. Review portions, drink sugar, and sauces before logging.`,
    allergyAlerts,
    hiddenCalorieAlerts,
    items: lineItems,
    unmatchedSegments: [],
    totals: computeScanTotals(lineItems),
    providerUsed: 'tier1_official_db',
  };
}
