import { writeFileSync } from 'fs';

const mealTypes = {
  breakfast: {
    bases: ['Oatmeal', 'Greek Yogurt', 'Scrambled Eggs', 'Protein Pancakes', 'Smoothie Bowl', 'Avocado Toast', 'Tofu Scramble', 'Chia Pudding', 'Breakfast Burrito', 'Quinoa Porridge'],
    toppings: ['with Blueberries', 'with Almonds', 'with Walnuts', 'with Honey', 'with Flax Seeds', 'with Spinach', 'with Mushrooms', 'with Smoked Salmon', 'with Peanut Butter', 'with Goji Berries']
  },
  lunch: {
    proteins: ['Grilled Chicken Breast', 'Pan-Seared Salmon', 'Baked Tofu', 'Lean Beef Strips', 'Turkey Cutlets', 'Roasted Cod', 'Chickpea Mash', 'Tempeh Cubes', 'Shrimp Skewers', 'Lentil Stew'],
    carbs: ['with Quinoa', 'with Brown Rice', 'with Sweet Potato', 'with Whole Wheat Pasta', 'with Couscous', 'with Barley', 'with Cauliflower Rice', 'with Buckwheat', 'with Lentils', 'with Farro'],
    veggies: ['and Steamed Broccoli', 'and Sautéed Kale', 'and Roasted Asparagus', 'and Mixed Greens', 'and Bell Peppers', 'and Zucchini Noodles', 'and Brussels Sprouts', 'and Green Beans', 'and Spinach', 'and Bok Choy']
  },
  dinner: {
    proteins: ['Lemon Herb Chicken', 'Atlantic Salmon', 'Miso Tofu', 'Sirloin Steak', 'Grilled Sea Bass', 'Turkey Meatballs', 'Black Bean Chili', 'Grilled Shrimp', 'Roasted Pork Tenderloin', 'Eggplant Parmesan'],
    carbs: ['with Roasted Roots', 'with Wild Rice', 'with Mash Potatoes', 'with Zucchini Boats', 'with Spaghetti Squash', 'with Polenta', 'with Lentil Pasta', 'with Steamed Quinoa', 'with Soba Noodles', 'with Brown Rice'],
    veggies: ['and Garlic Spinach', 'and Grilled Mediterranean Veggies', 'and Steamed Cabbage', 'and Roasted Carrots', 'and Sautéed Mushrooms', 'and Fresh Arugula', 'and Steamed Peas', 'and Pickled Beets', 'and Stir-fried Veggies', 'and Cucumber Salad']
  },
  snack: {
    bases: ['Greek Yogurt', 'Apple Slices', 'Cottage Cheese', 'Rice Cakes', 'Hard Boiled Eggs', 'Protein Bar', 'Mixed Nuts', 'Hummus', 'Edamame', 'Dark Chocolate'],
    sides: ['with Walnuts', 'with Peanut Butter', 'with Cucumber', 'with Guacamole', 'with Sea Salt', 'with Berries', 'with Flax Seeds', 'with Celery', 'with Almonds', 'with Honey']
  }
};

const prefixes = ['Classic', 'Premium', 'Metabolic', 'Signature', 'High-Protein', 'Low-Carb', 'Nutrient-Dense', 'Artisanal', 'Elite', 'Sustainably-Sourced'];

function random(min, max) {
  return Number((Math.random() * (max - min) + min).toFixed(1));
}

const meals = [];

// Generate Breakfast (200)
for (let i = 0; i < 200; i++) {
  const base = mealTypes.breakfast.bases[i % mealTypes.breakfast.bases.length];
  const topping = mealTypes.breakfast.toppings[Math.floor(Math.random() * mealTypes.breakfast.toppings.length)];
  const prefix = prefixes[Math.floor(Math.random() * prefixes.length)];
  const name = `${prefix} ${base} ${topping} ${i + 1}`;
  
  meals.push({
    id: `meal-b-${i}`,
    name,
    type: 'breakfast',
    calories: random(300, 600),
    protein: random(20, 40),
    carbs: random(30, 70),
    fats: random(10, 25),
    ingredients: [base, topping.replace('with ', ''), 'Spices'],
    servingSize: '1 bowl'
  });
}

// Generate Lunch (200)
for (let i = 0; i < 200; i++) {
  const protein = mealTypes.lunch.proteins[i % mealTypes.lunch.proteins.length];
  const carb = mealTypes.lunch.carbs[Math.floor(Math.random() * mealTypes.lunch.carbs.length)];
  const veggie = mealTypes.lunch.veggies[Math.floor(Math.random() * mealTypes.lunch.veggies.length)];
  const prefix = prefixes[Math.floor(Math.random() * prefixes.length)];
  const name = `${prefix} ${protein} ${carb} ${veggie} ${i + 1}`;

  meals.push({
    id: `meal-l-${i}`,
    name,
    type: 'lunch',
    calories: random(400, 800),
    protein: random(30, 55),
    carbs: random(40, 90),
    fats: random(15, 35),
    ingredients: [protein, carb.replace('with ', ''), veggie.replace('and ', '')],
    servingSize: '1 large plate'
  });
}

// Generate Dinner (200)
for (let i = 0; i < 200; i++) {
  const protein = mealTypes.dinner.proteins[i % mealTypes.dinner.proteins.length];
  const carb = mealTypes.dinner.carbs[Math.floor(Math.random() * mealTypes.dinner.carbs.length)];
  const veggie = mealTypes.dinner.veggies[Math.floor(Math.random() * mealTypes.dinner.veggies.length)];
  const prefix = prefixes[Math.floor(Math.random() * prefixes.length)];
  const name = `${prefix} ${protein} ${carb} ${veggie} ${i + 1}`;

  meals.push({
    id: `meal-d-${i}`,
    name,
    type: 'dinner',
    calories: random(400, 700),
    protein: random(25, 50),
    carbs: random(30, 60),
    fats: random(12, 30),
    ingredients: [protein, carb.replace('with ', ''), veggie.replace('and ', '')],
    servingSize: '1 plate'
  });
}

// Generate Snacks (100)
for (let i = 0; i < 100; i++) {
  const base = mealTypes.snack.bases[i % mealTypes.snack.bases.length];
  const side = mealTypes.snack.sides[Math.floor(Math.random() * mealTypes.snack.sides.length)];
  const prefix = prefixes[Math.floor(Math.random() * prefixes.length)];
  const name = `${prefix} ${base} ${side} ${i + 1}`;

  meals.push({
    id: `meal-s-${i}`,
    name,
    type: 'snack',
    calories: random(100, 300),
    protein: random(5, 20),
    carbs: random(10, 30),
    fats: random(5, 15),
    ingredients: [base, side.replace('with ', '')],
    servingSize: '1 portion'
  });
}

const content = `export const mealDatabase = ${JSON.stringify(meals, null, 2)};`;
writeFileSync('src/data/meal-database.ts', content);
console.log(`✅ Generated 700 meal combinations.`);
