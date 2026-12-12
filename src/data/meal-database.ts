export type MealDietType = 'Vegetarian' | 'Non-Vegetarian' | 'Vegan' | 'Eggetarian';

export interface MealEntry {
  id: string;
  name: string;
  type: 'breakfast' | 'lunch' | 'dinner' | 'snack';
  calories: number;
  protein: number;
  carbs: number;
  fats: number;
  fiber: number;
  sodium: number;
  calcium: number;
  vitaminD: number;
  ingredients: string[];
  servingSize: string;
  dietType: MealDietType;
  allergens: string[];
  tags: string[];
}

export const mealDatabase: MealEntry[] = [
  {
    "id": "meal-b-1",
    "name": "Oats with Milk, Almonds & Banana",
    "type": "breakfast",
    "calories": 430,
    "protein": 16,
    "carbs": 64,
    "fats": 13,
    "fiber": 8,
    "sodium": 75,
    "calcium": 240,
    "vitaminD": 1.5,
    "ingredients": [
      "Oats",
      "Whole Milk",
      "Banana",
      "Almonds"
    ],
    "servingSize": "1 large bowl (320g)",
    "dietType": "Vegetarian",
    "allergens": [
      "dairy",
      "tree nuts",
      "almonds"
    ],
    "tags": [
      "calorie-dense",
      "high-fiber",
      "senior-friendly",
      "easy-digest",
      "bone-health",
      "heart-friendly"
    ]
  },
  {
    "id": "meal-b-2",
    "name": "High-Protein Peanut Butter Banana Oats",
    "type": "breakfast",
    "calories": 540,
    "protein": 24,
    "carbs": 66,
    "fats": 21,
    "fiber": 9,
    "sodium": 90,
    "calcium": 180,
    "vitaminD": 1.2,
    "ingredients": [
      "Oats",
      "Soy Milk",
      "Peanut Butter",
      "Banana",
      "Chia Seeds"
    ],
    "servingSize": "1 large bowl (350g)",
    "dietType": "Vegan",
    "allergens": [
      "peanuts",
      "soy"
    ],
    "tags": [
      "high-protein",
      "calorie-dense",
      "high-fiber",
      "bone-health"
    ]
  },
  {
    "id": "meal-b-3",
    "name": "Moong Dal Chilla with Mint Chutney",
    "type": "breakfast",
    "calories": 275,
    "protein": 16,
    "carbs": 38,
    "fats": 6,
    "fiber": 7,
    "sodium": 180,
    "calcium": 45,
    "vitaminD": 0,
    "ingredients": [
      "Moong Dal",
      "Spinach",
      "Onion",
      "Mint Chutney"
    ],
    "servingSize": "2 chillas (200g)",
    "dietType": "Vegan",
    "allergens": [],
    "tags": [
      "high-protein",
      "low-calorie",
      "high-fiber",
      "senior-friendly",
      "easy-digest",
      "blood-sugar-friendly",
      "heart-friendly"
    ]
  },
  {
    "id": "meal-b-4",
    "name": "Paneer Bhurji with Whole Wheat Roti",
    "type": "breakfast",
    "calories": 465,
    "protein": 25,
    "carbs": 42,
    "fats": 22,
    "fiber": 6,
    "sodium": 260,
    "calcium": 440,
    "vitaminD": 0.4,
    "ingredients": [
      "Paneer",
      "Tomato",
      "Onion",
      "Roti (Whole Wheat)"
    ],
    "servingSize": "150g bhurji + 2 rotis",
    "dietType": "Vegetarian",
    "allergens": [
      "dairy",
      "gluten",
      "wheat"
    ],
    "tags": [
      "high-protein",
      "calorie-dense",
      "bone-health"
    ]
  },
  {
    "id": "meal-b-5",
    "name": "3 Boiled Eggs with Whole Wheat Toast",
    "type": "breakfast",
    "calories": 375,
    "protein": 25,
    "carbs": 30,
    "fats": 17,
    "fiber": 4,
    "sodium": 390,
    "calcium": 115,
    "vitaminD": 3.3,
    "ingredients": [
      "Boiled Egg",
      "Whole Wheat Bread",
      "Tomato"
    ],
    "servingSize": "3 eggs + 2 slices",
    "dietType": "Eggetarian",
    "allergens": [
      "eggs",
      "gluten",
      "wheat"
    ],
    "tags": [
      "high-protein",
      "bone-health",
      "senior-friendly"
    ]
  },
  {
    "id": "meal-b-6",
    "name": "Egg White & Spinach Omelette with Toast",
    "type": "breakfast",
    "calories": 245,
    "protein": 24,
    "carbs": 24,
    "fats": 5,
    "fiber": 4,
    "sodium": 340,
    "calcium": 95,
    "vitaminD": 0.5,
    "ingredients": [
      "Egg Whites",
      "Spinach",
      "Mushrooms",
      "Whole Wheat Bread"
    ],
    "servingSize": "4 egg whites + 1 slice toast",
    "dietType": "Eggetarian",
    "allergens": [
      "eggs",
      "gluten",
      "wheat"
    ],
    "tags": [
      "high-protein",
      "low-calorie",
      "easy-digest",
      "senior-friendly",
      "blood-sugar-friendly"
    ]
  },
  {
    "id": "meal-b-7",
    "name": "Greek Yogurt Berry & Chia Bowl",
    "type": "breakfast",
    "calories": 280,
    "protein": 21,
    "carbs": 26,
    "fats": 9,
    "fiber": 8,
    "sodium": 75,
    "calcium": 290,
    "vitaminD": 0,
    "ingredients": [
      "Greek Yogurt",
      "Blueberries",
      "Chia Seeds",
      "Walnuts"
    ],
    "servingSize": "1 bowl (250g)",
    "dietType": "Vegetarian",
    "allergens": [
      "dairy",
      "tree nuts",
      "walnuts"
    ],
    "tags": [
      "high-protein",
      "low-calorie",
      "high-fiber",
      "senior-friendly",
      "easy-digest",
      "bone-health",
      "heart-friendly",
      "blood-sugar-friendly"
    ]
  },
  {
    "id": "meal-b-8",
    "name": "Tofu Scramble with Spinach & Toast",
    "type": "breakfast",
    "calories": 325,
    "protein": 23,
    "carbs": 28,
    "fats": 13,
    "fiber": 6,
    "sodium": 250,
    "calcium": 420,
    "vitaminD": 0,
    "ingredients": [
      "Tofu",
      "Spinach",
      "Bell Pepper",
      "Whole Wheat Bread"
    ],
    "servingSize": "1 plate (260g)",
    "dietType": "Vegan",
    "allergens": [
      "soy",
      "gluten",
      "wheat"
    ],
    "tags": [
      "high-protein",
      "low-calorie",
      "high-fiber",
      "bone-health",
      "heart-friendly",
      "blood-sugar-friendly"
    ]
  },
  {
    "id": "meal-b-9",
    "name": "Soft Vegetable Daliya with Curd",
    "type": "breakfast",
    "calories": 270,
    "protein": 11,
    "carbs": 43,
    "fats": 5,
    "fiber": 7,
    "sodium": 140,
    "calcium": 165,
    "vitaminD": 0.2,
    "ingredients": [
      "Daliya (Broken Wheat)",
      "Carrot",
      "Green Peas",
      "Curd (Dahi)"
    ],
    "servingSize": "1 bowl (280g)",
    "dietType": "Vegetarian",
    "allergens": [
      "dairy",
      "gluten",
      "wheat"
    ],
    "tags": [
      "low-calorie",
      "high-fiber",
      "senior-friendly",
      "easy-digest",
      "heart-friendly",
      "blood-sugar-friendly"
    ]
  },
  {
    "id": "meal-b-10",
    "name": "Idli with Sambar & Boiled Egg",
    "type": "breakfast",
    "calories": 360,
    "protein": 18,
    "carbs": 50,
    "fats": 9,
    "fiber": 6,
    "sodium": 320,
    "calcium": 90,
    "vitaminD": 1.8,
    "ingredients": [
      "Idli",
      "Toor Dal",
      "Boiled Egg",
      "Tomato"
    ],
    "servingSize": "3 idlis + sambar + 1 egg",
    "dietType": "Eggetarian",
    "allergens": [
      "eggs"
    ],
    "tags": [
      "high-protein",
      "senior-friendly",
      "easy-digest"
    ]
  },
  {
    "id": "meal-b-11",
    "name": "Steamed Idli with Protein Sambar",
    "type": "breakfast",
    "calories": 290,
    "protein": 12,
    "carbs": 52,
    "fats": 3,
    "fiber": 6,
    "sodium": 280,
    "calcium": 65,
    "vitaminD": 0,
    "ingredients": [
      "Idli",
      "Toor Dal",
      "Carrot",
      "Bottle Gourd (Lauki)"
    ],
    "servingSize": "3 idlis + 1 bowl sambar",
    "dietType": "Vegan",
    "allergens": [],
    "tags": [
      "low-calorie",
      "high-fiber",
      "senior-friendly",
      "easy-digest",
      "heart-friendly"
    ]
  },
  {
    "id": "meal-b-12",
    "name": "Ragi Porridge with Milk & Dates",
    "type": "breakfast",
    "calories": 340,
    "protein": 11,
    "carbs": 62,
    "fats": 6,
    "fiber": 8,
    "sodium": 65,
    "calcium": 380,
    "vitaminD": 1.5,
    "ingredients": [
      "Ragi (Finger Millet)",
      "Whole Milk",
      "Dates",
      "Almonds"
    ],
    "servingSize": "1 warm bowl (300ml)",
    "dietType": "Vegetarian",
    "allergens": [
      "dairy",
      "tree nuts",
      "almonds"
    ],
    "tags": [
      "high-fiber",
      "senior-friendly",
      "easy-digest",
      "bone-health",
      "heart-friendly"
    ]
  },
  {
    "id": "meal-b-13",
    "name": "Chicken Sausage & Scrambled Eggs with Toast",
    "type": "breakfast",
    "calories": 520,
    "protein": 36,
    "carbs": 32,
    "fats": 26,
    "fiber": 4,
    "sodium": 540,
    "calcium": 95,
    "vitaminD": 2.4,
    "ingredients": [
      "Chicken Breast",
      "Boiled Egg",
      "Whole Wheat Bread",
      "Olive Oil"
    ],
    "servingSize": "1 plate (300g)",
    "dietType": "Non-Vegetarian",
    "allergens": [
      "eggs",
      "gluten",
      "wheat"
    ],
    "tags": [
      "high-protein",
      "calorie-dense"
    ]
  },
  {
    "id": "meal-b-14",
    "name": "Poha with Sprouted Moong & Peanuts",
    "type": "breakfast",
    "calories": 320,
    "protein": 11,
    "carbs": 49,
    "fats": 9,
    "fiber": 5,
    "sodium": 220,
    "calcium": 40,
    "vitaminD": 0,
    "ingredients": [
      "Poha (Flattened Rice)",
      "Sprouted Moong",
      "Peanuts",
      "Carrot"
    ],
    "servingSize": "1 bowl (240g)",
    "dietType": "Vegan",
    "allergens": [
      "peanuts"
    ],
    "tags": [
      "high-fiber",
      "easy-digest",
      "senior-friendly"
    ]
  },
  {
    "id": "meal-b-15",
    "name": "Whey Protein Oats Smoothie Bowl",
    "type": "breakfast",
    "calories": 510,
    "protein": 38,
    "carbs": 60,
    "fats": 13,
    "fiber": 8,
    "sodium": 130,
    "calcium": 320,
    "vitaminD": 1.5,
    "ingredients": [
      "Oats",
      "Whey Protein",
      "Banana",
      "Whole Milk",
      "Almonds"
    ],
    "servingSize": "1 large bowl (380g)",
    "dietType": "Vegetarian",
    "allergens": [
      "dairy",
      "tree nuts",
      "almonds"
    ],
    "tags": [
      "high-protein",
      "calorie-dense",
      "bone-health",
      "senior-friendly",
      "easy-digest"
    ]
  },
  {
    "id": "meal-b-16",
    "name": "Smoked Salmon & Egg Toast",
    "type": "breakfast",
    "calories": 440,
    "protein": 31,
    "carbs": 28,
    "fats": 22,
    "fiber": 4,
    "sodium": 420,
    "calcium": 85,
    "vitaminD": 11.5,
    "ingredients": [
      "Salmon",
      "Boiled Egg",
      "Whole Wheat Bread",
      "Spinach"
    ],
    "servingSize": "2 slices topped",
    "dietType": "Non-Vegetarian",
    "allergens": [
      "fish",
      "eggs",
      "gluten",
      "wheat"
    ],
    "tags": [
      "high-protein",
      "calorie-dense",
      "bone-health",
      "senior-friendly"
    ]
  },
  {
    "id": "meal-l-1",
    "name": "Grilled Chicken Breast with Brown Rice & Broccoli",
    "type": "lunch",
    "calories": 540,
    "protein": 46,
    "carbs": 56,
    "fats": 13,
    "fiber": 6,
    "sodium": 240,
    "calcium": 80,
    "vitaminD": 0.2,
    "ingredients": [
      "Chicken Breast",
      "Brown Rice",
      "Broccoli",
      "Olive Oil"
    ],
    "servingSize": "150g chicken + 150g rice + veggies",
    "dietType": "Non-Vegetarian",
    "allergens": [],
    "tags": [
      "high-protein",
      "calorie-dense",
      "high-fiber",
      "heart-friendly"
    ]
  },
  {
    "id": "meal-l-2",
    "name": "Lean Chicken Salad Bowl with Chickpeas",
    "type": "lunch",
    "calories": 380,
    "protein": 39,
    "carbs": 32,
    "fats": 9,
    "fiber": 8,
    "sodium": 210,
    "calcium": 85,
    "vitaminD": 0.1,
    "ingredients": [
      "Chicken Breast",
      "Chickpeas",
      "Spinach",
      "Cucumber",
      "Tomato"
    ],
    "servingSize": "1 large bowl (350g)",
    "dietType": "Non-Vegetarian",
    "allergens": [],
    "tags": [
      "high-protein",
      "low-calorie",
      "high-fiber",
      "heart-friendly",
      "blood-sugar-friendly"
    ]
  },
  {
    "id": "meal-l-3",
    "name": "Paneer Tikka with 2 Whole Wheat Rotis & Salad",
    "type": "lunch",
    "calories": 575,
    "protein": 30,
    "carbs": 54,
    "fats": 26,
    "fiber": 8,
    "sodium": 320,
    "calcium": 510,
    "vitaminD": 0.4,
    "ingredients": [
      "Paneer",
      "Roti (Whole Wheat)",
      "Bell Pepper",
      "Cucumber",
      "Tomato"
    ],
    "servingSize": "130g paneer + 2 rotis + salad",
    "dietType": "Vegetarian",
    "allergens": [
      "dairy",
      "gluten",
      "wheat"
    ],
    "tags": [
      "high-protein",
      "calorie-dense",
      "high-fiber",
      "bone-health"
    ]
  },
  {
    "id": "meal-l-4",
    "name": "Moong Dal Khichdi with Curd & Steamed Lauki",
    "type": "lunch",
    "calories": 365,
    "protein": 16,
    "carbs": 56,
    "fats": 8,
    "fiber": 8,
    "sodium": 190,
    "calcium": 185,
    "vitaminD": 0.2,
    "ingredients": [
      "Moong Dal",
      "White Rice",
      "Curd (Dahi)",
      "Bottle Gourd (Lauki)",
      "Ghee"
    ],
    "servingSize": "1 warm bowl (350g) + curd",
    "dietType": "Vegetarian",
    "allergens": [
      "dairy"
    ],
    "tags": [
      "high-fiber",
      "low-calorie",
      "senior-friendly",
      "easy-digest",
      "heart-friendly",
      "blood-sugar-friendly"
    ]
  },
  {
    "id": "meal-l-5",
    "name": "Soy Chunks Curry with Quinoa & Spinach",
    "type": "lunch",
    "calories": 440,
    "protein": 35,
    "carbs": 52,
    "fats": 8,
    "fiber": 11,
    "sodium": 260,
    "calcium": 240,
    "vitaminD": 0,
    "ingredients": [
      "Soy Chunks",
      "Quinoa",
      "Spinach",
      "Tomato"
    ],
    "servingSize": "1 bowl (350g)",
    "dietType": "Vegan",
    "allergens": [
      "soy"
    ],
    "tags": [
      "high-protein",
      "high-fiber",
      "low-calorie",
      "bone-health",
      "blood-sugar-friendly"
    ]
  },
  {
    "id": "meal-l-6",
    "name": "Tofu & Chickpea Quinoa Power Bowl",
    "type": "lunch",
    "calories": 530,
    "protein": 29,
    "carbs": 60,
    "fats": 18,
    "fiber": 12,
    "sodium": 210,
    "calcium": 480,
    "vitaminD": 0,
    "ingredients": [
      "Tofu",
      "Chickpeas",
      "Quinoa",
      "Broccoli",
      "Olive Oil"
    ],
    "servingSize": "1 large bowl (380g)",
    "dietType": "Vegan",
    "allergens": [
      "soy"
    ],
    "tags": [
      "high-protein",
      "calorie-dense",
      "high-fiber",
      "bone-health",
      "heart-friendly"
    ]
  },
  {
    "id": "meal-l-7",
    "name": "Rajma (Kidney Beans) with Brown Rice",
    "type": "lunch",
    "calories": 470,
    "protein": 19,
    "carbs": 82,
    "fats": 6,
    "fiber": 14,
    "sodium": 240,
    "calcium": 75,
    "vitaminD": 0,
    "ingredients": [
      "Rajma (Kidney Beans)",
      "Brown Rice",
      "Tomato",
      "Cucumber"
    ],
    "servingSize": "1 bowl rajma + 1 cup rice",
    "dietType": "Vegan",
    "allergens": [],
    "tags": [
      "calorie-dense",
      "high-fiber",
      "heart-friendly",
      "blood-sugar-friendly"
    ]
  },
  {
    "id": "meal-l-8",
    "name": "Masoor Dal with 2 Rotis & Beetroot Salad",
    "type": "lunch",
    "calories": 400,
    "protein": 19,
    "carbs": 66,
    "fats": 5,
    "fiber": 12,
    "sodium": 210,
    "calcium": 65,
    "vitaminD": 0,
    "ingredients": [
      "Masoor Dal (Red Lentils)",
      "Roti (Whole Wheat)",
      "Beetroot",
      "Carrot"
    ],
    "servingSize": "1 bowl dal + 2 rotis + salad",
    "dietType": "Vegan",
    "allergens": [
      "gluten",
      "wheat"
    ],
    "tags": [
      "high-protein",
      "low-calorie",
      "high-fiber",
      "senior-friendly",
      "easy-digest",
      "heart-friendly"
    ]
  },
  {
    "id": "meal-l-9",
    "name": "Egg Curry with Brown Rice & Green Peas",
    "type": "lunch",
    "calories": 485,
    "protein": 24,
    "carbs": 49,
    "fats": 20,
    "fiber": 6,
    "sodium": 320,
    "calcium": 110,
    "vitaminD": 2.8,
    "ingredients": [
      "Boiled Egg",
      "Brown Rice",
      "Green Peas",
      "Tomato"
    ],
    "servingSize": "3 eggs curry + 1 cup rice",
    "dietType": "Eggetarian",
    "allergens": [
      "eggs"
    ],
    "tags": [
      "high-protein",
      "calorie-dense",
      "bone-health",
      "senior-friendly"
    ]
  },
  {
    "id": "meal-l-10",
    "name": "Tuna & White Bean Salad with Sweet Potato",
    "type": "lunch",
    "calories": 375,
    "protein": 35,
    "carbs": 40,
    "fats": 6,
    "fiber": 7,
    "sodium": 290,
    "calcium": 65,
    "vitaminD": 2.1,
    "ingredients": [
      "Tuna",
      "Chickpeas",
      "Sweet Potato",
      "Spinach"
    ],
    "servingSize": "1 plate (340g)",
    "dietType": "Non-Vegetarian",
    "allergens": [
      "fish"
    ],
    "tags": [
      "high-protein",
      "low-calorie",
      "high-fiber",
      "senior-friendly",
      "heart-friendly"
    ]
  },
  {
    "id": "meal-l-11",
    "name": "Steamed Rohu Fish with Soft Rice & Dal",
    "type": "lunch",
    "calories": 430,
    "protein": 32,
    "carbs": 52,
    "fats": 9,
    "fiber": 5,
    "sodium": 190,
    "calcium": 80,
    "vitaminD": 5.5,
    "ingredients": [
      "Rohu Fish",
      "White Rice",
      "Moong Dal",
      "Spinach"
    ],
    "servingSize": "130g fish + rice + dal",
    "dietType": "Non-Vegetarian",
    "allergens": [
      "fish"
    ],
    "tags": [
      "high-protein",
      "senior-friendly",
      "easy-digest",
      "bone-health",
      "heart-friendly"
    ]
  },
  {
    "id": "meal-l-12",
    "name": "Low-Fat Cottage Cheese & Quinoa Bowl",
    "type": "lunch",
    "calories": 360,
    "protein": 27,
    "carbs": 42,
    "fats": 8,
    "fiber": 7,
    "sodium": 310,
    "calcium": 230,
    "vitaminD": 0,
    "ingredients": [
      "Cottage Cheese",
      "Quinoa",
      "Bell Pepper",
      "Cucumber",
      "Green Peas"
    ],
    "servingSize": "1 bowl (320g)",
    "dietType": "Vegetarian",
    "allergens": [
      "dairy"
    ],
    "tags": [
      "high-protein",
      "low-calorie",
      "high-fiber",
      "senior-friendly",
      "easy-digest",
      "bone-health",
      "blood-sugar-friendly"
    ]
  },
  {
    "id": "meal-l-13",
    "name": "Peanut Butter Tofu Stir-Fry with Brown Rice",
    "type": "lunch",
    "calories": 590,
    "protein": 31,
    "carbs": 58,
    "fats": 26,
    "fiber": 8,
    "sodium": 260,
    "calcium": 420,
    "vitaminD": 0,
    "ingredients": [
      "Tofu",
      "Peanut Butter",
      "Brown Rice",
      "Broccoli",
      "Carrot"
    ],
    "servingSize": "1 large bowl (380g)",
    "dietType": "Vegan",
    "allergens": [
      "soy",
      "peanuts"
    ],
    "tags": [
      "high-protein",
      "calorie-dense",
      "high-fiber",
      "bone-health"
    ]
  },
  {
    "id": "meal-l-14",
    "name": "Egg White & Paneer Bhurji Wrap (2 Rotis)",
    "type": "lunch",
    "calories": 440,
    "protein": 34,
    "carbs": 40,
    "fats": 15,
    "fiber": 6,
    "sodium": 310,
    "calcium": 320,
    "vitaminD": 0.3,
    "ingredients": [
      "Egg Whites",
      "Paneer",
      "Roti (Whole Wheat)",
      "Bell Pepper"
    ],
    "servingSize": "2 wraps",
    "dietType": "Eggetarian",
    "allergens": [
      "eggs",
      "dairy",
      "gluten",
      "wheat"
    ],
    "tags": [
      "high-protein",
      "bone-health",
      "blood-sugar-friendly"
    ]
  },
  {
    "id": "meal-d-1",
    "name": "Baked Salmon with Sweet Potato & Steamed Broccoli",
    "type": "dinner",
    "calories": 510,
    "protein": 36,
    "carbs": 42,
    "fats": 21,
    "fiber": 7,
    "sodium": 170,
    "calcium": 95,
    "vitaminD": 15,
    "ingredients": [
      "Salmon",
      "Sweet Potato",
      "Broccoli",
      "Olive Oil"
    ],
    "servingSize": "140g salmon + 150g sweet potato",
    "dietType": "Non-Vegetarian",
    "allergens": [
      "fish"
    ],
    "tags": [
      "high-protein",
      "calorie-dense",
      "bone-health",
      "heart-friendly",
      "senior-friendly",
      "easy-digest"
    ]
  },
  {
    "id": "meal-d-2",
    "name": "Grilled Chicken Soup with Spinach & Carrots",
    "type": "dinner",
    "calories": 295,
    "protein": 35,
    "carbs": 18,
    "fats": 8,
    "fiber": 5,
    "sodium": 220,
    "calcium": 90,
    "vitaminD": 0.1,
    "ingredients": [
      "Chicken Breast",
      "Spinach",
      "Carrot",
      "Bottle Gourd (Lauki)"
    ],
    "servingSize": "1 large warm bowl (400ml)",
    "dietType": "Non-Vegetarian",
    "allergens": [],
    "tags": [
      "high-protein",
      "low-calorie",
      "senior-friendly",
      "easy-digest",
      "heart-friendly",
      "blood-sugar-friendly"
    ]
  },
  {
    "id": "meal-d-3",
    "name": "Palak Paneer with 1 Whole Wheat Roti",
    "type": "dinner",
    "calories": 420,
    "protein": 24,
    "carbs": 31,
    "fats": 23,
    "fiber": 7,
    "sodium": 250,
    "calcium": 540,
    "vitaminD": 0.4,
    "ingredients": [
      "Paneer",
      "Spinach",
      "Roti (Whole Wheat)",
      "Tomato"
    ],
    "servingSize": "1 bowl palak paneer + 1 roti",
    "dietType": "Vegetarian",
    "allergens": [
      "dairy",
      "gluten",
      "wheat"
    ],
    "tags": [
      "high-protein",
      "bone-health",
      "high-fiber",
      "senior-friendly"
    ]
  },
  {
    "id": "meal-d-4",
    "name": "Light Moong Dal Soup with Steamed Tofu & Veggies",
    "type": "dinner",
    "calories": 290,
    "protein": 24,
    "carbs": 28,
    "fats": 9,
    "fiber": 8,
    "sodium": 140,
    "calcium": 440,
    "vitaminD": 0,
    "ingredients": [
      "Moong Dal",
      "Tofu",
      "Carrot",
      "Spinach"
    ],
    "servingSize": "1 warm bowl (350g)",
    "dietType": "Vegan",
    "allergens": [
      "soy"
    ],
    "tags": [
      "high-protein",
      "low-calorie",
      "high-fiber",
      "senior-friendly",
      "easy-digest",
      "bone-health",
      "heart-friendly",
      "blood-sugar-friendly"
    ]
  },
  {
    "id": "meal-d-5",
    "name": "Tempeh & Broccoli Stir-Fry with Quinoa",
    "type": "dinner",
    "calories": 470,
    "protein": 32,
    "carbs": 46,
    "fats": 17,
    "fiber": 8,
    "sodium": 190,
    "calcium": 180,
    "vitaminD": 0,
    "ingredients": [
      "Tempeh",
      "Broccoli",
      "Quinoa",
      "Bell Pepper",
      "Olive Oil"
    ],
    "servingSize": "1 plate (340g)",
    "dietType": "Vegan",
    "allergens": [
      "soy"
    ],
    "tags": [
      "high-protein",
      "calorie-dense",
      "high-fiber",
      "heart-friendly"
    ]
  },
  {
    "id": "meal-d-6",
    "name": "Turkey Breast with Roasted Potato & Cauliflower",
    "type": "dinner",
    "calories": 360,
    "protein": 40,
    "carbs": 35,
    "fats": 5,
    "fiber": 5,
    "sodium": 180,
    "calcium": 55,
    "vitaminD": 0.3,
    "ingredients": [
      "Turkey Breast",
      "Potato",
      "Cauliflower",
      "Olive Oil"
    ],
    "servingSize": "130g turkey + veggies",
    "dietType": "Non-Vegetarian",
    "allergens": [],
    "tags": [
      "high-protein",
      "low-calorie",
      "senior-friendly",
      "easy-digest",
      "heart-friendly"
    ]
  },
  {
    "id": "meal-d-7",
    "name": "Boiled Egg & Avocado Garden Salad",
    "type": "dinner",
    "calories": 340,
    "protein": 19,
    "carbs": 14,
    "fats": 24,
    "fiber": 7,
    "sodium": 210,
    "calcium": 90,
    "vitaminD": 2.6,
    "ingredients": [
      "Boiled Egg",
      "Avocado",
      "Spinach",
      "Cucumber",
      "Tomato"
    ],
    "servingSize": "1 large bowl (320g)",
    "dietType": "Eggetarian",
    "allergens": [
      "eggs"
    ],
    "tags": [
      "high-protein",
      "low-calorie",
      "high-fiber",
      "heart-friendly",
      "blood-sugar-friendly"
    ]
  },
  {
    "id": "meal-d-8",
    "name": "Soft Toor Dal & Lauki Curry with 2 Rotis",
    "type": "dinner",
    "calories": 380,
    "protein": 15,
    "carbs": 64,
    "fats": 6,
    "fiber": 11,
    "sodium": 190,
    "calcium": 80,
    "vitaminD": 0,
    "ingredients": [
      "Toor Dal",
      "Bottle Gourd (Lauki)",
      "Roti (Whole Wheat)",
      "Ghee"
    ],
    "servingSize": "1 bowl dal + lauki + 2 rotis",
    "dietType": "Vegetarian",
    "allergens": [
      "dairy",
      "gluten",
      "wheat"
    ],
    "tags": [
      "high-fiber",
      "senior-friendly",
      "easy-digest",
      "heart-friendly",
      "blood-sugar-friendly"
    ]
  },
  {
    "id": "meal-d-9",
    "name": "Chickpea & Spinach Stew with Brown Rice",
    "type": "dinner",
    "calories": 430,
    "protein": 17,
    "carbs": 68,
    "fats": 9,
    "fiber": 12,
    "sodium": 160,
    "calcium": 135,
    "vitaminD": 0,
    "ingredients": [
      "Chickpeas",
      "Spinach",
      "Brown Rice",
      "Tomato"
    ],
    "servingSize": "1 bowl (350g)",
    "dietType": "Vegan",
    "allergens": [],
    "tags": [
      "high-fiber",
      "calorie-dense",
      "heart-friendly",
      "blood-sugar-friendly"
    ]
  },
  {
    "id": "meal-d-10",
    "name": "Mackerel Curry with Steamed Rice & Greens",
    "type": "dinner",
    "calories": 495,
    "protein": 30,
    "carbs": 46,
    "fats": 21,
    "fiber": 4,
    "sodium": 220,
    "calcium": 95,
    "vitaminD": 18,
    "ingredients": [
      "Mackerel",
      "White Rice",
      "Spinach",
      "Tomato"
    ],
    "servingSize": "130g fish + 1 cup rice",
    "dietType": "Non-Vegetarian",
    "allergens": [
      "fish"
    ],
    "tags": [
      "high-protein",
      "calorie-dense",
      "bone-health",
      "senior-friendly",
      "easy-digest"
    ]
  },
  {
    "id": "meal-d-11",
    "name": "Cottage Cheese & Mushroom Stir-Fry",
    "type": "dinner",
    "calories": 270,
    "protein": 25,
    "carbs": 16,
    "fats": 11,
    "fiber": 4,
    "sodium": 290,
    "calcium": 185,
    "vitaminD": 1.8,
    "ingredients": [
      "Cottage Cheese",
      "Mushrooms",
      "Bell Pepper",
      "Spinach"
    ],
    "servingSize": "1 bowl (280g)",
    "dietType": "Vegetarian",
    "allergens": [
      "dairy"
    ],
    "tags": [
      "high-protein",
      "low-calorie",
      "bone-health",
      "senior-friendly",
      "easy-digest",
      "blood-sugar-friendly"
    ]
  },
  {
    "id": "meal-d-12",
    "name": "Egg Bhurji with Moong Dal & 1 Roti",
    "type": "dinner",
    "calories": 410,
    "protein": 26,
    "carbs": 39,
    "fats": 16,
    "fiber": 7,
    "sodium": 280,
    "calcium": 105,
    "vitaminD": 2.2,
    "ingredients": [
      "Boiled Egg",
      "Moong Dal",
      "Roti (Whole Wheat)",
      "Tomato"
    ],
    "servingSize": "2 eggs + 1 bowl dal + 1 roti",
    "dietType": "Eggetarian",
    "allergens": [
      "eggs",
      "gluten",
      "wheat"
    ],
    "tags": [
      "high-protein",
      "high-fiber",
      "senior-friendly",
      "easy-digest"
    ]
  },
  {
    "id": "meal-s-1",
    "name": "Greek Yogurt with Almonds & Blueberries",
    "type": "snack",
    "calories": 195,
    "protein": 14,
    "carbs": 14,
    "fats": 9,
    "fiber": 3,
    "sodium": 45,
    "calcium": 180,
    "vitaminD": 0,
    "ingredients": [
      "Greek Yogurt",
      "Almonds",
      "Blueberries"
    ],
    "servingSize": "1 small bowl (160g)",
    "dietType": "Vegetarian",
    "allergens": [
      "dairy",
      "tree nuts",
      "almonds"
    ],
    "tags": [
      "high-protein",
      "low-calorie",
      "bone-health",
      "senior-friendly",
      "easy-digest",
      "blood-sugar-friendly"
    ]
  },
  {
    "id": "meal-s-2",
    "name": "Peanut Butter Banana Shake",
    "type": "snack",
    "calories": 360,
    "protein": 16,
    "carbs": 40,
    "fats": 16,
    "fiber": 5,
    "sodium": 95,
    "calcium": 240,
    "vitaminD": 1.8,
    "ingredients": [
      "Peanut Butter",
      "Banana",
      "Soy Milk"
    ],
    "servingSize": "1 tall glass (300ml)",
    "dietType": "Vegan",
    "allergens": [
      "peanuts",
      "soy"
    ],
    "tags": [
      "high-protein",
      "calorie-dense",
      "senior-friendly",
      "easy-digest",
      "bone-health"
    ]
  },
  {
    "id": "meal-s-3",
    "name": "Whey Protein Shake with Skim Milk",
    "type": "snack",
    "calories": 185,
    "protein": 30,
    "carbs": 11,
    "fats": 2,
    "fiber": 0,
    "sodium": 130,
    "calcium": 340,
    "vitaminD": 2,
    "ingredients": [
      "Whey Protein",
      "Skim Milk"
    ],
    "servingSize": "1 scoop in 250ml milk",
    "dietType": "Vegetarian",
    "allergens": [
      "dairy"
    ],
    "tags": [
      "high-protein",
      "low-calorie",
      "bone-health",
      "senior-friendly",
      "easy-digest"
    ]
  },
  {
    "id": "meal-s-4",
    "name": "2 Boiled Eggs with Black Pepper",
    "type": "snack",
    "calories": 155,
    "protein": 13,
    "carbs": 1,
    "fats": 11,
    "fiber": 0,
    "sodium": 124,
    "calcium": 50,
    "vitaminD": 2.2,
    "ingredients": [
      "Boiled Egg"
    ],
    "servingSize": "2 eggs (100g)",
    "dietType": "Eggetarian",
    "allergens": [
      "eggs"
    ],
    "tags": [
      "high-protein",
      "low-calorie",
      "bone-health",
      "senior-friendly",
      "easy-digest",
      "blood-sugar-friendly"
    ]
  },
  {
    "id": "meal-s-5",
    "name": "Roasted Pumpkin Seeds & Almonds Trail Mix",
    "type": "snack",
    "calories": 285,
    "protein": 13,
    "carbs": 8,
    "fats": 24,
    "fiber": 5,
    "sodium": 10,
    "calcium": 80,
    "vitaminD": 0,
    "ingredients": [
      "Pumpkin Seeds",
      "Almonds",
      "Walnuts"
    ],
    "servingSize": "50g handful",
    "dietType": "Vegan",
    "allergens": [
      "tree nuts",
      "almonds",
      "walnuts"
    ],
    "tags": [
      "high-protein",
      "calorie-dense",
      "heart-friendly",
      "blood-sugar-friendly"
    ]
  },
  {
    "id": "meal-s-6",
    "name": "Sprouted Moong & Cucumber Chaat",
    "type": "snack",
    "calories": 110,
    "protein": 7,
    "carbs": 19,
    "fats": 1,
    "fiber": 4,
    "sodium": 45,
    "calcium": 35,
    "vitaminD": 0,
    "ingredients": [
      "Sprouted Moong",
      "Cucumber",
      "Tomato",
      "Guava"
    ],
    "servingSize": "1 bowl (180g)",
    "dietType": "Vegan",
    "allergens": [],
    "tags": [
      "high-protein",
      "low-calorie",
      "high-fiber",
      "senior-friendly",
      "easy-digest",
      "heart-friendly",
      "blood-sugar-friendly"
    ]
  },
  {
    "id": "meal-s-7",
    "name": "Edamame Steamed Pods with Sea Salt",
    "type": "snack",
    "calories": 145,
    "protein": 14,
    "carbs": 11,
    "fats": 6,
    "fiber": 6,
    "sodium": 90,
    "calcium": 75,
    "vitaminD": 0,
    "ingredients": [
      "Edamame"
    ],
    "servingSize": "120g shelled",
    "dietType": "Vegan",
    "allergens": [
      "soy"
    ],
    "tags": [
      "high-protein",
      "low-calorie",
      "high-fiber",
      "heart-friendly",
      "senior-friendly"
    ]
  },
  {
    "id": "meal-s-8",
    "name": "Dates & Mixed Nuts Energy Bites",
    "type": "snack",
    "calories": 310,
    "protein": 8,
    "carbs": 40,
    "fats": 15,
    "fiber": 6,
    "sodium": 5,
    "calcium": 70,
    "vitaminD": 0,
    "ingredients": [
      "Dates",
      "Almonds",
      "Walnuts",
      "Chia Seeds"
    ],
    "servingSize": "3 bites (75g)",
    "dietType": "Vegan",
    "allergens": [
      "tree nuts",
      "almonds",
      "walnuts"
    ],
    "tags": [
      "calorie-dense",
      "high-fiber",
      "bone-health"
    ]
  },
  {
    "id": "meal-s-9",
    "name": "Spiced Buttermilk (Chaas) & Roasted Chickpeas",
    "type": "snack",
    "calories": 145,
    "protein": 10,
    "carbs": 19,
    "fats": 3,
    "fiber": 4,
    "sodium": 130,
    "calcium": 210,
    "vitaminD": 0,
    "ingredients": [
      "Buttermilk (Chaas)",
      "Chickpeas"
    ],
    "servingSize": "200ml chaas + 40g chickpeas",
    "dietType": "Vegetarian",
    "allergens": [
      "dairy"
    ],
    "tags": [
      "high-protein",
      "low-calorie",
      "senior-friendly",
      "easy-digest",
      "bone-health"
    ]
  },
  {
    "id": "meal-s-10",
    "name": "Apple Slices with Peanut Butter",
    "type": "snack",
    "calories": 240,
    "protein": 8,
    "carbs": 24,
    "fats": 15,
    "fiber": 5,
    "sodium": 5,
    "calcium": 22,
    "vitaminD": 0,
    "ingredients": [
      "Apple",
      "Peanut Butter"
    ],
    "servingSize": "1 medium apple + 2 tbsp PB",
    "dietType": "Vegan",
    "allergens": [
      "peanuts"
    ],
    "tags": [
      "calorie-dense",
      "high-fiber",
      "heart-friendly"
    ]
  },
  {
    "id": "meal-s-11",
    "name": "Paneer Cubes with Black Pepper & Lemon",
    "type": "snack",
    "calories": 210,
    "protein": 15,
    "carbs": 2,
    "fats": 16,
    "fiber": 0,
    "sodium": 20,
    "calcium": 380,
    "vitaminD": 0.3,
    "ingredients": [
      "Paneer"
    ],
    "servingSize": "80g cubes",
    "dietType": "Vegetarian",
    "allergens": [
      "dairy"
    ],
    "tags": [
      "high-protein",
      "calorie-dense",
      "bone-health",
      "senior-friendly",
      "easy-digest",
      "blood-sugar-friendly"
    ]
  },
  {
    "id": "meal-s-12",
    "name": "Papaya & Chia Seed Bowl",
    "type": "snack",
    "calories": 135,
    "protein": 3,
    "carbs": 23,
    "fats": 4,
    "fiber": 7,
    "sodium": 15,
    "calcium": 115,
    "vitaminD": 0,
    "ingredients": [
      "Papaya",
      "Chia Seeds"
    ],
    "servingSize": "200g papaya + 1 tbsp chia",
    "dietType": "Vegan",
    "allergens": [],
    "tags": [
      "low-calorie",
      "high-fiber",
      "senior-friendly",
      "easy-digest",
      "heart-friendly",
      "blood-sugar-friendly"
    ]
  },
  {
    "id": "meal-s-13",
    "name": "Shredded Chicken & Cucumber Lettuce Wraps",
    "type": "snack",
    "calories": 165,
    "protein": 26,
    "carbs": 4,
    "fats": 4,
    "fiber": 1,
    "sodium": 90,
    "calcium": 25,
    "vitaminD": 0.1,
    "ingredients": [
      "Chicken Breast",
      "Cucumber",
      "Spinach"
    ],
    "servingSize": "100g wrap",
    "dietType": "Non-Vegetarian",
    "allergens": [],
    "tags": [
      "high-protein",
      "low-calorie",
      "heart-friendly",
      "blood-sugar-friendly"
    ]
  },
  {
    "id": "meal-s-14",
    "name": "Soy Milk & Dates Warm Smoothie",
    "type": "snack",
    "calories": 230,
    "protein": 11,
    "carbs": 35,
    "fats": 5,
    "fiber": 4,
    "sodium": 100,
    "calcium": 310,
    "vitaminD": 2.5,
    "ingredients": [
      "Soy Milk",
      "Dates",
      "Flax Seeds"
    ],
    "servingSize": "250ml glass",
    "dietType": "Vegan",
    "allergens": [
      "soy"
    ],
    "tags": [
      "calorie-dense",
      "senior-friendly",
      "easy-digest",
      "bone-health"
    ]
  }
];
