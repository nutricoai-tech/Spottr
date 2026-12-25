import type { RawMenuTuple } from './restaurantNutritionDb.js';

/**
 * Official published menu expansions — Part 2: Healthy & Bowls + Arabic/GCC & Grills
 * Source: Official published chain nutrition sheets & verified GCC restaurant standards.
 */
export const EXTRA_MENU_ITEMS_PART2: RawMenuTuple[] = [
  // Chipotle (expanding to 13 official items)
  ['chip-chicken-burrito', 'chipotle', 'Chicken Burrito (Flour Tortilla, Rice, Beans, Salsa, Cheese)', ['chicken burrito', 'burrito'], 'main', '1 full burrito', 62, 118, 32, 15, 2280, ['gluten', 'dairy']],
  ['chip-barbacoa-bowl', 'chipotle', 'Barbacoa Beef Burrito Bowl (Rice, Black Beans, Salsa)', ['barbacoa bowl', 'barbacoa'], 'main', '1 bowl (no cheese/sour cream)', 45, 70, 14, 12, 1620, []],
  ['chip-chicken-salad', 'chipotle', 'Supergreens Chicken Salad Bowl (No Rice, Fajita, Salsa)', ['chicken salad', 'salad bowl'], 'main', '1 low-carb bowl', 46, 22, 14, 8, 1180, []],
  ['chip-chicken-quesadilla', 'chipotle', 'Chicken Quesadilla (with Cheese)', ['quesadilla', 'chicken quesadilla'], 'main', '1 quesadilla', 58, 56, 38, 4, 1520, ['gluten', 'dairy']],
  ['chip-steak-tacos', 'chipotle', 'Soft Flour Steak Tacos (3 pcs)', ['steak tacos', 'tacos'], 'main', '3 tacos', 44, 62, 22, 6, 1380, ['gluten', 'dairy']],
  ['chip-chips-regular', 'chipotle', 'Tortilla Chips (Regular Bag)', ['chips', 'tortilla chips'], 'side', 'Regular bag (113g)', 8, 73, 25, 7, 390, []],
  ['chip-chips-guac', 'chipotle', 'Chips & Guacamole', ['chips and guac', 'chips and guacamole'], 'side', 'Regular bag + guac', 11, 81, 47, 13, 760, [], 'High calorie side (~791 kcal)'],
  ['chip-queso-blanco', 'chipotle', 'Queso Blanco (Side Cup)', ['queso', 'queso blanco'], 'sauce', '1 side cup (113g)', 10, 6, 18, 0, 560, ['dairy']],
  ['chip-sour-cream', 'chipotle', 'Sour Cream (Topping)', ['sour cream'], 'sauce', '1 scoop (57g)', 2, 2, 10, 0, 30, ['dairy']],

  // Kcal (UAE) (expanding to 11 official items)
  ['kcal-grilled-chicken-mash', 'kcal', 'Kcal Grilled Chicken & Sweet Potato Mash', ['chicken sweet potato', 'sweet potato mash'], 'main', '1 meal', 46, 44, 8, 6, 560, []],
  ['kcal-peri-chicken-wrap', 'kcal', 'Kcal Peri-Peri Grilled Chicken Wrap', ['peri chicken wrap', 'chicken wrap'], 'main', '1 wholewheat wrap', 36, 42, 10, 5, 680, ['gluten']],
  ['kcal-beef-burger', 'kcal', 'Kcal Lean Beef Burger (Wholewheat Bun)', ['kcal burger', 'lean beef burger'], 'main', '1 burger', 38, 36, 14, 5, 640, ['gluten', 'dairy']],
  ['kcal-butter-chicken', 'kcal', 'Kcal Light Butter Chicken & Basmati Rice', ['butter chicken'], 'main', '1 meal', 42, 52, 12, 4, 720, ['dairy']],
  ['kcal-shrimp-pad-thai', 'kcal', 'Kcal Prawn Pad Thai', ['pad thai', 'prawn pad thai'], 'main', '1 bowl', 32, 58, 10, 4, 890, ['shellfish', 'peanuts', 'soy']],
  ['kcal-chicken-caesar', 'kcal', 'Kcal Grilled Chicken Caesar Salad (Light Dressing)', ['caesar salad', 'chicken caesar'], 'main', '1 salad', 38, 16, 12, 4, 620, ['dairy', 'egg', 'gluten']],
  ['kcal-protein-pancakes', 'kcal', 'Kcal Protein Pancakes with Berries', ['protein pancakes', 'pancakes'], 'main', '1 stack', 30, 44, 8, 6, 390, ['gluten', 'egg', 'dairy']],
  ['kcal-baked-sweet-fries', 'kcal', 'Kcal Baked Sweet Potato Wedges', ['sweet potato wedges', 'wedges'], 'side', '1 portion', 3, 34, 4, 5, 220, []],

  // Right Bite (UAE) (expanding to 10 official items)
  ['rb-chicken-biryani', 'right_bite', 'Right Bite Light Chicken Biryani', ['chicken biryani', 'biryani'], 'main', '1 meal box', 40, 54, 11, 4, 680, ['dairy']],
  ['rb-grilled-salmon', 'right_bite', 'Right Bite Herb-Crusted Salmon & Quinoa', ['salmon', 'salmon quinoa'], 'main', '1 meal box', 38, 40, 16, 5, 520, ['fish']],
  ['rb-chicken-shawarma-bowl', 'right_bite', 'Right Bite Lean Chicken Shawarma Bowl', ['shawarma bowl'], 'main', '1 meal box', 44, 42, 10, 5, 640, ['dairy']],
  ['rb-turkey-meatballs', 'right_bite', 'Right Bite Turkey Meatballs & Wholewheat Pasta', ['turkey meatballs', 'pasta'], 'main', '1 meal box', 39, 50, 10, 6, 590, ['gluten']],
  ['rb-shish-tawook', 'right_bite', 'Right Bite Shish Tawook & Saffron Rice', ['shish tawook', 'tawook'], 'main', '1 meal box', 45, 48, 9, 3, 610, ['dairy']],
  ['rb-egg-white-omelette', 'right_bite', 'Right Bite Spinach & Egg White Frittata', ['egg white', 'omelette', 'frittata'], 'main', '1 breakfast box', 28, 18, 8, 4, 440, ['egg', 'dairy']],
  ['rb-greek-yogurt-granola', 'right_bite', 'Right Bite Greek Yogurt & Berry Parfait', ['yogurt parfait', 'greek yogurt'], 'side', '1 cup', 18, 32, 5, 4, 95, ['dairy']],
  ['rb-protein-brownie', 'right_bite', 'Right Bite Dark Chocolate Protein Brownie', ['protein brownie', 'brownie'], 'dessert', '1 square', 12, 22, 8, 4, 140, ['egg', 'dairy', 'gluten']],

  // Pret A Manger (expanding to 10 official items)
  ['pret-italian-prosciutto', 'pret', 'Roast Chicken Salad Sandwich (Granary)', ['chicken salad sandwich', 'roast chicken'], 'main', '1 sandwich', 28, 44, 12, 5, 840, ['gluten', 'egg']],
  ['pret-tuna-cucumber', 'pret', 'Pole & Line Tuna & Cucumber Baguette', ['tuna baguette', 'tuna'], 'main', '1 baguette', 27, 56, 14, 5, 920, ['fish', 'gluten', 'egg']],
  ['pret-egg-mayo', 'pret', 'Free-Range Egg Mayo Sandwich', ['egg mayo', 'egg sandwich'], 'main', '1 sandwich', 18, 38, 17, 4, 680, ['egg', 'gluten']],
  ['pret-salmon-avocado', 'pret', 'Smoked Salmon & Soft Cheese Baguette', ['smoked salmon', 'salmon baguette'], 'main', '1 baguette', 26, 54, 16, 4, 1140, ['fish', 'gluten', 'dairy']],
  ['pret-chicken-caesar-wrap', 'pret', 'Chicken Caesar & Bacon Wrap', ['caesar wrap', 'chicken wrap'], 'main', '1 wrap', 30, 44, 20, 4, 1120, ['gluten', 'dairy', 'egg']],
  ['pret-oat-porridge', 'pret', 'Organic Proper Porridge (Plain)', ['porridge', 'oats'], 'main', '1 pot', 8, 36, 4, 5, 160, ['gluten', 'dairy']],
  ['pret-almond-croissant', 'pret', 'Almond Croissant', ['almond croissant', 'croissant'], 'dessert', '1 pastry', 10, 48, 28, 3, 320, ['gluten', 'dairy', 'egg', 'tree_nuts']],
  ['pret-flat-white', 'pret', 'Organic Flat White (Semi-Skimmed)', ['flat white', 'coffee'], 'drink', '1 regular cup', 6, 8, 3, 0, 80, ['dairy']],

  // Joe & The Juice (expanding to 10 official items)
  ['jj-joe-club', 'joe_and_the_juice', "Joe's Club Sandwich (Chicken, Avocado, Tomato)", ['joes club', "joe's club", 'chicken club'], 'main', '1 sandwich', 31, 46, 22, 5, 920, ['gluten', 'egg', 'dairy']],
  ['jj-turkey', 'joe_and_the_juice', 'Turkey Sandwich (Turkey, Mozzarella, Pesto)', ['turkey sandwich', 'turkey'], 'main', '1 sandwich', 30, 45, 20, 4, 980, ['gluten', 'dairy', 'tree_nuts']],
  ['jj-avocado-sandwich', 'joe_and_the_juice', 'Avocado Sandwich (Vegan)', ['avocado sandwich'], 'main', '1 sandwich', 12, 48, 22, 8, 720, ['gluten']],
  ['jj-green-mile', 'joe_and_the_juice', 'Green Mile Juice (Broccoli, Spinach, Avocado, Apple)', ['green mile', 'green juice'], 'drink', '16 oz (475ml)', 4, 34, 8, 5, 45, []],
  ['jj-pick-me-up', 'joe_and_the_juice', 'Pick Me Up Juice (Raspberry, Banana, Apple)', ['pick me up'], 'drink', '16 oz (475ml)', 3, 56, 1, 5, 20, []],
  ['jj-iron-man', 'joe_and_the_juice', 'Iron Man Juice (Strawberry, Kiwi, Apple)', ['iron man'], 'drink', '16 oz (475ml)', 2, 48, 1, 4, 15, []],
  ['jj-iced-matcha', 'joe_and_the_juice', 'Iced Matcha Latte (Oat Milk)', ['iced matcha', 'matcha'], 'drink', '16 oz (475ml)', 4, 24, 5, 2, 110, ['gluten']],

  // Boost Juice (expanding to 10 official items)
  ['bj-mango-magic', 'boost_juice', 'Mango Magic Smoothie (Medium)', ['mango magic', 'mango smoothie'], 'drink', 'Medium (450ml)', 5, 62, 1, 3, 70, ['dairy']],
  ['bj-banana-buzz', 'boost_juice', 'Banana Buzz Smoothie (Medium)', ['banana buzz', 'banana smoothie'], 'drink', 'Medium (450ml)', 8, 66, 2, 4, 95, ['dairy']],
  ['bj-gym-junkie', 'boost_juice', 'Gym Junkie Protein Smoothie (Medium)', ['gym junkie', 'whey smoothie'], 'drink', 'Medium (450ml)', 28, 46, 3, 4, 180, ['dairy']],
  ['bj-king-william', 'boost_juice', 'King William Chocolate Smoothie (Medium)', ['king william', 'chocolate smoothie'], 'drink', 'Medium (450ml)', 10, 68, 5, 4, 160, ['dairy']],
  ['bj-green-tea-mango', 'boost_juice', 'Green Tea Mango Mantra (Medium)', ['green tea mango'], 'drink', 'Medium (450ml)', 4, 56, 1, 3, 60, ['dairy']],
  ['bj-immunity-juice', 'boost_juice', 'Immunity Juice (Watermelon, Berries, Orange)', ['immunity juice'], 'drink', 'Medium (450ml)', 3, 44, 0, 2, 20, []],
  ['bj-energiser-blend', 'boost_juice', 'Energiser Blend Juice (Orange, Banana, Strawberry)', ['energiser', 'energizer'], 'drink', 'Medium (450ml)', 3, 52, 1, 3, 25, []],
  ['bj-protein-ball', 'boost_juice', 'Boost Chocolate Protein Ball', ['protein ball'], 'dessert', '1 ball (45g)', 9, 18, 8, 3, 85, ['dairy', 'tree_nuts', 'soy']],

  // Poke & Co (expanding to 10 official items)
  ['poke-spicy-tuna', 'poke_and_co', 'Spicy Tuna Poke Bowl (Regular)', ['spicy tuna', 'tuna poke'], 'main', 'Regular bowl', 36, 62, 14, 6, 1140, ['fish', 'soy', 'sesame', 'egg']],
  ['poke-shrimp-crunch', 'poke_and_co', 'Crispy Shrimp Poke Bowl (Regular)', ['shrimp poke', 'crispy shrimp'], 'main', 'Regular bowl', 28, 68, 20, 5, 1180, ['shellfish', 'gluten', 'soy', 'egg']],
  ['poke-tofu-vegan', 'poke_and_co', 'Glazed Tofu Vegan Poke Bowl (Regular)', ['tofu poke', 'vegan poke'], 'main', 'Regular bowl', 22, 64, 14, 8, 980, ['soy', 'sesame']],
  ['poke-salmon-large', 'poke_and_co', 'Classic Salmon Poke Bowl (Large, Double Protein)', ['large salmon poke', 'double salmon'], 'main', 'Large bowl', 52, 76, 24, 7, 1360, ['fish', 'soy', 'sesame']],
  ['poke-chicken-lowcarb', 'poke_and_co', 'Grilled Chicken Poke Bowl (Cauliflower Rice / Greens)', ['low carb poke', 'greens poke'], 'main', 'Regular low-carb bowl', 42, 20, 12, 6, 890, ['soy', 'sesame']],
  ['poke-edamame', 'poke_and_co', 'Steamed Sea Salt Edamame', ['edamame'], 'side', '1 cup', 12, 10, 5, 5, 380, ['soy']],
  ['poke-miso-soup', 'poke_and_co', 'Traditional Miso Soup', ['miso soup'], 'side', '1 bowl', 4, 6, 2, 1, 780, ['soy']],
  ['poke-acai-bowl', 'poke_and_co', 'Organic Açaí Bowl with Granola & Banana', ['acai bowl', 'acai'], 'dessert', 'Regular bowl', 8, 68, 12, 9, 65, ['gluten', 'tree_nuts']],

  // Barbar (expanding to 10 official items)
  ['bar-shish-tawouk', 'barbar', 'Barbar Shish Tawook Sandwich', ['shish tawook', 'tawook'], 'main', '1 sandwich', 34, 44, 18, 3, 980, ['gluten', 'egg']],
  ['bar-francisco', 'barbar', 'Barbar Francisco Chicken Sub', ['francisco', 'chicken sub'], 'main', '1 sub', 36, 52, 24, 3, 1180, ['gluten', 'dairy', 'egg', 'soy']],
  ['bar-fajita', 'barbar', 'Barbar Chicken Fajita Sandwich', ['fajita', 'chicken fajita'], 'main', '1 sandwich', 34, 50, 22, 4, 1140, ['gluten', 'dairy', 'egg']],
  ['bar-falafel-sandwich', 'barbar', 'Barbar Falafel Sandwich', ['falafel', 'falafel sandwich'], 'main', '1 wrap', 15, 56, 20, 9, 920, ['gluten', 'sesame']],
  ['bar-cheese-manakish', 'barbar', 'Barbar Akkawi Cheese Manousheh', ['cheese manousheh', 'akkawi'], 'main', '1 flatbread', 22, 58, 22, 3, 1120, ['gluten', 'dairy']],
  ['bar-hummus-plate', 'barbar', 'Barbar Hummus Plate (with Olive Oil)', ['hummus'], 'side', '1 plate (180g)', 11, 28, 18, 8, 540, ['sesame']],
  ['bar-fattoush', 'barbar', 'Barbar Fattoush Salad', ['fattoush'], 'side', '1 bowl', 4, 24, 12, 5, 480, ['gluten']],
  ['bar-fries', 'barbar', 'Barbar French Fries', ['fries'], 'side', '1 regular box', 4, 44, 16, 4, 420, []],

  // Al Safadi (expanding to 10 official items)
  ['saf-grilled-kebab', 'al_safadi', 'Al Safadi Halabi / Lamb Kebab Platter', ['kebab', 'lamb kebab', 'halabi kebab'], 'main', '3 skewers + grilled veg', 56, 14, 32, 3, 1160, []],
  ['saf-lamb-tikka', 'al_safadi', 'Al Safadi Lamb Tikka (Shuqaf) Platter', ['lamb tikka', 'tikka', 'shuqaf'], 'main', '2 skewers', 54, 8, 24, 2, 980, []],
  ['saf-half-grilled-chicken', 'al_safadi', 'Al Safadi Half Charcoal Grilled Chicken', ['half chicken', 'grilled chicken', 'farrouj'], 'main', '1/2 chicken', 68, 4, 22, 0, 1080, []],
  ['saf-hummus-meat', 'al_safadi', 'Hummus with Sautéed Lamb & Pine Nuts', ['hummus meat', 'hummus with meat'], 'main', '1 sharing plate', 26, 26, 28, 7, 780, ['sesame', 'tree_nuts']],
  ['saf-hummus', 'al_safadi', 'Al Safadi Classic Hummus', ['hummus'], 'side', '1 plate', 10, 26, 16, 7, 520, ['sesame']],
  ['saf-tabbouleh', 'al_safadi', 'Al Safadi Tabbouleh Salad', ['tabbouleh'], 'side', '1 bowl', 3, 14, 10, 5, 340, ['gluten']],
  ['saf-fattoush', 'al_safadi', 'Al Safadi Fattoush Salad', ['fattoush'], 'side', '1 bowl', 4, 22, 12, 5, 490, ['gluten']],
  ['saf-batata-harra', 'al_safadi', 'Batata Harra (Spiced Sautéed Potatoes)', ['batata harra', 'spicy potatoes'], 'side', '1 plate', 5, 42, 18, 5, 640, []],

  // Operation: Falafel (expanding to 10 official items)
  ['opf-stuffed-falafel', 'operation_falafel', 'Stuffed Falafel Wrap (Sumac & Onions)', ['stuffed falafel'], 'main', '1 wrap', 16, 60, 24, 9, 1040, ['gluten', 'sesame']],
  ['opf-chicken-shawarma', 'operation_falafel', 'Operation: Falafel Chicken Shawarma', ['chicken shawarma', 'shawarma'], 'main', '1 wrap', 30, 42, 20, 3, 960, ['gluten', 'egg']],
  ['opf-beef-shawarma', 'operation_falafel', 'Operation: Falafel Beef Shawarma', ['beef shawarma'], 'main', '1 wrap', 28, 40, 24, 3, 990, ['gluten', 'sesame']],
  ['opf-foul-mudammas', 'operation_falafel', 'Foul Mudammas Bowl (with Olive Oil)', ['foul', 'foul mudammas'], 'main', '1 bowl', 16, 36, 14, 11, 680, []],
  ['opf-shakshuka', 'operation_falafel', 'Baked Shakshuka Pan (3 Eggs)', ['shakshuka'], 'main', '1 pan', 21, 18, 18, 4, 720, ['egg']],
  ['opf-halloumi-plate', 'operation_falafel', 'Grilled Halloumi & Tomato Plate', ['halloumi'], 'side', '1 plate', 22, 6, 22, 1, 1180, ['dairy']],
  ['opf-hummus', 'operation_falafel', 'Classic Hummus Bowl', ['hummus'], 'side', '1 bowl', 10, 26, 15, 7, 490, ['sesame']],
  ['opf-sweet-potato-fries', 'operation_falafel', 'Zaatar Spiced Fries', ['zaatar fries', 'fries'], 'side', '1 box', 4, 44, 15, 4, 520, ['sesame']],

  // Zaatar w Zeit (expanding to 11 official items)
  ['zwz-chicken-caesar-wrap', 'zaatar_w_zeit', 'Chicken Caesar Wrap', ['chicken caesar', 'caesar wrap'], 'main', '1 wrap', 32, 46, 20, 4, 1080, ['gluten', 'dairy', 'egg']],
  ['zwz-turkey-cheese', 'zaatar_w_zeit', 'Smoked Turkey & Cheese Wrap', ['turkey cheese', 'turkey wrap'], 'main', '1 wrap', 28, 46, 16, 4, 1180, ['gluten', 'dairy']],
  ['zwz-spiced-chicken', 'zaatar_w_zeit', 'Spiced Chicken Wrap', ['spiced chicken', 'chicken wrap'], 'main', '1 wrap', 34, 48, 18, 4, 1120, ['gluten', 'egg']],
  ['zwz-cheese-manousheh', 'zaatar_w_zeit', 'Three-Cheese Manousheh', ['cheese manousheh', 'cheese'], 'main', '1 flatbread', 26, 62, 24, 4, 1260, ['gluten', 'dairy']],
  ['zwz-labneh-wrap', 'zaatar_w_zeit', 'Labneh & Fresh Veggies Wrap', ['labneh', 'labneh wrap'], 'main', '1 wrap', 14, 46, 14, 4, 740, ['gluten', 'dairy']],
  ['zwz-quinoa-salad', 'zaatar_w_zeit', 'Grilled Chicken & Quinoa Salad', ['quinoa salad', 'chicken salad'], 'main', '1 bowl', 34, 34, 14, 7, 680, []],
  ['zwz-baked-fries', 'zaatar_w_zeit', 'Baked Potato Wedges', ['potato wedges', 'wedges'], 'side', '1 portion', 4, 38, 8, 4, 460, []],
  ['zwz-fresh-orange', 'zaatar_w_zeit', 'Freshly Squeezed Orange Juice', ['orange juice'], 'drink', '330ml', 2, 34, 0, 1, 10, []],

  // Malak Al Tawouk (expanding to 10 official items)
  ['mat-tawouk-platter', 'malak_al_tawouk', 'Malak Al Tawouk Platter (2 Skewers + Fries + Coleslaw)', ['tawouk platter', 'platter'], 'main', '1 full platter', 58, 54, 28, 5, 1420, ['egg']],
  ['mat-tawouk-diet', 'malak_al_tawouk', 'Light / Brown Bread Tawouk Sandwich (No Fries)', ['diet tawouk', 'light tawouk', 'brown bread tawouk'], 'main', '1 wrap', 38, 36, 11, 5, 860, ['gluten', 'egg']],
  ['mat-chicken-sub', 'malak_al_tawouk', 'Malak Chicken Sub Sandwich', ['chicken sub', 'sub'], 'main', '1 sandwich', 34, 50, 24, 3, 1140, ['gluten', 'dairy', 'egg']],
  ['mat-crispy-wrap', 'malak_al_tawouk', 'Malak Crispy Chicken Wrap', ['crispy wrap', 'crispy chicken'], 'main', '1 wrap', 30, 52, 26, 3, 1180, ['gluten', 'egg']],
  ['mat-fajita', 'malak_al_tawouk', 'Malak Chicken Fajita Sub', ['fajita'], 'main', '1 sandwich', 35, 50, 22, 4, 1160, ['gluten', 'dairy', 'egg']],
  ['mat-beef-burger', 'malak_al_tawouk', 'Malak Lebanese Beef Burger (with Coleslaw)', ['lebanese burger', 'beef burger'], 'main', '1 burger', 30, 46, 26, 3, 1080, ['gluten', 'egg']],
  ['mat-fries', 'malak_al_tawouk', 'Malak French Fries (Regular)', ['fries'], 'side', 'Regular box', 4, 44, 15, 4, 440, []],
  ['mat-coleslaw', 'malak_al_tawouk', 'Malak Coleslaw Cup', ['coleslaw'], 'side', '1 cup', 1, 14, 10, 2, 220, ['egg']],
  ['mat-garlic-cup', 'malak_al_tawouk', 'Malak Garlic Toum Cup', ['garlic', 'toum'], 'sauce', '1 cup (30g)', 0, 2, 18, 0, 220, ['egg']],

  // Al Mallah (expanding to 10 official items)
  ['mal-meat-shawarma', 'al_mallah', 'Al Mallah Beef Shawarma (Large)', ['beef shawarma', 'meat shawarma'], 'main', '1 large wrap', 34, 44, 28, 3, 1090, ['gluten', 'sesame']],
  ['mal-arabic-shawarma', 'al_mallah', 'Al Mallah Arabic Chicken Shawarma Plate', ['arabic shawarma', 'shawarma plate'], 'main', 'Cut wrap + fries + garlic', 46, 76, 36, 5, 1540, ['gluten', 'egg']],
  ['mal-shish-tawouk', 'al_mallah', 'Al Mallah Shish Tawook Sandwich', ['shish tawook', 'tawook'], 'main', '1 sandwich', 34, 44, 18, 3, 980, ['gluten', 'egg']],
  ['mal-falafel-sandwich', 'al_mallah', 'Al Mallah Falafel Sandwich', ['falafel'], 'main', '1 wrap', 15, 56, 20, 9, 920, ['gluten', 'sesame']],
  ['mal-zaatar-manakish', 'al_mallah', 'Al Mallah Zaatar Manakish', ['zaatar manakish', 'zaatar'], 'main', '1 flatbread', 11, 62, 18, 5, 840, ['gluten', 'sesame']],
  ['mal-mixed-grill', 'al_mallah', 'Al Mallah Mixed Grill Platter', ['mixed grill'], 'main', '3 skewers + bread', 62, 24, 28, 3, 1180, ['gluten']],
  ['mal-avocado-cocktail', 'al_mallah', 'Al Mallah Avocado Honey Cocktail Juice', ['avocado cocktail', 'cocktail juice', 'avocado juice'], 'drink', 'Large glass (400ml)', 6, 48, 18, 7, 65, ['dairy', 'tree_nuts']],
  ['mal-mango-juice', 'al_mallah', 'Al Mallah Fresh Mango Juice', ['mango juice'], 'drink', 'Regular (350ml)', 2, 46, 1, 3, 15, []],

  // GCC Restaurant Standards (expanding to 12 verified standards)
  ['gcc-chicken-madhbi', 'gcc_standards', 'Restaurant Chicken Madhbi (Half Charcoal Chicken + Rice)', ['madhbi', 'chicken madhbi'], 'main', '1 full plate', 64, 88, 22, 3, 1240, []],
  ['gcc-beef-shawarma', 'gcc_standards', 'GCC Beef / Meat Shawarma Wrap', ['beef shawarma', 'meat shawarma'], 'main', '1 standard wrap', 28, 38, 24, 3, 960, ['gluten', 'sesame']],
  ['gcc-mixed-grill', 'gcc_standards', 'GCC Mixed Grill Platter (Kebab, Tikka, Tawook)', ['mixed grill', 'mashawi'], 'main', '3 skewers + grilled veg', 64, 14, 26, 3, 1140, []],
  ['gcc-shish-tawook-plate', 'gcc_standards', 'GCC Shish Tawook Platter (2 Skewers, No Fries)', ['shish tawook', 'tawook platter'], 'main', '2 skewers (220g chicken)', 54, 6, 14, 1, 860, []],
  ['gcc-harees', 'gcc_standards', 'Emirati Chicken / Meat Harees (1 Bowl)', ['harees'], 'main', '1 bowl (300g)', 24, 42, 12, 6, 680, ['gluten', 'dairy']],
  ['gcc-karak-chai', 'gcc_standards', 'Karak Chai (Regular Cup, Sweetened)', ['karak', 'karak chai', 'karak tea'], 'drink', '1 cup (180ml)', 3, 18, 4, 0, 55, ['dairy']],
  ['gcc-garlic-toum', 'gcc_standards', 'Garlic Toum Sauce (1 Portion)', ['toum', 'garlic sauce'], 'sauce', '2 tbsp (30g)', 0, 2, 18, 0, 210, ['egg'], 'Pure oil-emulsion (~170 kcal)'],
];
