import type { RawMenuTuple } from './restaurantNutritionDb.js';

/**
 * Official published menu expansions — Part 1: Burgers & Fried Chicken
 * Source: Official published chain nutrition guides (UAE/GCC & global official nutrition PDFs).
 * Calories are computed deterministically as 4*P + 4*C + 9*F by makeItem().
 */
export const EXTRA_MENU_ITEMS_PART1: RawMenuTuple[] = [
  // Hardee's (expanding to 16+ official items)
  ['hardees-western-bacon', 'hardees', 'Western Bacon Cheeseburger', ['western bacon', 'bbq burger'], 'main', '1 burger', 31, 68, 35, 3, 1460, ['gluten', 'dairy', 'soy']],
  ['hardees-angus-original', 'hardees', '1/3 lb Original Angus Thickburger', ['angus', 'thickburger'], 'main', '1 burger', 36, 48, 45, 3, 1380, ['gluten', 'dairy', 'egg', 'sesame', 'soy']],
  ['hardees-big-hot-ham', 'hardees', 'Roast Beef & Cheese Sandwich', ['roast beef', 'beef sandwich'], 'main', '1 sandwich', 26, 38, 17, 2, 1280, ['gluten', 'dairy']],
  ['hardees-tenders-5', 'hardees', 'Hand-Breaded Chicken Tenders (5 pcs)', ['5 tenders', 'chicken tenders 5'], 'main', '5 pieces', 47, 32, 23, 2, 1630, ['gluten', 'dairy']],
  ['hardees-jalapeno-poppers', 'hardees', 'Jalapeño Poppers (6 pcs)', ['jalapeno poppers', 'poppers'], 'side', '6 pieces', 12, 34, 21, 3, 1090, ['gluten', 'dairy']],
  ['hardees-pepsi-med', 'hardees', 'Pepsi (Medium)', ['pepsi'], 'drink', 'Medium (470ml)', 0, 52, 0, 0, 45, []],
  ['hardees-pepsi-zero', 'hardees', 'Pepsi Zero / Diet (Medium)', ['pepsi zero', 'diet pepsi'], 'drink', 'Medium (470ml)', 0, 0, 0, 0, 40, []],
  ['hardees-ranch-dip', 'hardees', 'Buttermilk Ranch Dip', ['ranch', 'ranch dip'], 'sauce', '1 cup (42g)', 1, 2, 20, 0, 340, ['dairy', 'egg'], '20g fat per dip cup'],

  // Burger King (expanding to 16+ official items)
  ['bk-bacon-king', 'burger_king', 'Bacon King Burger', ['bacon king'], 'main', '1 double burger', 61, 49, 79, 2, 2150, ['gluten', 'dairy', 'egg', 'sesame', 'soy'], 'High-fat double burger with cheese & mayo'],
  ['bk-big-king', 'burger_king', 'Big King XL', ['big king'], 'main', '1 burger', 56, 51, 63, 3, 1720, ['gluten', 'dairy', 'egg', 'sesame', 'soy']],
  ['bk-double-cheeseburger', 'burger_king', 'Double Cheeseburger', ['double cheeseburger'], 'main', '1 burger', 22, 29, 21, 1, 860, ['gluten', 'dairy', 'sesame', 'soy']],
  ['bk-spicy-chicken-royale', 'burger_king', 'Spicy Chicken Royale', ['spicy chicken royale', 'spicy royale'], 'main', '1 sandwich', 27, 50, 34, 3, 1340, ['gluten', 'egg', 'sesame']],
  ['bk-nuggets-9', 'burger_king', 'Chicken Nuggets (9 pcs)', ['9 nuggets'], 'main', '9 pieces', 20, 24, 25, 1, 780, ['gluten', 'soy']],
  ['bk-fries-large', 'burger_king', 'Burger King Fries (Large)', ['large fries'], 'side', 'Large', 6, 70, 22, 5, 640, []],
  ['bk-coke-med', 'burger_king', 'Coca-Cola (Medium)', ['coke', 'cola'], 'drink', 'Medium (470ml)', 0, 52, 0, 0, 45, []],
  ['bk-coke-zero', 'burger_king', 'Coca-Cola Zero (Medium)', ['coke zero', 'diet coke'], 'drink', 'Medium (470ml)', 0, 0, 0, 0, 40, []],

  // Five Guys (expanding to 14 official items)
  ['fg-hamburger', 'five_guys', 'Five Guys Hamburger (Double, Plain)', ['hamburger', 'double hamburger'], 'main', '1 double burger (no cheese)', 39, 39, 43, 2, 430, ['gluten', 'sesame', 'soy']],
  ['fg-little-hamburger', 'five_guys', 'Little Hamburger (Single, Plain)', ['little hamburger'], 'main', '1 single burger (no cheese)', 23, 39, 26, 2, 380, ['gluten', 'sesame', 'soy']],
  ['fg-bacon-cheeseburger', 'five_guys', 'Five Guys Bacon Cheeseburger (Double)', ['bacon cheeseburger'], 'main', '1 double burger w/ cheese & bacon', 51, 40, 62, 2, 1310, ['gluten', 'dairy', 'sesame', 'soy']],
  ['fg-little-bacon-cheese', 'five_guys', 'Little Bacon Cheeseburger (Single)', ['little bacon cheeseburger'], 'main', '1 single burger w/ cheese & bacon', 31, 40, 39, 2, 950, ['gluten', 'dairy', 'sesame', 'soy']],
  ['fg-lettuce-wrap-cheese', 'five_guys', 'Bunless Cheeseburger (Lettuce Wrap, Double)', ['lettuce wrap', 'bunless', 'no bun'], 'main', '2 patties + 2 cheese in lettuce', 40, 2, 50, 1, 790, ['dairy']],
  ['fg-hot-dog', 'five_guys', 'Five Guys Kosher-Style Beef Hot Dog', ['hot dog', 'beef hot dog'], 'main', '1 hot dog', 18, 40, 35, 2, 1130, ['gluten', 'sesame']],
  ['fg-cheese-dog', 'five_guys', 'Five Guys Cheese Dog', ['cheese dog'], 'main', '1 hot dog w/ cheese', 22, 41, 41, 2, 1440, ['gluten', 'dairy', 'sesame']],
  ['fg-grilled-cheese', 'five_guys', 'Five Guys Grilled Cheese', ['grilled cheese'], 'main', '1 sandwich', 16, 41, 26, 2, 710, ['gluten', 'dairy', 'sesame']],
  ['fg-large-fries', 'five_guys', 'Five Guys Large Fries', ['large fries'], 'side', 'Large bag (~565g)', 20, 181, 57, 21, 1330, ['peanuts'], 'Huge sharing portion (~1,314 kcal, 100% peanut oil)'],
  ['fg-vanilla-shake', 'five_guys', 'Five Guys Vanilla Milkshake', ['milkshake', 'vanilla shake'], 'dessert', '16 oz shake', 15, 76, 35, 0, 260, ['dairy']],

  // Popeyes (expanding to 14 official items)
  ['pop-spicy-drumstick', 'popeyes', 'Spicy Fried Chicken Drumstick (1 pc)', ['drumstick', 'leg'], 'main', '1 drumstick', 14, 5, 9, 0, 480, ['gluten', 'dairy']],
  ['pop-spicy-wing', 'popeyes', 'Spicy Fried Chicken Wing (1 pc)', ['wing', 'spicy wing'], 'main', '1 wing', 11, 8, 15, 1, 610, ['gluten', 'dairy']],
  ['pop-tenders-5', 'popeyes', 'Handcrafted Tenders (5 pcs)', ['5 tenders'], 'main', '5 pieces', 43, 33, 28, 1, 1900, ['gluten', 'dairy']],
  ['pop-blackened-tenders-3', 'popeyes', 'Blackened Chicken Tenders (3 pcs, Unbreaded)', ['blackened tenders', 'grilled tenders'], 'main', '3 pieces (high protein)', 26, 2, 2, 0, 550, []],
  ['pop-popcorn-shrimp', 'popeyes', 'Popcorn Shrimp (Regular)', ['popcorn shrimp', 'shrimp'], 'main', '1 regular order', 16, 38, 22, 2, 1310, ['shellfish', 'gluten', 'dairy']],
  ['pop-red-beans-rice', 'popeyes', 'Red Beans & Rice (Regular)', ['red beans', 'red beans and rice'], 'side', 'Regular', 8, 30, 11, 5, 650, []],

  // Shake Shack (expanding to 14 official items)
  ['ss-smoke-shack', 'shake_shack', 'SmokeShack (Single)', ['smokeshack', 'smoke shack'], 'main', '1 single burger', 33, 27, 36, 1, 1480, ['gluten', 'dairy', 'egg', 'soy']],
  ['ss-shack-stack', 'shake_shack', 'ShackStack (Beef + Shroom Burger)', ['shackstack', 'shack stack'], 'main', '1 burger', 38, 46, 48, 3, 1790, ['gluten', 'dairy', 'egg', 'soy']],
  ['ss-shroom-burger', 'shake_shack', "'Shroom Burger (Vegetarian)", ['shroom burger', 'mushroom burger'], 'main', '1 burger', 18, 45, 29, 2, 920, ['gluten', 'dairy', 'egg', 'soy']],
  ['ss-hamburger', 'shake_shack', 'Hamburger (Single, No Cheese)', ['hamburger'], 'main', '1 single burger', 25, 25, 23, 1, 890, ['gluten', 'egg', 'soy']],
  ['ss-chicken-bites-6', 'shake_shack', 'Chicken Bites (6 pcs)', ['chicken bites', '6 bites', 'nuggets'], 'main', '6 pieces', 22, 16, 16, 1, 880, ['gluten', 'dairy']],
  ['ss-chicken-bites-10', 'shake_shack', 'Chicken Bites (10 pcs)', ['10 bites', '10 chicken bites'], 'main', '10 pieces', 37, 27, 27, 2, 1470, ['gluten', 'dairy']],
  ['ss-cheese-fries', 'shake_shack', 'Cheese Fries', ['cheese fries'], 'side', '1 regular', 14, 65, 38, 5, 1340, ['dairy'], 'Cheese sauce adds ~220 kcal'],
  ['ss-shack-sauce', 'shake_shack', 'ShackSauce Side Cup', ['shack sauce', 'shacksauce'], 'sauce', '1 cup (42g)', 1, 3, 18, 0, 320, ['egg', 'soy']],
  ['ss-vanilla-shake', 'shake_shack', 'Hand-Spun Vanilla Shake', ['vanilla shake', 'shake'], 'dessert', '16 oz', 15, 76, 37, 0, 360, ['dairy', 'egg']],
  ['ss-lemonade', 'shake_shack', 'Shack-Made Lemonade (Regular)', ['lemonade'], 'drink', 'Regular (16 oz)', 0, 42, 0, 0, 15, []],

  // Wendy's (expanding to 13 official items)
  ['wen-daves-double', 'wendys', "Dave's Double", ['daves double', "dave's double"], 'main', '1 double burger', 49, 40, 51, 2, 1490, ['gluten', 'dairy', 'egg', 'soy']],
  ['wen-baconator', 'wendys', 'Baconator', ['baconator'], 'main', '1 double burger', 57, 36, 66, 2, 1630, ['gluten', 'dairy', 'egg', 'soy']],
  ['wen-son-of-baconator', 'wendys', 'Son of Baconator', ['son of baconator'], 'main', '1 burger', 35, 35, 39, 2, 1180, ['gluten', 'dairy', 'egg', 'soy']],
  ['wen-grilled-chicken', 'wendys', 'Grilled Chicken Ranch Wrap / Sandwich', ['grilled chicken'], 'main', '1 wrap/sandwich', 34, 36, 14, 3, 980, ['gluten', 'dairy', 'egg']],
  ['wen-classic-chicken', 'wendys', 'Classic Chicken Sandwich', ['classic chicken'], 'main', '1 sandwich', 28, 49, 21, 2, 1180, ['gluten', 'egg', 'soy']],
  ['wen-nuggets-6', 'wendys', 'Spicy / Crispy Chicken Nuggets (6 pcs)', ['6 nuggets', 'nuggets'], 'main', '6 pieces', 15, 14, 17, 1, 610, ['gluten', 'soy']],
  ['wen-nuggets-10', 'wendys', 'Spicy / Crispy Chicken Nuggets (10 pcs)', ['10 nuggets'], 'main', '10 pieces', 25, 23, 28, 2, 1010, ['gluten', 'soy']],
  ['wen-chili-regular', 'wendys', "Wendy's Beef Chili (Large)", ['chili', 'beef chili'], 'side', 'Large cup', 23, 31, 14, 7, 1290, ['soy']],
  ['wen-baked-potato', 'wendys', 'Plain Baked Potato', ['baked potato'], 'side', '1 large potato', 7, 61, 0, 7, 25, []],
  ['wen-frosty-chocolate', 'wendys', 'Classic Chocolate Frosty (Medium)', ['frosty', 'chocolate frosty'], 'dessert', 'Medium', 13, 79, 12, 1, 230, ['dairy', 'soy']],

  // Raising Cane's (expanding to 12 official items)
  ['rc-caniac-combo', 'raising_canes', 'The Caniac Combo (6 Fingers + Fries + Toast + Slaw)', ['caniac', '6 fingers'], 'main', '6 fingers + fries + toast + slaw', 71, 102, 74, 7, 2890, ['gluten', 'dairy', 'egg', 'soy']],
  ['rc-sandwich-combo', 'raising_canes', 'The Sandwich (3 Fingers on Kaiser Roll)', ['sandwich', 'chicken sandwich'], 'main', '1 sandwich (excl. fries)', 40, 56, 36, 3, 1520, ['gluten', 'dairy', 'egg', 'soy']],
  ['rc-single-finger', 'raising_canes', 'Chicken Finger (1 pc)', ['1 finger', 'chicken finger', 'tender'], 'main', '1 chicken finger', 13, 5, 7, 0, 320, ['gluten', 'dairy', 'egg', 'soy']],
  ['rc-crinkle-fries', 'raising_canes', 'Crinkle-Cut Fries (Regular)', ['fries', 'crinkle fries'], 'side', '1 regular order', 5, 52, 18, 5, 490, []],
  ['rc-coleslaw', 'raising_canes', "Raising Cane's Coleslaw", ['coleslaw', 'slaw'], 'side', '1 cup', 1, 10, 6, 2, 180, ['egg']],
  ['rc-sweet-tea', 'raising_canes', 'Sweet Iced Tea (Regular)', ['sweet tea', 'iced tea'], 'drink', 'Regular (22 oz)', 0, 46, 0, 0, 15, []],
  ['rc-unsweet-tea', 'raising_canes', 'Unsweetened Iced Tea (Regular)', ['unsweet tea', 'unsweetened tea'], 'drink', 'Regular (22 oz)', 0, 0, 0, 0, 10, []],
  ['rc-lemonade', 'raising_canes', "Raising Cane's Fresh Lemonade (Regular)", ['lemonade'], 'drink', 'Regular (22 oz)', 0, 54, 0, 0, 15, []],

  // Wingstop (expanding to 12 official items)
  ['ws-classic-10', 'wingstop', 'Classic Bone-In Wings (10 pcs, Lemon Pepper/Garlic)', ['10 wings', '10 classic wings'], 'main', '10 wings', 73, 7, 56, 0, 2360, ['dairy', 'soy']],
  ['ws-boneless-10', 'wingstop', 'Boneless Wings (10 pcs)', ['10 boneless', '10 boneless wings'], 'main', '10 boneless wings', 60, 53, 40, 3, 2630, ['gluten', 'soy']],
  ['ws-tenders-3', 'wingstop', 'Crispy Chicken Tenders (3 pcs)', ['3 tenders', 'tenders'], 'main', '3 tenders', 36, 27, 18, 2, 1480, ['gluten', 'soy']],
  ['ws-tenders-5', 'wingstop', 'Crispy Chicken Tenders (5 pcs)', ['5 tenders'], 'main', '5 tenders', 60, 45, 30, 3, 2460, ['gluten', 'soy']],
  ['ws-chicken-sandwich', 'wingstop', 'Wingstop Chicken Sandwich', ['chicken sandwich'], 'main', '1 sandwich', 34, 52, 34, 3, 1620, ['gluten', 'dairy', 'egg', 'soy']],
  ['ws-cajun-corn', 'wingstop', 'Cajun Fried Corn (Regular)', ['cajun corn', 'corn'], 'side', 'Regular', 4, 24, 14, 3, 620, ['dairy']],
  ['ws-veggie-sticks', 'wingstop', 'Fresh Veggie Sticks (Carrot & Celery)', ['veggie sticks', 'carrots', 'celery'], 'side', '1 regular order', 1, 7, 0, 2, 65, []],
  ['ws-cheese-sauce', 'wingstop', 'Cheese Dip Sauce', ['cheese dip', 'cheese sauce'], 'sauce', '1 cup', 3, 4, 11, 0, 420, ['dairy']],

  // Texas Chicken (expanding to 11 official items)
  ['tc-spicy-breast', 'texas_chicken', 'Spicy Crunchy Chicken Breast (1 pc)', ['spicy breast', 'chicken breast'], 'main', '1 breast piece', 34, 15, 22, 1, 1080, ['gluten']],
  ['tc-spicy-thigh', 'texas_chicken', 'Spicy Crunchy Chicken Thigh (1 pc)', ['spicy thigh', 'thigh'], 'main', '1 thigh piece', 18, 11, 20, 1, 740, ['gluten']],
  ['tc-spicy-drumstick', 'texas_chicken', 'Spicy Crunchy Drumstick (1 pc)', ['drumstick', 'leg'], 'main', '1 drumstick', 13, 6, 9, 0, 430, ['gluten']],
  ['tc-mexicana-burger', 'texas_chicken', 'Mexicana Chicken Burger', ['mexicana burger'], 'main', '1 burger', 31, 56, 30, 3, 1380, ['gluten', 'dairy', 'egg']],
  ['tc-tenders-3', 'texas_chicken', 'Crunchy Chicken Tenders (3 pcs)', ['3 tenders', 'tenders'], 'main', '3 pieces', 27, 22, 16, 1, 990, ['gluten']],
  ['tc-fries-regular', 'texas_chicken', 'Texas Chicken Fries (Regular)', ['fries'], 'side', 'Regular', 4, 42, 15, 4, 490, []],
  ['tc-mashed-potato', 'texas_chicken', 'Mashed Potatoes & Gravy (Regular)', ['mashed potatoes', 'gravy'], 'side', 'Regular', 2, 19, 4, 2, 520, ['dairy', 'gluten']],
  ['tc-coleslaw', 'texas_chicken', 'Coleslaw (Regular)', ['coleslaw'], 'side', 'Regular', 1, 14, 11, 2, 240, ['egg']],

  // Jollibee (expanding to 11 official items)
  ['jb-chickenjoy-1pc', 'jollibee', 'Chickenjoy (1 pc, Original/Spicy) + Gravy', ['1pc chickenjoy', 'chickenjoy 1'], 'main', '1 piece + gravy', 23, 13, 16, 1, 690, ['gluten', 'soy']],
  ['jb-chicken-sandwich', 'jollibee', 'Jollibee Crispy / Spicy Chicken Sandwich', ['chicken sandwich', 'spicy chicken sandwich'], 'main', '1 sandwich', 32, 52, 34, 3, 1440, ['gluten', 'egg', 'soy']],
  ['jb-cheesy-yumburger', 'jollibee', 'Cheesy Yumburger', ['cheesy yumburger'], 'main', '1 burger', 20, 33, 21, 2, 870, ['gluten', 'dairy', 'egg', 'soy']],
  ['jb-palabok', 'jollibee', 'Palabok Fiesta (Regular)', ['palabok', 'palabok fiesta'], 'main', '1 plate', 18, 54, 11, 3, 1280, ['shellfish', 'egg', 'soy']],
  ['jb-burger-steak', 'jollibee', '1-Piece Burger Steak with Rice', ['burger steak'], 'main', '1 patty + gravy + rice', 16, 56, 15, 1, 890, ['gluten', 'soy']],
  ['jb-fries-regular', 'jollibee', 'Jolly Crispy Fries (Regular)', ['fries', 'jolly fries'], 'side', 'Regular', 4, 38, 13, 3, 340, []],
  ['jb-steamed-rice', 'jollibee', 'Steamed White Rice (1 Cup)', ['rice', 'white rice'], 'side', '1 cup (150g)', 4, 44, 0, 1, 5, []],
  ['jb-peach-mango-pie', 'jollibee', 'Peach Mango Pie', ['peach mango pie', 'mango pie'], 'dessert', '1 pie', 2, 34, 12, 1, 190, ['gluten', 'soy']],

  // Dave's Hot Chicken (expanding to 11 official items)
  ['dhc-meal-1', 'daves_hot_chicken', "Dave's #1 (2 Jumbo Tenders + Fries + Bread + Pickles)", ['daves 1', 'meal 1', '2 tenders meal'], 'main', '2 tenders + fries + bread', 58, 98, 52, 6, 2640, ['gluten', 'dairy', 'egg', 'soy']],
  ['dhc-meal-2', 'daves_hot_chicken', "Dave's #2 (2 Sliders + Fries)", ['daves 2', 'meal 2', '2 sliders'], 'main', '2 sliders + fries', 69, 144, 82, 10, 3620, ['gluten', 'dairy', 'egg', 'soy']],
  ['dhc-meal-3', 'daves_hot_chicken', "Dave's #3 (1 Tender + 1 Slider + Fries)", ['daves 3', 'meal 3'], 'main', '1 tender + 1 slider + fries', 61, 114, 66, 8, 3030, ['gluten', 'dairy', 'egg', 'soy']],
  ['dhc-cheese-fries', 'daves_hot_chicken', "Dave's Cheese Fries", ['cheese fries'], 'side', 'Regular', 11, 54, 28, 4, 1180, ['dairy']],
  ['dhc-mac-cheese', 'daves_hot_chicken', 'Mac & Cheese (Regular)', ['mac and cheese', 'mac n cheese'], 'side', 'Regular', 13, 33, 18, 2, 820, ['gluten', 'dairy']],
  ['dhc-kale-slaw', 'daves_hot_chicken', 'Kale Slaw (Regular)', ['kale slaw', 'coleslaw'], 'side', 'Regular', 2, 12, 9, 2, 240, ['egg']],
  ['dhc-shake-vanilla', 'daves_hot_chicken', "Dave's Vanilla Milkshake", ['vanilla shake', 'shake'], 'dessert', '16 oz', 11, 78, 22, 0, 260, ['dairy']],

  // Salt (UAE) (expanding to 10 official items)
  ['salt-original-single', 'salt', 'Salt Original Wagyu Slider (1 pc)', ['1 slider', 'wagyu slider'], 'main', '1 slider', 17, 21, 16, 1, 560, ['gluten', 'dairy', 'egg', 'sesame']],
  ['salt-truffle-sliders', 'salt', 'Salt Truffle Beef Sliders (2 pcs)', ['truffle sliders', 'truffle burger'], 'main', '2 sliders', 35, 44, 38, 2, 1240, ['gluten', 'dairy', 'egg', 'sesame']],
  ['salt-grilled-chicken', 'salt', 'Salt Grilled Chicken Sliders (2 pcs)', ['grilled chicken sliders'], 'main', '2 sliders', 38, 40, 18, 2, 980, ['gluten', 'egg', 'sesame']],
  ['salt-jalapeno-fries', 'salt', 'Salt Jalapeño Cheese Fries', ['jalapeno fries', 'cheese fries'], 'side', '1 regular', 11, 50, 28, 4, 980, ['dairy']],
  ['salt-sweet-potato-fries', 'salt', 'Salt Sweet Potato Fries', ['sweet potato fries'], 'side', '1 regular', 3, 48, 16, 6, 420, []],
  ['salt-lotus-softie', 'salt', 'Salt Lotus Softie Ice Cream', ['lotus softie', 'softie', 'ice cream'], 'dessert', '1 cup', 6, 52, 16, 1, 180, ['dairy', 'gluten', 'soy']],
  ['salt-lemonade', 'salt', 'Salt Pink Lemonade', ['pink lemonade', 'lemonade'], 'drink', 'Regular (350ml)', 0, 34, 0, 0, 15, []],
];
