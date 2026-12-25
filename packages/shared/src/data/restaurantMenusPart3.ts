import type { RawMenuTuple } from './restaurantNutritionDb.js';

/**
 * Official published menu expansions — Part 3: Pizza & Sandwiches, Coffee & Bakery, Casual & Asian
 * Source: Official published chain nutrition PDFs & calculators.
 */
export const EXTRA_MENU_ITEMS_PART3: RawMenuTuple[] = [
  // Pizza Hut (expanding to 10 official items)
  ['ph-supreme-slice', 'pizza_hut', 'Super Supreme Pan Pizza (1 Slice, Large)', ['supreme', 'super supreme'], 'main', '1 large slice', 14, 36, 17, 2, 820, ['gluten', 'dairy', 'soy']],
  ['ph-chicken-bbq-slice', 'pizza_hut', 'BBQ Chicken Pan Pizza (1 Slice, Large)', ['bbq chicken', 'chicken pizza'], 'main', '1 large slice', 15, 38, 13, 2, 740, ['gluten', 'dairy', 'soy']],
  ['ph-veggie-slice', 'pizza_hut', 'Veggie Lover\'s Thin \'N Crispy (1 Slice, Large)', ['veggie', 'veggie pizza'], 'main', '1 large slice', 10, 27, 9, 2, 540, ['gluten', 'dairy']],
  ['ph-stuffed-crust-pep', 'pizza_hut', 'Stuffed Crust Pepperoni (1 Slice, Large)', ['stuffed crust', 'stuffed crust pepperoni'], 'main', '1 large slice', 17, 37, 19, 2, 920, ['gluten', 'dairy', 'soy']],
  ['ph-wings-6', 'pizza_hut', 'WingStreet Traditional Bone-In Wings (6 pcs, Plain/Buffalo)', ['wings', '6 wings'], 'main', '6 wings', 44, 4, 28, 0, 1380, ['soy']],
  ['ph-garlic-bread', 'pizza_hut', 'Garlic Bread with Cheese (2 Slices)', ['garlic bread', 'cheese garlic bread'], 'side', '2 slices', 10, 34, 14, 2, 580, ['gluten', 'dairy']],
  ['ph-potato-wedges', 'pizza_hut', 'Seasoned Potato Wedges (Regular)', ['potato wedges', 'wedges'], 'side', '1 portion', 4, 42, 12, 4, 620, []],
  ['ph-pepsi-zero', 'pizza_hut', 'Pepsi Zero (Can)', ['pepsi zero', 'diet pepsi'], 'drink', '330ml', 0, 0, 0, 0, 30, []],

  // Domino's (expanding to 10 official items)
  ['dom-margherita-slice', 'dominos', "Domino's Classic Cheese / Margherita (1 Slice, Large)", ['margherita', 'cheese pizza'], 'main', '1 large slice', 12, 34, 10, 2, 580, ['gluten', 'dairy']],
  ['dom-extravaganzza-slice', 'dominos', "Domino's ExtravaganZZa (1 Slice, Large)", ['extravaganzza', 'supreme'], 'main', '1 large slice', 15, 36, 15, 2, 820, ['gluten', 'dairy', 'soy']],
  ['dom-thin-pepperoni', 'dominos', "Domino's Crunchy Thin Crust Pepperoni (1 Slice, Large)", ['thin crust', 'thin pepperoni'], 'main', '1 slice (1/8 large)', 10, 19, 11, 1, 560, ['gluten', 'dairy']],
  ['dom-chicken-kickers', 'dominos', 'Boneless Chicken Kickers (6 pcs)', ['chicken kickers', 'kickers'], 'main', '6 pieces', 22, 18, 12, 1, 860, ['gluten', 'soy']],
  ['dom-wings-6', 'dominos', 'Oven-Baked Chicken Wings (6 pcs, Plain/Hot)', ['wings', '6 wings'], 'main', '6 wings', 40, 3, 26, 0, 1240, []],
  ['dom-cheesy-bread', 'dominos', 'Stuffed Cheesy Bread (2 Pieces)', ['cheesy bread', 'garlic bread'], 'side', '2 pieces', 14, 34, 14, 2, 620, ['gluten', 'dairy']],
  ['dom-garlic-dip', 'dominos', 'Garlic Dipping Cup', ['garlic dip', 'garlic sauce'], 'sauce', '1 cup (43g)', 0, 1, 28, 0, 320, ['soy'], '250 kcal of garlic oil per cup'],
  ['dom-choco-lava', 'dominos', 'Chocolate Lava Crunch Cake (1 Cake)', ['lava cake', 'chocolate lava'], 'dessert', '1 cake', 5, 51, 16, 2, 230, ['gluten', 'dairy', 'egg', 'soy']],

  // Papa John's (expanding to 10 official items)
  ['pj-cheese-slice', 'papa_johns', "Papa John's Original Cheese Pizza (1 Slice, Large)", ['cheese pizza', 'margherita'], 'main', '1 large slice', 12, 37, 10, 2, 680, ['gluten', 'dairy']],
  ['pj-chicken-bbq-slice', 'papa_johns', "Papa John's Chicken BBQ (1 Slice, Large)", ['chicken bbq', 'bbq chicken'], 'main', '1 large slice', 14, 41, 10, 2, 740, ['gluten', 'dairy']],
  ['pj-works-slice', 'papa_johns', "Papa John's The Works (1 Slice, Large)", ['the works', 'supreme'], 'main', '1 large slice', 15, 38, 14, 2, 860, ['gluten', 'dairy']],
  ['pj-thin-pepperoni', 'papa_johns', "Papa John's Thin Crust Pepperoni (1 Slice, Large)", ['thin crust'], 'main', '1 slice', 11, 22, 13, 1, 640, ['gluten', 'dairy']],
  ['pj-papadia-chicken', 'papa_johns', 'Grilled BBQ Chicken & Bacon Papadia', ['papadia'], 'main', '1 flatbread sandwich', 38, 86, 30, 4, 1890, ['gluten', 'dairy']],
  ['pj-wings-6', 'papa_johns', 'Oven-Baked Wings (6 pcs, Unsalted/Buffalo)', ['wings', '6 wings'], 'main', '6 wings', 42, 4, 27, 0, 1290, []],
  ['pj-breadsticks', 'papa_johns', 'Garlic Parmesan Breadsticks (2 Sticks)', ['breadsticks'], 'side', '2 sticks', 10, 48, 8, 2, 520, ['gluten', 'dairy']],
  ['pj-cheese-sticks', 'papa_johns', 'Cheesesticks (2 Sticks)', ['cheesesticks', 'cheese sticks'], 'side', '2 sticks', 12, 34, 10, 2, 560, ['gluten', 'dairy']],

  // Little Caesars (expanding to 10 official items)
  ['lc-cheese-slice', 'little_caesars', 'Classic Cheese Pizza (1 Slice, Large)', ['cheese pizza', 'margherita'], 'main', '1 slice (1/8 large)', 12, 32, 9, 2, 510, ['gluten', 'dairy']],
  ['lc-extra-most-bestest', 'little_caesars', 'ExtraMostBestest Pepperoni (1 Slice, Large)', ['extramostbestest', 'extra pepperoni'], 'main', '1 slice', 15, 33, 13, 2, 680, ['gluten', 'dairy']],
  ['lc-deep-dish-pep', 'little_caesars', 'Detroit-Style Deep Dish Pepperoni (1 Corner Slice)', ['deep dish', 'detroit'], 'main', '1 corner slice', 17, 38, 17, 2, 820, ['gluten', 'dairy']],
  ['lc-thin-pepperoni', 'little_caesars', 'Thin Crust Pepperoni (1 Square Slice)', ['thin crust'], 'main', '1 slice', 11, 18, 11, 1, 490, ['gluten', 'dairy']],
  ['lc-crazy-puffs', 'little_caesars', 'Pepperoni Crazy Puffs (4 pcs)', ['crazy puffs', 'puffs'], 'main', '4 puffs', 24, 52, 26, 3, 1260, ['gluten', 'dairy']],
  ['lc-wings-8', 'little_caesars', 'Caesar Wings (8 pcs, Oven-Roasted)', ['wings', '8 wings'], 'main', '8 wings', 56, 4, 36, 0, 1680, []],
  ['lc-crazy-bread', 'little_caesars', 'Crazy Bread (2 Sticks)', ['crazy bread', 'breadsticks'], 'side', '2 sticks', 6, 32, 6, 1, 310, ['gluten', 'dairy']],
  ['lc-italian-cheese-bread', 'little_caesars', 'Italian Cheese Bread (2 Pieces)', ['italian cheese bread', 'cheese bread'], 'side', '2 pieces', 12, 30, 12, 1, 560, ['gluten', 'dairy']],
  ['lc-crazy-sauce', 'little_caesars', 'Crazy Sauce (Marinara Dip)', ['crazy sauce', 'marinara'], 'sauce', '1 cup', 1, 10, 1, 2, 380, []],

  // Firehouse Subs (expanding to 10 official items)
  ['fh-turkey-breast-med', 'firehouse_subs', 'Turkey Breast Sub (Medium, Light Mayo)', ['turkey breast', 'turkey'], 'main', 'Medium (8-inch)', 34, 58, 16, 4, 1520, ['gluten', 'egg']],
  ['fh-smokehouse-brisket', 'firehouse_subs', 'Smokehouse Beef & Cheddar Brisket (Medium)', ['brisket', 'beef brisket'], 'main', 'Medium (8-inch)', 48, 62, 46, 3, 1840, ['gluten', 'dairy', 'egg']],
  ['fh-firehouse-steak', 'firehouse_subs', 'Firehouse Steak & Cheese (Medium)', ['steak and cheese', 'philly'], 'main', 'Medium (8-inch)', 46, 58, 36, 4, 1780, ['gluten', 'dairy', 'egg']],
  ['fh-italian-med', 'firehouse_subs', 'Italian Sub (Medium)', ['italian sub'], 'main', 'Medium (8-inch)', 44, 58, 48, 4, 2480, ['gluten', 'dairy', 'egg']],
  ['fh-club-on-sub', 'firehouse_subs', 'Club on a Sub (Medium)', ['club sub', 'club'], 'main', 'Medium (8-inch)', 42, 60, 34, 4, 2060, ['gluten', 'dairy', 'egg']],
  ['fh-meatball-med', 'firehouse_subs', 'Firehouse Meatball Sub (Medium)', ['meatball sub', 'meatball'], 'main', 'Medium (8-inch)', 36, 68, 38, 5, 1740, ['gluten', 'dairy']],
  ['fh-grilled-chicken-salad', 'firehouse_subs', 'Hook & Ladder Chopped Salad (No Dressing)', ['chopped salad', 'salad'], 'main', '1 salad bowl', 30, 12, 14, 4, 1180, ['dairy']],
  ['fh-chili-cup', 'firehouse_subs', 'Firehouse Beef Chili (Cup)', ['chili'], 'side', '1 cup', 20, 22, 14, 5, 980, ['soy']],
  ['fh-cookie', 'firehouse_subs', 'Chocolate Chip Cookie', ['cookie'], 'dessert', '1 cookie', 4, 44, 15, 2, 240, ['gluten', 'dairy', 'egg', 'soy']],

  // Charleys Philly Steaks (expanding to 10 official items)
  ['ch-chicken-philly', 'charleys', 'Chicken Philly Cheesesteak (Regular)', ['chicken philly', 'chicken cheesesteak'], 'main', 'Regular sub', 38, 52, 22, 3, 1460, ['gluten', 'dairy', 'soy']],
  ['ch-chicken-teriyaki', 'charleys', 'Chicken Teriyaki Sub (Regular)', ['chicken teriyaki', 'teriyaki'], 'main', 'Regular sub', 36, 62, 16, 3, 1580, ['gluten', 'soy']],
  ['ch-chicken-california', 'charleys', 'Chicken California Sub (Regular)', ['chicken california'], 'main', 'Regular sub', 38, 54, 28, 3, 1540, ['gluten', 'dairy', 'egg']],
  ['ch-bacon-3-cheese', 'charleys', 'Bacon 3-Cheese Steak (Regular)', ['bacon 3 cheese', 'bacon steak'], 'main', 'Regular sub', 42, 54, 38, 3, 1890, ['gluten', 'dairy', 'soy']],
  ['ch-old-school-philly', 'charleys', 'Old School Philly Cheesesteak (Regular)', ['old school philly'], 'main', 'Regular sub', 38, 54, 32, 3, 1620, ['gluten', 'dairy']],
  ['ch-gourmet-fries', 'charleys', 'Charleys Gourmet Fries (Regular)', ['fries', 'gourmet fries'], 'side', 'Regular', 5, 48, 17, 4, 580, []],
  ['ch-cheese-fries', 'charleys', 'Ultimate Cheese Fries (Regular)', ['cheese fries'], 'side', 'Regular', 12, 52, 29, 4, 1140, ['dairy']],
  ['ch-strawberry-lemonade', 'charleys', 'Real Fruit Strawberry Lemonade (Regular)', ['strawberry lemonade', 'lemonade'], 'drink', 'Regular (20 oz)', 0, 56, 0, 1, 20, []],
  ['ch-wings-6', 'charleys', 'Classic Bone-In Wings (6 pcs)', ['wings', '6 wings'], 'main', '6 wings', 40, 6, 28, 0, 1340, []],

  // Dunkin' (expanding to 10 official items)
  ['dun-boston-kreme', 'dunkin', 'Boston Kreme Donut', ['boston kreme'], 'dessert', '1 donut', 4, 41, 14, 1, 340, ['gluten', 'dairy', 'egg', 'soy']],
  ['dun-chocolate-frosted', 'dunkin', 'Chocolate Frosted Donut', ['chocolate frosted', 'chocolate donut'], 'dessert', '1 donut', 4, 37, 14, 1, 340, ['gluten', 'dairy', 'egg', 'soy']],
  ['dun-munchkins-5', 'dunkin', 'Glazed Munchkins Donut Holes (5 pcs)', ['munchkins', 'donut holes'], 'dessert', '5 pieces', 4, 36, 16, 1, 260, ['gluten', 'dairy', 'egg', 'soy']],
  ['dun-egg-cheese-croissant', 'dunkin', 'Egg & Cheese on Croissant', ['egg croissant', 'breakfast sandwich'], 'main', '1 sandwich', 17, 38, 25, 2, 740, ['gluten', 'dairy', 'egg', 'soy']],
  ['dun-turkey-sausage-wake', 'dunkin', 'Turkey Sausage, Egg & Cheese English Muffin', ['turkey sausage', 'english muffin'], 'main', '1 sandwich', 22, 30, 16, 2, 890, ['gluten', 'dairy', 'egg']],
  ['dun-iced-coffee-black', 'dunkin', 'Iced Coffee (Medium, Black / Unsweetened)', ['iced coffee', 'black coffee'], 'drink', 'Medium (24 oz)', 0, 2, 0, 0, 10, []],
  ['dun-cold-brew', 'dunkin', 'Cold Brew (Medium, Black)', ['cold brew'], 'drink', 'Medium (24 oz)', 0, 1, 0, 0, 10, []],
  ['dun-caramel-swirl-latte', 'dunkin', 'Iced Caramel Swirl Latte (Medium, Whole Milk)', ['caramel latte', 'caramel swirl'], 'drink', 'Medium (24 oz)', 9, 44, 7, 0, 210, ['dairy']],

  // Tim Hortons (expanding to 10 official items)
  ['th-double-double', 'tim_hortons', 'Original Blend Double-Double Coffee (Medium)', ['double double', 'coffee'], 'drink', 'Medium (14 oz)', 2, 23, 10, 0, 30, ['dairy']],
  ['th-iced-coffee', 'tim_hortons', 'Classic Iced Coffee (Medium)', ['iced coffee'], 'drink', 'Medium', 2, 26, 8, 0, 35, ['dairy']],
  ['th-latte-medium', 'tim_hortons', 'Caffè Latte (Medium, 2% Milk)', ['latte'], 'drink', 'Medium', 9, 13, 4, 0, 120, ['dairy']],
  ['th-timbits-4', 'tim_hortons', 'Assorted Timbits (4 pcs)', ['timbits', '4 timbits'], 'dessert', '4 pieces', 4, 40, 13, 1, 240, ['gluten', 'dairy', 'egg', 'soy']],
  ['th-boston-cream', 'tim_hortons', 'Boston Cream Donut', ['boston cream'], 'dessert', '1 donut', 5, 42, 8, 1, 310, ['gluten', 'dairy', 'egg', 'soy']],
  ['th-farmers-wrap', 'tim_hortons', "Farmer's Breakfast Wrap (Egg, Hash Brown, Cheese)", ['farmers wrap', 'breakfast wrap'], 'main', '1 wrap', 21, 56, 28, 3, 1140, ['gluten', 'dairy', 'egg']],
  ['th-grilled-chicken-wrap', 'tim_hortons', 'Grilled Chicken Classic Wrap', ['chicken wrap'], 'main', '1 wrap', 28, 42, 14, 3, 980, ['gluten', 'dairy', 'egg']],
  ['th-turkey-club', 'tim_hortons', 'Turkey Bacon Club Sandwich', ['turkey club'], 'main', '1 sandwich', 30, 52, 18, 4, 1280, ['gluten', 'dairy', 'egg']],

  // Costa Coffee (expanding to 10 official items)
  ['costa-americano', 'costa_coffee', 'Costa Americano (Medium, Black)', ['americano', 'black coffee'], 'drink', 'Medium (12 oz)', 1, 1, 0, 0, 10, []],
  ['costa-latte-med', 'costa_coffee', 'Costa Caffè Latte (Medium, Semi-Skimmed)', ['latte', 'caffe latte'], 'drink', 'Medium (12 oz)', 10, 14, 5, 0, 130, ['dairy']],
  ['costa-cappuccino', 'costa_coffee', 'Costa Cappuccino (Medium, Semi-Skimmed)', ['cappuccino'], 'drink', 'Medium (12 oz)', 8, 11, 4, 0, 110, ['dairy']],
  ['costa-iced-spanish-latte', 'costa_coffee', 'Costa Iced Spanish Latte (Medium)', ['spanish latte'], 'drink', 'Medium (16 oz)', 9, 42, 9, 0, 140, ['dairy']],
  ['costa-cortado', 'costa_coffee', 'Costa Cortado (Semi-Skimmed)', ['cortado'], 'drink', 'Small (6 oz)', 4, 5, 2, 0, 55, ['dairy']],
  ['costa-chicken-avocado', 'costa_coffee', 'Roast Chicken & Avocado Sandwich', ['chicken avocado'], 'main', '1 sandwich', 27, 44, 14, 4, 860, ['gluten', 'egg']],
  ['costa-cheese-toastie', 'costa_coffee', 'Four Cheese Toastie', ['cheese toastie', 'toastie'], 'main', '1 toastie', 22, 46, 20, 3, 1120, ['gluten', 'dairy']],
  ['costa-turkey-emmental', 'costa_coffee', 'Smoked Turkey & Emmental Croissant', ['turkey croissant'], 'main', '1 croissant', 20, 36, 20, 2, 840, ['gluten', 'dairy', 'egg']],
  ['costa-blueberry-muffin', 'costa_coffee', 'Blueberry Muffin', ['blueberry muffin', 'muffin'], 'dessert', '1 muffin', 6, 56, 17, 2, 340, ['gluten', 'dairy', 'egg']],

  // Krispy Kreme (expanding to 10 official items)
  ['kk-choc-iced-glazed', 'krispy_kreme', 'Chocolate Iced Glazed Doughnut', ['chocolate glazed', 'chocolate iced'], 'dessert', '1 doughnut', 3, 33, 11, 1, 90, ['gluten', 'dairy', 'egg', 'soy']],
  ['kk-choc-sprinkles', 'krispy_kreme', 'Chocolate Iced with Sprinkles', ['sprinkles', 'chocolate sprinkles'], 'dessert', '1 doughnut', 3, 35, 11, 1, 95, ['gluten', 'dairy', 'egg', 'soy']],
  ['kk-glazed-kreme', 'krispy_kreme', 'Glazed Kreme Filled Doughnut', ['kreme filled', 'cream filled'], 'dessert', '1 doughnut', 4, 41, 18, 1, 160, ['gluten', 'dairy', 'egg', 'soy']],
  ['kk-choc-custard', 'krispy_kreme', 'Chocolate Iced Custard Filled', ['custard filled', 'boston cream'], 'dessert', '1 doughnut', 4, 39, 15, 1, 170, ['gluten', 'dairy', 'egg', 'soy']],
  ['kk-strawberry-iced', 'krispy_kreme', 'Strawberry Iced with Sprinkles', ['strawberry iced'], 'dessert', '1 doughnut', 3, 34, 11, 1, 95, ['gluten', 'dairy', 'egg', 'soy']],
  ['kk-lotus-biscoff', 'krispy_kreme', 'Lotus Biscoff Doughnut', ['lotus', 'biscoff'], 'dessert', '1 doughnut', 5, 48, 22, 1, 220, ['gluten', 'dairy', 'egg', 'soy']],
  ['kk-glazed-raspberry', 'krispy_kreme', 'Glazed Raspberry Filled Doughnut', ['raspberry filled'], 'dessert', '1 doughnut', 4, 41, 14, 1, 150, ['gluten', 'dairy', 'egg', 'soy']],
  ['kk-iced-latte', 'krispy_kreme', 'Krispy Kreme Iced Latte (Medium)', ['iced latte', 'latte'], 'drink', 'Medium (16 oz)', 7, 16, 5, 0, 105, ['dairy']],
  ['kk-black-coffee', 'krispy_kreme', 'Classic Brewed Coffee (Black)', ['black coffee', 'coffee'], 'drink', 'Medium (16 oz)', 0, 1, 0, 0, 10, []],

  // Cinnabon (expanding to 10 official items)
  ['cin-minibon', 'cinnabon', 'MiniBon Cinnamon Roll', ['minibon', 'mini roll'], 'dessert', '1 mini roll', 5, 51, 14, 1, 350, ['gluten', 'dairy', 'egg', 'soy']],
  ['cin-caramel-pecanbon', 'cinnabon', 'Caramel PecanBon (Classic)', ['pecanbon', 'caramel pecan'], 'dessert', '1 full roll', 14, 146, 51, 4, 920, ['gluten', 'dairy', 'egg', 'soy', 'tree_nuts'], 'Over 1,080 kcal per full roll'],
  ['cin-mini-pecanbon', 'cinnabon', 'Mini Caramel PecanBon', ['mini pecanbon'], 'dessert', '1 mini roll', 6, 61, 21, 2, 390, ['gluten', 'dairy', 'egg', 'soy', 'tree_nuts']],
  ['cin-chocobon', 'cinnabon', 'Chocobon Classic Roll', ['chocobon', 'chocolate roll'], 'dessert', '1 full roll', 14, 134, 38, 4, 840, ['gluten', 'dairy', 'egg', 'soy']],
  ['cin-bonbites-4', 'cinnabon', 'BonBites (4 pcs)', ['bonbites', '4 bonbites'], 'dessert', '4 pieces', 6, 68, 20, 2, 440, ['gluten', 'dairy', 'egg', 'soy']],
  ['cin-center-roll', 'cinnabon', 'Center of the Roll (Classic)', ['center of the roll'], 'dessert', '1 cup', 12, 128, 36, 3, 810, ['gluten', 'dairy', 'egg', 'soy']],
  ['cin-extra-frosting', 'cinnabon', 'Extra Signature Cream Cheese Frosting Cup', ['frosting', 'extra frosting'], 'sauce', '1 cup (56g)', 1, 34, 12, 0, 140, ['dairy']],
  ['cin-mochalatta', 'cinnabon', 'Mochalatta Chill (Regular)', ['mochalatta', 'iced mocha'], 'drink', 'Regular (16 oz)', 5, 62, 14, 1, 180, ['dairy']],
  ['cin-cold-brew', 'cinnabon', 'Cinnabon Cold Brew Iced Coffee (Regular)', ['cold brew', 'iced coffee'], 'drink', 'Regular (16 oz)', 2, 24, 5, 0, 65, ['dairy']],

  // Baskin-Robbins (expanding to 10 official items)
  ['br-vanilla-scoop', 'baskin_robbins', 'Vanilla Ice Cream (1 Regular Scoop)', ['vanilla', 'vanilla scoop'], 'dessert', '1 regular scoop (113g)', 5, 25, 14, 0, 75, ['dairy']],
  ['br-chocolate-scoop', 'baskin_robbins', 'Chocolate Ice Cream (1 Regular Scoop)', ['chocolate', 'chocolate scoop'], 'dessert', '1 regular scoop (113g)', 5, 30, 13, 2, 95, ['dairy']],
  ['br-cookies-cream', 'baskin_robbins', 'Cookies \'n Cream (1 Regular Scoop)', ['cookies and cream', 'oreo'], 'dessert', '1 regular scoop (113g)', 5, 32, 15, 1, 160, ['dairy', 'gluten', 'soy']],
  ['br-mint-choc-chip', 'baskin_robbins', 'Mint Chocolate Chip (1 Regular Scoop)', ['mint chocolate chip', 'mint'], 'dessert', '1 regular scoop (113g)', 5, 28, 16, 1, 80, ['dairy', 'soy']],
  ['br-jamoca-almond', 'baskin_robbins', 'Jamoca Almond Fudge (1 Regular Scoop)', ['jamoca', 'almond fudge'], 'dessert', '1 regular scoop (113g)', 6, 33, 15, 1, 95, ['dairy', 'tree_nuts', 'soy']],
  ['br-cotton-candy', 'baskin_robbins', 'Cotton Candy (1 Regular Scoop)', ['cotton candy'], 'dessert', '1 regular scoop (113g)', 4, 29, 13, 0, 75, ['dairy']],
  ['br-very-berry', 'baskin_robbins', 'Very Berry Strawberry (1 Regular Scoop)', ['strawberry', 'very berry'], 'dessert', '1 regular scoop (113g)', 4, 27, 11, 1, 65, ['dairy']],
  ['br-waffle-cone', 'baskin_robbins', 'Fresh-Baked Waffle Cone (Empty Cone)', ['waffle cone'], 'side', '1 cone', 2, 26, 2, 1, 80, ['gluten', 'egg', 'soy']],
  ['br-cappuccino-blast', 'baskin_robbins', 'Original Cappuccino Blast (Small)', ['cappuccino blast'], 'drink', 'Small (16 oz)', 7, 54, 15, 0, 120, ['dairy']],

  // Caribou Coffee (expanding to 10 official items)
  ['car-iced-americano', 'caribou_coffee', 'Iced / Hot Americano (Medium, Black)', ['americano', 'black coffee'], 'drink', 'Medium (16 oz)', 1, 2, 0, 0, 15, []],
  ['car-iced-latte', 'caribou_coffee', 'Iced Caffè Latte (Medium, 2% Milk)', ['iced latte', 'latte'], 'drink', 'Medium (16 oz)', 8, 12, 5, 0, 115, ['dairy']],
  ['car-turtle-mocha', 'caribou_coffee', 'Iced Turtle Mocha (Medium, 2% Milk)', ['turtle mocha', 'mocha'], 'drink', 'Medium (16 oz)', 11, 58, 18, 2, 240, ['dairy', 'tree_nuts']],
  ['car-campfire-mocha', 'caribou_coffee', 'Campfire Mocha (Medium)', ['campfire mocha'], 'drink', 'Medium (16 oz)', 11, 62, 17, 2, 220, ['dairy']],
  ['car-cold-press', 'caribou_coffee', 'Cold Press Coffee (Medium, Black)', ['cold press', 'cold brew'], 'drink', 'Medium (16 oz)', 0, 0, 0, 0, 15, []],
  ['car-iced-matcha', 'caribou_coffee', 'Iced Matcha Tea Latte (Medium, 2% Milk)', ['matcha', 'matcha latte'], 'drink', 'Medium (16 oz)', 8, 30, 5, 1, 120, ['dairy']],
  ['car-turkey-swiss', 'caribou_coffee', 'Turkey & Swiss Sandwich', ['turkey swiss', 'turkey sandwich'], 'main', '1 sandwich', 26, 42, 16, 3, 980, ['gluten', 'dairy']],
  ['car-egg-cheddar-bagel', 'caribou_coffee', 'Egg & Cheddar Bagel Sandwich', ['egg bagel', 'breakfast bagel'], 'main', '1 sandwich', 20, 54, 15, 2, 860, ['gluten', 'dairy', 'egg']],
  ['car-blueberry-muffin', 'caribou_coffee', 'Blueberry Muffin', ['blueberry muffin', 'muffin'], 'dessert', '1 muffin', 6, 60, 18, 2, 380, ['gluten', 'dairy', 'egg']],

  // P.F. Chang's (expanding to 10 official items)
  ['pfc-orange-chicken', 'pf_changs', 'Crispy Orange Chicken (Entrée)', ['orange chicken'], 'main', '1 entrée (excl. rice)', 42, 92, 34, 3, 1980, ['gluten', 'soy', 'egg']],
  ['pfc-kung-pao-chicken', 'pf_changs', 'Kung Pao Chicken (Entrée)', ['kung pao', 'kung pao chicken'], 'main', '1 entrée (excl. rice)', 54, 42, 36, 6, 2120, ['peanuts', 'soy', 'gluten']],
  ['pfc-beef-broccoli', 'pf_changs', 'Beef with Broccoli (Entrée)', ['beef broccoli', 'beef and broccoli'], 'main', '1 entrée (excl. rice)', 46, 34, 26, 5, 1960, ['soy', 'gluten']],
  ['pfc-chicken-fried-rice', 'pf_changs', 'Chicken Fried Rice (Regular)', ['chicken fried rice', 'fried rice'], 'main', '1 sharing bowl', 44, 118, 26, 4, 2180, ['soy', 'egg', 'gluten']],
  ['pfc-chicken-lo-mein', 'pf_changs', 'Chicken Lo Mein', ['lo mein', 'chicken lo mein'], 'main', '1 entrée', 46, 108, 24, 6, 2240, ['gluten', 'soy', 'egg']],
  ['pfc-steamed-white-rice', 'pf_changs', 'Steamed White Rice (1 Side Bowl)', ['white rice', 'steamed rice'], 'side', '1 bowl (200g)', 5, 56, 0, 1, 10, []],
  ['pfc-edamame', 'pf_changs', 'Steamed Edamame', ['edamame'], 'side', '1 appetizer bowl', 18, 16, 8, 8, 620, ['soy']],

  // Wagamama (expanding to 10 official items)
  ['wag-chilli-chicken-ramen', 'wagamama', 'Chilli Chicken Ramen', ['chilli ramen', 'spicy ramen'], 'main', '1 full bowl', 48, 80, 18, 5, 2240, ['gluten', 'soy', 'egg', 'sesame']],
  ['wag-firecracker-chicken', 'wagamama', 'Firecracker Chicken with Rice', ['firecracker chicken', 'firecracker'], 'main', '1 full plate', 44, 96, 22, 6, 1780, ['soy', 'sesame']],
  ['wag-yaki-soba', 'wagamama', 'Chicken & Prawn Yaki Soba', ['yaki soba', 'yakisoba'], 'main', '1 full plate', 38, 88, 18, 6, 1920, ['gluten', 'shellfish', 'egg', 'soy', 'sesame']],
  ['wag-teriyaki-donburi', 'wagamama', 'Teriyaki Chicken Donburi', ['teriyaki donburi', 'donburi'], 'main', '1 full bowl', 46, 104, 14, 5, 1640, ['soy', 'gluten', 'sesame']],
  ['wag-pad-thai', 'wagamama', 'Chicken & Prawn Pad Thai', ['pad thai'], 'main', '1 full plate', 42, 92, 24, 5, 1880, ['shellfish', 'peanuts', 'egg', 'soy']],
  ['wag-chicken-gyoza', 'wagamama', 'Steamed Chicken Gyoza (5 pcs)', ['gyoza', 'chicken gyoza'], 'side', '5 dumplings', 16, 32, 8, 2, 740, ['gluten', 'soy', 'sesame']],
  ['wag-edamame', 'wagamama', 'Steamed Edamame with Chili Garlic Salt', ['edamame'], 'side', '1 bowl', 16, 14, 7, 7, 540, ['soy']],
  ['wag-bang-bang-cauli', 'wagamama', 'Bang Bang Cauliflower', ['bang bang cauliflower'], 'side', '1 side dish', 7, 46, 14, 5, 780, ['gluten', 'soy', 'sesame']],

  // Panda Express (expanding to 11 official items)
  ['pe-chow-mein', 'panda_express', 'Chow Mein (1 Side)', ['chow mein', 'noodles'], 'side', '1 full side (266g)', 13, 80, 20, 5, 860, ['gluten', 'soy', 'sesame']],
  ['pe-kung-pao', 'panda_express', 'Kung Pao Chicken (Entrée)', ['kung pao'], 'main', '1 entrée', 16, 14, 19, 2, 970, ['peanuts', 'soy', 'gluten']],
  ['pe-broccoli-beef', 'panda_express', 'Broccoli Beef (Entrée)', ['broccoli beef'], 'main', '1 entrée (lean)', 9, 13, 7, 2, 520, ['soy', 'gluten']],
  ['pe-honey-walnut-shrimp', 'panda_express', 'Honey Walnut Shrimp (Entrée)', ['walnut shrimp', 'honey walnut shrimp'], 'main', '1 entrée', 13, 35, 23, 2, 440, ['shellfish', 'tree_nuts', 'egg', 'gluten', 'soy']],
  ['pe-string-bean-chicken', 'panda_express', 'String Bean Chicken Breast (Entrée)', ['string bean chicken'], 'main', '1 entrée (lean)', 14, 13, 9, 3, 590, ['soy', 'gluten']],
  ['pe-super-greens', 'panda_express', 'Super Greens (Broccoli, Kale, Cabbage Side)', ['super greens', 'greens'], 'side', '1 full side', 6, 10, 3, 5, 260, ['soy']],
  ['pe-steamed-rice', 'panda_express', 'Steamed White Rice (1 Side)', ['white rice', 'steamed rice'], 'side', '1 full side', 7, 87, 0, 1, 0, []],
  ['pe-egg-roll', 'panda_express', 'Chicken Egg Roll (1 pc)', ['egg roll'], 'side', '1 roll', 6, 20, 10, 2, 390, ['gluten', 'egg', 'soy']],

  // Chili's (expanding to 10 official items)
  ['chi-oldtimer-cheese', 'chilis', 'Oldtimer Burger with Cheese (Burger Only)', ['oldtimer', 'cheeseburger'], 'main', '1 burger (excl. fries)', 46, 48, 48, 3, 1890, ['gluten', 'dairy', 'egg', 'soy']],
  ['chi-beef-fajitas', 'chilis', 'Sizzling Beef Fajitas (Steak & Veggies + 3 Tortillas)', ['beef fajitas', 'steak fajitas'], 'main', '1 sizzling platter', 58, 68, 28, 7, 2180, ['gluten']],
  ['chi-grilled-salmon', 'chilis', 'Ancho Salmon with Steamed Broccoli & Rice', ['ancho salmon', 'salmon'], 'main', '1 entrée', 45, 36, 28, 5, 1380, ['fish', 'dairy']],
  ['chi-sirloin-6oz', 'chilis', 'Classic 6 oz Sirloin Steak (Steak Only)', ['sirloin', 'steak'], 'main', '6 oz steak', 44, 2, 16, 0, 860, ['dairy']],
  ['chi-cajun-chicken-pasta', 'chilis', 'Cajun Chicken Pasta (Regular)', ['cajun pasta', 'chicken pasta'], 'main', '1 full plate', 56, 108, 54, 6, 2480, ['gluten', 'dairy']],
  ['chi-santa-fe-salad', 'chilis', 'Santa Fe Chicken Salad', ['santa fe salad', 'chicken salad'], 'main', '1 full salad', 40, 32, 34, 7, 1340, ['dairy', 'egg']],
  ['chi-fries', 'chilis', "Chili's French Fries (Side)", ['fries'], 'side', '1 side portion', 5, 56, 18, 5, 720, []],
  ['chi-molten-cake', 'chilis', 'Molten Chocolate Cake (Full Dessert)', ['molten cake', 'chocolate cake'], 'dessert', '1 full dessert', 13, 138, 54, 5, 680, ['gluten', 'dairy', 'egg', 'soy'], 'Over 1,090 kcal — best shared'],

  // TGI Fridays (expanding to 10 official items)
  ['tgif-sesame-chicken', 'tgi_fridays', 'Fridays Signature Whiskey-Glazed Chicken Strips', ['whiskey chicken', 'chicken strips', 'sesame chicken'], 'main', '1 entrée', 42, 78, 28, 3, 1890, ['gluten', 'soy', 'sesame']],
  ['tgif-signature-burger', 'tgi_fridays', 'Fridays Signature Glazed Burger (Burger Only)', ['signature burger', 'burger'], 'main', '1 burger', 48, 62, 46, 3, 1780, ['gluten', 'dairy', 'egg', 'soy']],
  ['tgif-grilled-salmon', 'tgi_fridays', 'Simply Grilled Salmon with Veggies & Rice', ['grilled salmon', 'salmon'], 'main', '1 entrée', 48, 38, 22, 4, 1140, ['fish', 'dairy']],
  ['tgif-sirloin-6oz', 'tgi_fridays', '6 oz Center-Cut Sirloin Steak', ['sirloin', 'steak'], 'main', '6 oz steak', 43, 2, 15, 0, 780, ['dairy']],
  ['tgif-cajun-pasta', 'tgi_fridays', 'Cajun Shrimp & Chicken Pasta', ['cajun pasta', 'chicken pasta'], 'main', '1 full plate', 56, 112, 58, 6, 2340, ['gluten', 'dairy', 'shellfish']],
  ['tgif-wings-8', 'tgi_fridays', 'Traditional Bone-In Wings (8 pcs, Buffalo)', ['wings', '8 wings'], 'main', '8 wings', 54, 6, 40, 0, 2120, ['dairy']],
  ['tgif-loaded-potato-skins', 'tgi_fridays', 'Loaded Potato Skins (Half Order, 4 pcs)', ['potato skins'], 'side', '4 skins', 22, 42, 34, 4, 1080, ['dairy']],
  ['tgif-seasoned-fries', 'tgi_fridays', 'Seasoned Fries (Side)', ['fries', 'seasoned fries'], 'side', '1 side portion', 5, 54, 18, 4, 840, ['gluten']],
  ['tgif-caesar-salad', 'tgi_fridays', 'Grilled Chicken Caesar Salad', ['caesar salad'], 'main', '1 full salad', 46, 18, 32, 4, 1380, ['dairy', 'egg', 'gluten', 'fish']],

  // The Cheesecake Factory (expanding to 10 official items)
  ['cf-skinnylicious-chicken', 'cheesecake_factory', 'SkinnyLicious Grilled Chicken Medallions', ['skinnylicious chicken', 'grilled chicken'], 'main', '1 entrée', 48, 34, 16, 5, 1180, ['dairy']],
  ['cf-skinnylicious-salmon', 'cheesecake_factory', 'SkinnyLicious Tuscan Grilled Salmon', ['skinnylicious salmon', 'grilled salmon'], 'main', '1 entrée', 46, 22, 24, 5, 960, ['fish', 'dairy']],
  ['cf-pasta-da-vinci', 'cheesecake_factory', 'Pasta Da Vinci (Sautéed Chicken & Mushrooms)', ['pasta da vinci'], 'main', '1 full plate', 58, 124, 48, 6, 2180, ['gluten', 'dairy']],
  ['cf-glamburger', 'cheesecake_factory', 'Old Fashioned Burger (Burger Only)', ['burger', 'cheeseburger'], 'main', '1 burger', 52, 48, 58, 3, 1680, ['gluten', 'dairy', 'egg', 'soy']],
  ['cf-cajun-jambalaya', 'cheesecake_factory', 'Cajun Jambalaya Pasta', ['jambalaya pasta', 'cajun pasta'], 'main', '1 full plate', 62, 128, 56, 7, 2580, ['gluten', 'shellfish', 'dairy']],
  ['cf-avocado-eggrolls', 'cheesecake_factory', 'Avocado Eggrolls (Half Order, 2 Halves)', ['avocado eggrolls', 'eggrolls'], 'side', 'Half order', 8, 44, 28, 6, 620, ['gluten', 'tree_nuts']],
  ['cf-oreo-cheesecake', 'cheesecake_factory', 'Oreo Dream Extreme Cheesecake (1 Slice)', ['oreo cheesecake'], 'dessert', '1 full slice', 16, 118, 72, 3, 740, ['dairy', 'gluten', 'egg', 'soy'], 'Over 1,180 kcal per slice'],
  ['cf-red-velvet', 'cheesecake_factory', 'Ultimate Red Velvet Cake Cheesecake (1 Slice)', ['red velvet cheesecake'], 'dessert', '1 full slice', 15, 124, 68, 3, 780, ['dairy', 'gluten', 'egg', 'soy']],

  // Yo! Sushi (expanding to 10 official items)
  ['yo-salmon-avocado-roll', 'yo_sushi', 'Salmon & Avocado Roll (6 pcs)', ['salmon avocado roll', 'salmon roll'], 'main', '6 pieces', 14, 34, 10, 3, 460, ['fish', 'sesame']],
  ['yo-tuna-nigiri', 'yo_sushi', 'Tuna Nigiri (2 pcs)', ['tuna nigiri'], 'main', '2 pieces', 12, 24, 1, 1, 320, ['fish']],
  ['yo-california-roll', 'yo_sushi', 'California Roll (4 pcs)', ['california roll'], 'main', '4 pieces', 8, 32, 8, 2, 540, ['shellfish', 'egg', 'sesame']],
  ['yo-spicy-tuna-roll', 'yo_sushi', 'Spicy Tuna Roll (6 pcs)', ['spicy tuna roll'], 'main', '6 pieces', 16, 36, 9, 2, 620, ['fish', 'egg', 'sesame']],
  ['yo-salmon-sashimi', 'yo_sushi', 'Fresh Salmon Sashimi (5 Slices)', ['salmon sashimi', 'sashimi'], 'main', '5 slices (pure protein)', 22, 0, 12, 0, 65, ['fish']],
  ['yo-chicken-katsu', 'yo_sushi', 'Chicken Katsu Curry (Regular)', ['chicken katsu', 'katsu curry'], 'main', '1 bowl', 32, 82, 22, 4, 1420, ['gluten', 'soy', 'egg']],
  ['yo-chicken-gyoza', 'yo_sushi', 'Steamed Chicken Gyoza (5 pcs)', ['gyoza', 'chicken gyoza'], 'side', '5 pieces', 14, 28, 7, 2, 680, ['gluten', 'soy', 'sesame']],
  ['yo-edamame', 'yo_sushi', 'Sea Salt Edamame', ['edamame'], 'side', '1 bowl', 13, 11, 5, 5, 420, ['soy']],
];
