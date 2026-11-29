import { writeFileSync } from 'fs';

const categories = [
  'Fruits',
  'Vegetables',
  'Grains & Cereals',
  'Proteins',
  'Non-Vegetarian',
  'Dairy & Alternatives',
  'Snacks',
  'Beverages',
  'Legumes & Pulses',
  'Nuts & Seeds',
  'Fats & Oils',
  'Superfoods'
];

const foodNames = {
  Fruits: [
    'Apple','Banana','Orange','Mango','Pineapple',
    'Papaya','Kiwi','Dragon Fruit','Blueberries','Strawberries',
    'Watermelon','Pear','Peach','Plum','Cherry',
    'Guava','Pomegranate','Grapes','Lychee','Fig'
  ],

  Vegetables: [
    'Spinach','Broccoli','Cauliflower','Carrot','Beetroot',
    'Cabbage','Capsicum','Pumpkin','Sweet Potato','Zucchini',
    'Asparagus','Kale','Celery','Lettuce','Radish',
    'Cucumber','Eggplant','Green Beans','Peas','Turnip'
  ],

  'Grains & Cereals': [
    'Brown Rice','White Rice','Quinoa','Oats','Barley',
    'Millet','Corn Flakes','Whole Wheat Pasta','Buckwheat','Rye',
    'Sorghum','Muesli','Granola','Bread','Couscous',
    'Bulgur','Wild Rice','Amaranth','Rice Noodles','Crackers'
  ],

  Proteins: [
    'Tofu','Tempeh','Soy Chunks','Protein Shake','Protein Bar',
    'Peanut Butter','Edamame','Seitan','Lentil Patty','Chickpea Patty',
    'Veggie Burger','Black Bean Burger','Paneer Tikka','Tofu Scramble',
    'Protein Smoothie','Soy Yogurt','Vegan Sausage','Protein Oats',
    'Protein Pancakes','Protein Cookies'
  ],

  'Non-Vegetarian': [
    'Chicken Breast','Turkey Breast','Salmon','Tuna','Cod Fish',
    'Shrimp','Lean Beef','Lamb','Pork Tenderloin','Egg',
    'Egg Whites','Duck Meat','Sardines','Crab','Lobster',
    'Mackerel','Anchovies','Goat Meat','Chicken Liver','Oysters'
  ],

  'Dairy & Alternatives': [
    'Greek Yogurt','Whole Milk','Skim Milk','Cheddar Cheese','Mozzarella',
    'Paneer','Soy Milk','Almond Milk','Oat Milk','Cottage Cheese',
    'Butter','Kefir','Cream Cheese','Ricotta','Parmesan',
    'Goat Milk','Cashew Milk','Coconut Milk','Ice Cream','Frozen Yogurt'
  ],

  Snacks: [
    'Potato Chips','Nachos','Popcorn','Trail Mix','Granola Bar',
    'Rice Cakes','Pretzels','Crackers','Protein Chips','Fruit Snacks',
    'Chocolate Bar','Energy Bar','Cookies','Brownie','Muffin',
    'Cupcake','Donut','Salted Peanuts','Roasted Chickpeas','Corn Chips'
  ],

  Beverages: [
    'Orange Juice','Apple Juice','Green Tea','Black Coffee','Latte',
    'Smoothie','Milkshake','Protein Shake','Lemonade','Coconut Water',
    'Energy Drink','Soft Drink','Sparkling Water','Herbal Tea',
    'Cold Coffee','Hot Chocolate','Soy Latte','Iced Tea',
    'Kombucha','Sports Drink'
  ],

  'Legumes & Pulses': [
    'Lentils','Black Beans','Kidney Beans','Chickpeas','Green Peas',
    'Split Peas','Soybeans','Pinto Beans','Navy Beans','Mung Beans',
    'Cannellini Beans','Adzuki Beans','Fava Beans','Black Eyed Peas',
    'Red Lentils','Yellow Lentils','Green Lentils','Lima Beans',
    'Refried Beans','Baked Beans'
  ],

  'Nuts & Seeds': [
    'Almonds','Walnuts','Cashews','Pistachios','Peanuts',
    'Sunflower Seeds','Pumpkin Seeds','Chia Seeds','Flax Seeds',
    'Sesame Seeds','Brazil Nuts','Hazelnuts','Macadamia Nuts',
    'Pecans','Pine Nuts','Hemp Seeds','Mixed Nuts',
    'Roasted Almonds','Salted Cashews','Nut Mix'
  ],

  'Fats & Oils': [
    'Olive Oil','Coconut Oil','Avocado Oil','Butter','Ghee',
    'Sesame Oil','Canola Oil','Sunflower Oil','Peanut Oil',
    'Flaxseed Oil','Palm Oil','Corn Oil','Soybean Oil',
    'Walnut Oil','Truffle Oil','Fish Oil','Almond Oil',
    'Mustard Oil','Vegetable Oil','Margarine'
  ],

  Superfoods: [
    'Spirulina','Chia Seeds','Goji Berries','Acai','Matcha',
    'Kale','Blueberries','Turmeric','Ginger','Cacao',
    'Quinoa','Moringa','Seaweed','Flax Seeds','Hemp Seeds',
    'Bee Pollen','Wheatgrass','Kimchi','Kefir','Broccoli Sprouts'
  ]
};

const prefixes = [
  'Organic',
  'Premium',
  'Fresh',
  'Natural',
  'Farm Fresh',
  'Wild',
  'Classic',
  'Roasted',
  'Steamed',
  'Raw'
];

const servingSizes = [
  '100g',
  '1 cup',
  '1 serving',
  '250ml',
  '50g',
  '1 bowl'
];

function random(min, max) {
  return Number((Math.random() * (max - min) + min).toFixed(1));
}

function randomPrice() {
  return `$${random(1, 15)}/100g`;
}

function generateNutrition(category) {
  switch (category) {
    case 'Fruits':
      return {
        calories: random(40, 120),
        protein: random(0.5, 2.5),
        carbs: random(10, 30),
        sugars: random(5, 20),
        fiber: random(2, 8),
        fats: random(0.1, 1.2)
      };
    case 'Vegetables':
      return {
        calories: random(20, 80),
        protein: random(1, 5),
        carbs: random(4, 15),
        sugars: random(1, 6),
        fiber: random(2, 8),
        fats: random(0.1, 1)
      };
    case 'Grains & Cereals':
      return {
        calories: random(90, 350),
        protein: random(3, 15),
        carbs: random(18, 70),
        sugars: random(1, 12),
        fiber: random(2, 12),
        fats: random(1, 8)
      };
    case 'Proteins':
      return {
        calories: random(120, 350),
        protein: random(15, 35),
        carbs: random(4, 20),
        sugars: random(1, 8),
        fiber: random(2, 10),
        fats: random(3, 15)
      };
    case 'Non-Vegetarian':
      return {
        calories: random(100, 350),
        protein: random(18, 40),
        carbs: random(0.5, 6),
        sugars: random(0.1, 2),
        fiber: random(0.1, 1),
        fats: random(3, 30)
      };
    case 'Dairy & Alternatives':
      return {
        calories: random(60, 280),
        protein: random(3, 20),
        carbs: random(2, 18),
        sugars: random(1, 14),
        fiber: random(0.1, 3),
        fats: random(2, 20)
      };
    case 'Snacks':
      return {
        calories: random(120, 550),
        protein: random(2, 12),
        carbs: random(15, 60),
        sugars: random(3, 25),
        fiber: random(1, 8),
        fats: random(5, 35)
      };
    case 'Beverages':
      return {
        calories: random(10, 250),
        protein: random(0.2, 10),
        carbs: random(2, 35),
        sugars: random(1, 28),
        fiber: random(0.1, 3),
        fats: random(0.1, 8)
      };
    case 'Legumes & Pulses':
      return {
        calories: random(100, 300),
        protein: random(8, 25),
        carbs: random(15, 45),
        sugars: random(1, 8),
        fiber: random(5, 18),
        fats: random(1, 6)
      };
    case 'Nuts & Seeds':
      return {
        calories: random(400, 750),
        protein: random(12, 30),
        carbs: random(8, 30),
        sugars: random(1, 8),
        fiber: random(5, 18),
        fats: random(35, 70)
      };
    case 'Fats & Oils':
      return {
        calories: random(700, 900),
        protein: random(0.1, 1),
        carbs: random(0.1, 2),
        sugars: random(0.1, 1),
        fiber: random(0.1, 1),
        fats: random(80, 100)
      };
    case 'Superfoods':
      return {
        calories: random(80, 350),
        protein: random(4, 25),
        carbs: random(8, 40),
        sugars: random(1, 10),
        fiber: random(4, 18),
        fats: random(2, 20)
      };
    default:
      return {
        calories: random(60, 250),
        protein: random(2, 15),
        carbs: random(1, 25),
        sugars: random(1, 10),
        fiber: random(0.5, 8),
        fats: random(1, 15)
      };
  }
}

const foodDatabase = [];
const usedNames = new Set();

categories.forEach(category => {
  const foods = foodNames[category];
  for (let i = 0; i < 100; i++) {
    const food = foods[i % foods.length];
    const prefix = prefixes[Math.floor(Math.random() * prefixes.length)];
    const name = `${prefix} ${food} ${i + 1}`;
    if (usedNames.has(name.toLowerCase())) continue;
    usedNames.add(name.toLowerCase());

    const nutrition = generateNutrition(category);
    const fats = nutrition.fats;

    foodDatabase.push({
      id: `food-${foodDatabase.length + 1}`,
      name,
      category,
      calories: nutrition.calories,
      protein: nutrition.protein,
      carbs: nutrition.carbs,
      sugars: nutrition.sugars,
      fiber: nutrition.fiber,
      fats,
      saturatedFat: Number((fats * 0.3).toFixed(1)),
      unsaturatedFat: Number((fats * 0.6).toFixed(1)),
      transFat: Number((fats * 0.1).toFixed(1)),
      cholesterol: category === 'Non-Vegetarian' ? Math.round(random(40, 150)) : Math.round(random(1, 15)),
      sodium: Math.round(random(1, 800)),
      potassium: Math.round(random(50, 1200)),
      calcium: Math.round(random(5, 350)),
      iron: random(0.1, 10),
      magnesium: Math.round(random(5, 200)),
      zinc: random(0.1, 8),
      vitaminA: Math.round(random(1, 100)),
      vitaminB6: random(0.1, 3),
      vitaminB12: random(0.1, 6),
      vitaminC: Math.round(random(1, 120)),
      vitaminD: random(0.1, 15),
      vitaminE: random(0.1, 12),
      vitaminK: Math.round(random(1, 150)),
      water: random(20, 95),
      servingSize: servingSizes[Math.floor(Math.random() * servingSizes.length)],
      marketPrice: randomPrice(),
      verified: Math.random() > 0.1,
      tags: [
        category.toLowerCase(),
        nutrition.protein > 20 ? 'high-protein' : '',
        nutrition.carbs < 10 ? 'low-carb' : '',
        nutrition.fiber > 5 ? 'high-fiber' : '',
        'verified'
      ].filter(Boolean)
    });
  }
});

const content = `export const foodDatabase = ${JSON.stringify(foodDatabase, null, 2)};`;
writeFileSync('src/data/food-database.ts', content);
console.log(`Successfully generated ${foodDatabase.length} food items`);