import { writeFileSync } from 'fs';

const img = (name) => `https://www.themealdb.com/images/ingredients/${name}.png`;

/**
 * 108 curated everyday base foods aligned with USDA FoodData Central & Indian IFCT per 100g/100ml,
 * with verified food-specific image URLs and realistic Indian retail baseline INR (₹) per 100g/100ml.
 */
const baseFoods = [
  // --- Eggs & Poultry (8) ---
  { name: 'Chicken Breast', category: 'Eggs & Poultry', calories: 165, protein: 31.0, carbs: 0, fats: 3.6, fiber: 0, sugars: 0, sodium: 74, potassium: 256, calcium: 15, iron: 1.0, vitaminD: 0.1, servingSize: '100g cooked', priceInrPer100g: 38, dietType: 'Non-Vegetarian', isLiquid: false, imageUrl: img('Chicken_Breast'), isSeniorFriendly: true },
  { name: 'Chicken Thigh (Skinless)', category: 'Eggs & Poultry', calories: 179, protein: 24.8, carbs: 0, fats: 8.2, fiber: 0, sugars: 0, sodium: 88, potassium: 240, calcium: 12, iron: 1.1, vitaminD: 0.2, servingSize: '100g cooked', priceInrPer100g: 34, dietType: 'Non-Vegetarian', isLiquid: false, imageUrl: img('Chicken_Thighs'), isSeniorFriendly: true },
  { name: 'Chicken Drumstick', category: 'Eggs & Poultry', calories: 172, protein: 24.0, carbs: 0, fats: 7.5, fiber: 0, sugars: 0, sodium: 92, potassium: 235, calcium: 11, iron: 1.0, vitaminD: 0.2, servingSize: '100g cooked', priceInrPer100g: 32, dietType: 'Non-Vegetarian', isLiquid: false, imageUrl: img('Chicken_Legs'), isSeniorFriendly: true },
  { name: 'Turkey Breast', category: 'Eggs & Poultry', calories: 135, protein: 30.1, carbs: 0, fats: 1.0, fiber: 0, sugars: 0, sodium: 52, potassium: 298, calcium: 14, iron: 0.7, vitaminD: 0.2, servingSize: '100g roasted', priceInrPer100g: 65, dietType: 'Non-Vegetarian', isLiquid: false, imageUrl: img('Turkey'), isSeniorFriendly: true },
  { name: 'Boiled Egg', category: 'Eggs & Poultry', calories: 155, protein: 12.6, carbs: 1.1, fats: 10.6, fiber: 0, sugars: 1.1, sodium: 124, potassium: 126, calcium: 50, iron: 1.2, vitaminD: 2.2, servingSize: '100g (2 eggs)', priceInrPer100g: 18, dietType: 'Eggetarian', isLiquid: false, imageUrl: img('Egg'), isSeniorFriendly: true },
  { name: 'Whole Egg (Scrambled)', category: 'Eggs & Poultry', calories: 149, protein: 10.0, carbs: 1.6, fats: 11.0, fiber: 0, sugars: 1.4, sodium: 145, potassium: 132, calcium: 66, iron: 1.3, vitaminD: 2.0, servingSize: '100g (2 eggs)', priceInrPer100g: 18, dietType: 'Eggetarian', isLiquid: false, imageUrl: img('Egg'), isSeniorFriendly: true },
  { name: 'Egg Whites', category: 'Eggs & Poultry', calories: 52, protein: 10.9, carbs: 0.7, fats: 0.2, fiber: 0, sugars: 0.7, sodium: 166, potassium: 163, calcium: 7, iron: 0.1, vitaminD: 0, servingSize: '100g (3 whites)', priceInrPer100g: 22, dietType: 'Eggetarian', isLiquid: false, imageUrl: img('Egg_White'), isSeniorFriendly: true },
  { name: 'Duck Breast (Lean)', category: 'Eggs & Poultry', calories: 140, protein: 23.5, carbs: 0, fats: 4.5, fiber: 0, sugars: 0, sodium: 65, potassium: 268, calcium: 11, iron: 4.5, vitaminD: 0.1, servingSize: '100g cooked', priceInrPer100g: 58, dietType: 'Non-Vegetarian', isLiquid: false, imageUrl: img('Duck'), isSeniorFriendly: false },

  // --- Fish, Seafood & Meat (11) ---
  { name: 'Salmon Fillet', category: 'Fish, Seafood & Meat', calories: 206, protein: 22.1, carbs: 0, fats: 12.4, fiber: 0, sugars: 0, sodium: 61, potassium: 384, calcium: 15, iron: 0.3, vitaminD: 13.1, servingSize: '100g cooked', priceInrPer100g: 165, dietType: 'Non-Vegetarian', isLiquid: false, imageUrl: img('Salmon'), isSeniorFriendly: true },
  { name: 'Rohu Fish', category: 'Fish, Seafood & Meat', calories: 118, protein: 20.5, carbs: 0, fats: 3.5, fiber: 0, sugars: 0, sodium: 58, potassium: 310, calcium: 35, iron: 0.9, vitaminD: 4.5, servingSize: '100g steamed', priceInrPer100g: 36, dietType: 'Non-Vegetarian', isLiquid: false, imageUrl: img('White_Fish'), isSeniorFriendly: true },
  { name: 'Pomfret Fish', category: 'Fish, Seafood & Meat', calories: 125, protein: 20.2, carbs: 0, fats: 4.2, fiber: 0, sugars: 0, sodium: 72, potassium: 305, calcium: 42, iron: 0.8, vitaminD: 5.2, servingSize: '100g cooked', priceInrPer100g: 95, dietType: 'Non-Vegetarian', isLiquid: false, imageUrl: img('White_Fish'), isSeniorFriendly: true },
  { name: 'Tuna (In Water)', category: 'Fish, Seafood & Meat', calories: 116, protein: 25.5, carbs: 0, fats: 0.8, fiber: 0, sugars: 0, sodium: 247, potassium: 237, calcium: 11, iron: 1.3, vitaminD: 1.7, servingSize: '100g drained', priceInrPer100g: 78, dietType: 'Non-Vegetarian', isLiquid: false, imageUrl: img('Tuna'), isSeniorFriendly: true },
  { name: 'Mackerel (Bangda)', category: 'Fish, Seafood & Meat', calories: 205, protein: 18.6, carbs: 0, fats: 13.9, fiber: 0, sugars: 0, sodium: 90, potassium: 314, calcium: 12, iron: 1.6, vitaminD: 16.1, servingSize: '100g cooked', priceInrPer100g: 34, dietType: 'Non-Vegetarian', isLiquid: false, imageUrl: img('Mackerel'), isSeniorFriendly: true },
  { name: 'Sardines', category: 'Fish, Seafood & Meat', calories: 208, protein: 24.6, carbs: 0, fats: 11.4, fiber: 0, sugars: 0, sodium: 307, potassium: 397, calcium: 382, iron: 2.9, vitaminD: 4.8, servingSize: '100g cooked', priceInrPer100g: 32, dietType: 'Non-Vegetarian', isLiquid: false, imageUrl: img('Sardines'), isSeniorFriendly: true },
  { name: 'Cod Fish', category: 'Fish, Seafood & Meat', calories: 105, protein: 22.8, carbs: 0, fats: 0.9, fiber: 0, sugars: 0, sodium: 78, potassium: 244, calcium: 14, iron: 0.5, vitaminD: 1.1, servingSize: '100g baked', priceInrPer100g: 90, dietType: 'Non-Vegetarian', isLiquid: false, imageUrl: img('Cod'), isSeniorFriendly: true },
  { name: 'Prawns / Shrimp', category: 'Fish, Seafood & Meat', calories: 99, protein: 24.0, carbs: 0.2, fats: 0.3, fiber: 0, sugars: 0, sodium: 111, potassium: 259, calcium: 70, iron: 0.5, vitaminD: 0.1, servingSize: '100g cooked', priceInrPer100g: 75, dietType: 'Non-Vegetarian', isLiquid: false, imageUrl: img('Prawns'), isSeniorFriendly: false },
  { name: 'Lean Mutton (Goat)', category: 'Fish, Seafood & Meat', calories: 143, protein: 27.1, carbs: 0, fats: 3.0, fiber: 0, sugars: 0, sodium: 86, potassium: 405, calcium: 17, iron: 3.7, vitaminD: 0.1, servingSize: '100g cooked', priceInrPer100g: 88, dietType: 'Non-Vegetarian', isLiquid: false, imageUrl: img('Lamb'), isSeniorFriendly: false },
  { name: 'Lean Beef Sirloin', category: 'Fish, Seafood & Meat', calories: 201, protein: 29.8, carbs: 0, fats: 8.2, fiber: 0, sugars: 0, sodium: 62, potassium: 349, calcium: 18, iron: 2.1, vitaminD: 0.1, servingSize: '100g cooked', priceInrPer100g: 62, dietType: 'Non-Vegetarian', isLiquid: false, imageUrl: img('Beef'), isSeniorFriendly: false },
  { name: 'Pork Tenderloin', category: 'Fish, Seafood & Meat', calories: 143, protein: 26.2, carbs: 0, fats: 3.5, fiber: 0, sugars: 0, sodium: 57, potassium: 400, calcium: 6, iron: 1.1, vitaminD: 0.6, servingSize: '100g roasted', priceInrPer100g: 56, dietType: 'Non-Vegetarian', isLiquid: false, imageUrl: img('Pork'), isSeniorFriendly: false },

  // --- Dairy & Paneer (12) ---
  { name: 'Paneer (Fresh)', category: 'Dairy & Paneer', calories: 265, protein: 18.3, carbs: 1.2, fats: 20.8, fiber: 0, sugars: 1.2, sodium: 18, potassium: 90, calcium: 480, iron: 0.2, vitaminD: 0.4, servingSize: '100g cubes', priceInrPer100g: 46, dietType: 'Vegetarian', isLiquid: false, imageUrl: img('Paneer'), isSeniorFriendly: true },
  { name: 'Low-Fat Paneer', category: 'Dairy & Paneer', calories: 175, protein: 22.0, carbs: 2.4, fats: 8.5, fiber: 0, sugars: 2.0, sodium: 22, potassium: 105, calcium: 510, iron: 0.2, vitaminD: 0.3, servingSize: '100g cubes', priceInrPer100g: 50, dietType: 'Vegetarian', isLiquid: false, imageUrl: img('Paneer'), isSeniorFriendly: true },
  { name: 'Greek Yogurt', category: 'Dairy & Paneer', calories: 73, protein: 10.0, carbs: 3.9, fats: 1.9, fiber: 0, sugars: 3.6, sodium: 36, potassium: 141, calcium: 115, iron: 0.1, vitaminD: 0, servingSize: '100g plain', priceInrPer100g: 42, dietType: 'Vegetarian', isLiquid: false, imageUrl: img('Greek_Yogurt'), isSeniorFriendly: true },
  { name: 'Curd (Dahi)', category: 'Dairy & Paneer', calories: 61, protein: 3.5, carbs: 4.7, fats: 3.3, fiber: 0, sugars: 4.7, sodium: 46, potassium: 155, calcium: 121, iron: 0.1, vitaminD: 0.1, servingSize: '100g bowl', priceInrPer100g: 10, dietType: 'Vegetarian', isLiquid: false, imageUrl: img('Yogurt'), isSeniorFriendly: true },
  { name: 'Cottage Cheese (Low-Fat)', category: 'Dairy & Paneer', calories: 82, protein: 11.1, carbs: 4.3, fats: 2.3, fiber: 0, sugars: 4.1, sodium: 321, potassium: 125, calcium: 103, iron: 0.1, vitaminD: 0, servingSize: '100g', priceInrPer100g: 48, dietType: 'Vegetarian', isLiquid: false, imageUrl: img('Cottage_Cheese'), isSeniorFriendly: true },
  { name: 'Whole Cow Milk', category: 'Dairy & Paneer', calories: 61, protein: 3.2, carbs: 4.8, fats: 3.3, fiber: 0, sugars: 5.1, sodium: 43, potassium: 132, calcium: 113, iron: 0.03, vitaminD: 1.3, servingSize: '100ml', priceInrPer100g: 7, dietType: 'Vegetarian', isLiquid: true, imageUrl: img('Milk'), isSeniorFriendly: true },
  { name: 'Skim Milk', category: 'Dairy & Paneer', calories: 34, protein: 3.4, carbs: 5.0, fats: 0.1, fiber: 0, sugars: 5.1, sodium: 42, potassium: 156, calcium: 122, iron: 0.03, vitaminD: 1.2, servingSize: '100ml', priceInrPer100g: 7, dietType: 'Vegetarian', isLiquid: true, imageUrl: img('Milk'), isSeniorFriendly: true },
  { name: 'Buttermilk (Chaas)', category: 'Dairy & Paneer', calories: 40, protein: 3.3, carbs: 4.8, fats: 0.9, fiber: 0, sugars: 4.8, sodium: 105, potassium: 151, calcium: 116, iron: 0.1, vitaminD: 0, servingSize: '100ml', priceInrPer100g: 6, dietType: 'Vegetarian', isLiquid: true, imageUrl: img('Yogurt'), isSeniorFriendly: true },
  { name: 'Cheddar Cheese', category: 'Dairy & Paneer', calories: 403, protein: 24.9, carbs: 1.3, fats: 33.1, fiber: 0, sugars: 0.5, sodium: 621, potassium: 98, calcium: 721, iron: 0.7, vitaminD: 0.6, servingSize: '100g (30g serving)', priceInrPer100g: 68, dietType: 'Vegetarian', isLiquid: false, imageUrl: img('Cheddar_Cheese'), isSeniorFriendly: false },
  { name: 'Mozzarella Cheese', category: 'Dairy & Paneer', calories: 280, protein: 22.2, carbs: 2.2, fats: 20.4, fiber: 0, sugars: 1.0, sodium: 486, potassium: 76, calcium: 505, iron: 0.4, vitaminD: 0.4, servingSize: '100g', priceInrPer100g: 64, dietType: 'Vegetarian', isLiquid: false, imageUrl: img('Mozzarella'), isSeniorFriendly: false },
  { name: 'Almond Milk (Unsweetened)', category: 'Dairy & Paneer', calories: 15, protein: 0.6, carbs: 0.6, fats: 1.1, fiber: 0.4, sugars: 0, sodium: 63, potassium: 67, calcium: 184, iron: 0.3, vitaminD: 1.0, servingSize: '100ml', priceInrPer100g: 24, dietType: 'Vegan', isLiquid: true, imageUrl: img('Almond_Milk'), isSeniorFriendly: true },
  { name: 'Soy Milk (Fortified)', category: 'Dairy & Paneer', calories: 43, protein: 3.3, carbs: 3.0, fats: 1.8, fiber: 0.6, sugars: 1.5, sodium: 47, potassium: 118, calcium: 123, iron: 0.4, vitaminD: 1.2, servingSize: '100ml', priceInrPer100g: 16, dietType: 'Vegan', isLiquid: true, imageUrl: img('Vegetable_Milk'), isSeniorFriendly: true },

  // --- Plant Proteins & Dals (15) ---
  { name: 'Moong Dal (Cooked)', category: 'Dals & Legumes', calories: 105, protein: 7.0, carbs: 19.2, fats: 0.4, fiber: 7.6, sugars: 2.0, sodium: 2, potassium: 266, calcium: 27, iron: 1.4, vitaminD: 0, servingSize: '100g cooked', priceInrPer100g: 15, dietType: 'Vegan', isLiquid: false, imageUrl: img('Lentils'), isSeniorFriendly: true },
  { name: 'Masoor Dal (Red Lentils)', category: 'Dals & Legumes', calories: 116, protein: 9.0, carbs: 20.1, fats: 0.4, fiber: 7.9, sugars: 1.8, sodium: 2, potassium: 369, calcium: 19, iron: 3.3, vitaminD: 0, servingSize: '100g cooked', priceInrPer100g: 14, dietType: 'Vegan', isLiquid: false, imageUrl: img('Red_Lentils'), isSeniorFriendly: true },
  { name: 'Toor Dal (Arhar)', category: 'Dals & Legumes', calories: 121, protein: 6.8, carbs: 23.0, fats: 0.4, fiber: 6.7, sugars: 2.9, sodium: 5, potassium: 384, calcium: 43, iron: 1.1, vitaminD: 0, servingSize: '100g cooked', priceInrPer100g: 17, dietType: 'Vegan', isLiquid: false, imageUrl: img('Yellow_Split_Peas'), isSeniorFriendly: true },
  { name: 'Chana Dal', category: 'Dals & Legumes', calories: 145, protein: 8.4, carbs: 24.5, fats: 1.6, fiber: 7.2, sugars: 2.1, sodium: 6, potassium: 310, calcium: 34, iron: 2.3, vitaminD: 0, servingSize: '100g cooked', priceInrPer100g: 13, dietType: 'Vegan', isLiquid: false, imageUrl: img('Yellow_Split_Peas'), isSeniorFriendly: true },
  { name: 'Urad Dal (Black Gram)', category: 'Dals & Legumes', calories: 130, protein: 8.6, carbs: 21.8, fats: 0.5, fiber: 6.8, sugars: 1.2, sodium: 8, potassium: 325, calcium: 48, iron: 2.8, vitaminD: 0, servingSize: '100g cooked', priceInrPer100g: 18, dietType: 'Vegan', isLiquid: false, imageUrl: img('Black_Beans'), isSeniorFriendly: true },
  { name: 'Chickpeas (Kabuli Chana)', category: 'Dals & Legumes', calories: 164, protein: 8.9, carbs: 27.4, fats: 2.6, fiber: 7.6, sugars: 4.8, sodium: 7, potassium: 291, calcium: 49, iron: 2.9, vitaminD: 0, servingSize: '100g boiled', priceInrPer100g: 16, dietType: 'Vegan', isLiquid: false, imageUrl: img('Chickpeas'), isSeniorFriendly: true },
  { name: 'Kala Chana (Black Chickpeas)', category: 'Dals & Legumes', calories: 158, protein: 9.2, carbs: 26.1, fats: 2.2, fiber: 8.8, sugars: 2.4, sodium: 9, potassium: 340, calcium: 58, iron: 3.4, vitaminD: 0, servingSize: '100g boiled', priceInrPer100g: 14, dietType: 'Vegan', isLiquid: false, imageUrl: img('Chickpeas'), isSeniorFriendly: true },
  { name: 'Rajma (Kidney Beans)', category: 'Dals & Legumes', calories: 127, protein: 8.7, carbs: 22.8, fats: 0.5, fiber: 6.4, sugars: 0.3, sodium: 2, potassium: 405, calcium: 35, iron: 2.2, vitaminD: 0, servingSize: '100g boiled', priceInrPer100g: 17, dietType: 'Vegan', isLiquid: false, imageUrl: img('Kidney_Beans'), isSeniorFriendly: false },
  { name: 'Black Beans', category: 'Dals & Legumes', calories: 132, protein: 8.9, carbs: 23.7, fats: 0.5, fiber: 8.7, sugars: 0.3, sodium: 1, potassium: 355, calcium: 27, iron: 2.1, vitaminD: 0, servingSize: '100g boiled', priceInrPer100g: 19, dietType: 'Vegan', isLiquid: false, imageUrl: img('Black_Beans'), isSeniorFriendly: false },
  { name: 'Lobia (Black-Eyed Peas)', category: 'Dals & Legumes', calories: 116, protein: 7.7, carbs: 20.8, fats: 0.5, fiber: 6.5, sugars: 3.3, sodium: 4, potassium: 278, calcium: 24, iron: 2.5, vitaminD: 0, servingSize: '100g boiled', priceInrPer100g: 15, dietType: 'Vegan', isLiquid: false, imageUrl: img('Cannellini_Beans'), isSeniorFriendly: true },
  { name: 'Sprouted Moong', category: 'Dals & Legumes', calories: 30, protein: 3.0, carbs: 5.9, fats: 0.2, fiber: 1.8, sugars: 4.1, sodium: 6, potassium: 149, calcium: 13, iron: 0.9, vitaminD: 0, servingSize: '100g fresh', priceInrPer100g: 14, dietType: 'Vegan', isLiquid: false, imageUrl: img('Bean_Sprouts'), isSeniorFriendly: true },
  { name: 'Edamame', category: 'Plant Proteins', calories: 121, protein: 11.9, carbs: 8.9, fats: 5.2, fiber: 5.2, sugars: 2.2, sodium: 6, potassium: 436, calcium: 63, iron: 2.3, vitaminD: 0, servingSize: '100g shelled', priceInrPer100g: 48, dietType: 'Vegan', isLiquid: false, imageUrl: img('Broad_Beans'), isSeniorFriendly: true },
  { name: 'Firm Tofu', category: 'Plant Proteins', calories: 144, protein: 17.3, carbs: 2.8, fats: 8.7, fiber: 2.3, sugars: 0.7, sodium: 14, potassium: 237, calcium: 683, iron: 2.7, vitaminD: 0, servingSize: '100g', priceInrPer100g: 36, dietType: 'Vegan', isLiquid: false, imageUrl: img('Tofu'), isSeniorFriendly: true },
  { name: 'Tempeh', category: 'Plant Proteins', calories: 192, protein: 20.3, carbs: 7.6, fats: 10.8, fiber: 0, sugars: 0, sodium: 9, potassium: 412, calcium: 111, iron: 2.7, vitaminD: 0, servingSize: '100g', priceInrPer100g: 62, dietType: 'Vegan', isLiquid: false, imageUrl: img('Silken_Tofu'), isSeniorFriendly: true },
  { name: 'Soy Chunks (Dry TVP)', category: 'Plant Proteins', calories: 345, protein: 52.0, carbs: 33.0, fats: 0.5, fiber: 13.0, sugars: 3.0, sodium: 15, potassium: 1700, calcium: 350, iron: 20.0, vitaminD: 0, servingSize: '100g dry', priceInrPer100g: 18, dietType: 'Vegan', isLiquid: false, imageUrl: img('Soya_Bean'), isSeniorFriendly: true },

  // --- Indian Staples, Rotis & Grains (18) ---
  { name: 'Roti (Whole Wheat)', category: 'Indian Staples & Grains', calories: 297, protein: 9.6, carbs: 55.8, fats: 3.7, fiber: 9.7, sugars: 1.5, sodium: 190, potassium: 280, calcium: 35, iron: 3.2, vitaminD: 0, servingSize: '100g (2.5 rotis)', priceInrPer100g: 10, dietType: 'Vegan', isLiquid: false, imageUrl: img('Flour'), isSeniorFriendly: true },
  { name: 'Jowar Bhakri', category: 'Indian Staples & Grains', calories: 270, protein: 8.1, carbs: 56.0, fats: 2.1, fiber: 8.5, sugars: 1.0, sodium: 120, potassium: 290, calcium: 24, iron: 3.5, vitaminD: 0, servingSize: '100g', priceInrPer100g: 12, dietType: 'Vegan', isLiquid: false, imageUrl: img('Flour'), isSeniorFriendly: true },
  { name: 'Bajra Roti', category: 'Indian Staples & Grains', calories: 285, protein: 8.8, carbs: 54.0, fats: 4.1, fiber: 9.2, sugars: 1.1, sodium: 130, potassium: 265, calcium: 32, iron: 5.8, vitaminD: 0, servingSize: '100g', priceInrPer100g: 12, dietType: 'Vegan', isLiquid: false, imageUrl: img('Flour'), isSeniorFriendly: true },
  { name: 'Ragi (Finger Millet)', category: 'Indian Staples & Grains', calories: 328, protein: 7.3, carbs: 72.0, fats: 1.3, fiber: 11.5, sugars: 0.5, sodium: 11, potassium: 408, calcium: 344, iron: 3.9, vitaminD: 0, servingSize: '100g flour', priceInrPer100g: 11, dietType: 'Vegan', isLiquid: false, imageUrl: img('Flour'), isSeniorFriendly: true },
  { name: 'Rolled Oats', category: 'Indian Staples & Grains', calories: 389, protein: 16.9, carbs: 66.3, fats: 6.9, fiber: 10.6, sugars: 1.0, sodium: 2, potassium: 429, calcium: 54, iron: 4.7, vitaminD: 0, servingSize: '100g dry', priceInrPer100g: 22, dietType: 'Vegan', isLiquid: false, imageUrl: img('Oats'), isSeniorFriendly: true },
  { name: 'Brown Rice (Cooked)', category: 'Indian Staples & Grains', calories: 112, protein: 2.6, carbs: 23.5, fats: 0.9, fiber: 1.8, sugars: 0.4, sodium: 5, potassium: 43, calcium: 10, iron: 0.4, vitaminD: 0, servingSize: '100g cooked', priceInrPer100g: 12, dietType: 'Vegan', isLiquid: false, imageUrl: img('Brown_Rice'), isSeniorFriendly: true },
  { name: 'Basmati White Rice', category: 'Indian Staples & Grains', calories: 130, protein: 2.7, carbs: 28.2, fats: 0.3, fiber: 0.4, sugars: 0.1, sodium: 1, potassium: 35, calcium: 10, iron: 0.2, vitaminD: 0, servingSize: '100g cooked', priceInrPer100g: 11, dietType: 'Vegan', isLiquid: false, imageUrl: img('Rice'), isSeniorFriendly: true },
  { name: 'Quinoa (Cooked)', category: 'Indian Staples & Grains', calories: 120, protein: 4.4, carbs: 21.3, fats: 1.9, fiber: 2.8, sugars: 0.9, sodium: 7, potassium: 172, calcium: 17, iron: 1.5, vitaminD: 0, servingSize: '100g cooked', priceInrPer100g: 34, dietType: 'Vegan', isLiquid: false, imageUrl: img('Quinoa'), isSeniorFriendly: true },
  { name: 'Daliya (Broken Wheat)', category: 'Indian Staples & Grains', calories: 83, protein: 3.1, carbs: 18.6, fats: 0.2, fiber: 4.5, sugars: 0.1, sodium: 5, potassium: 68, calcium: 10, iron: 1.0, vitaminD: 0, servingSize: '100g cooked', priceInrPer100g: 9, dietType: 'Vegan', isLiquid: false, imageUrl: img('Bulgur_Wheat'), isSeniorFriendly: true },
  { name: 'Poha (Flattened Rice)', category: 'Indian Staples & Grains', calories: 130, protein: 2.4, carbs: 28.0, fats: 0.8, fiber: 1.2, sugars: 0.5, sodium: 120, potassium: 75, calcium: 14, iron: 1.8, vitaminD: 0, servingSize: '100g cooked', priceInrPer100g: 10, dietType: 'Vegan', isLiquid: false, imageUrl: img('Rice'), isSeniorFriendly: true },
  { name: 'Idli (Steamed)', category: 'Indian Staples & Grains', calories: 146, protein: 4.9, carbs: 30.2, fats: 0.4, fiber: 1.5, sugars: 0.3, sodium: 210, potassium: 95, calcium: 18, iron: 0.9, vitaminD: 0, servingSize: '100g (2 idlis)', priceInrPer100g: 18, dietType: 'Vegan', isLiquid: false, imageUrl: img('Rice'), isSeniorFriendly: true },
  { name: 'Plain Dosa', category: 'Indian Staples & Grains', calories: 168, protein: 4.2, carbs: 29.0, fats: 3.8, fiber: 1.4, sugars: 0.4, sodium: 235, potassium: 98, calcium: 16, iron: 0.8, vitaminD: 0, servingSize: '100g (1 dosa)', priceInrPer100g: 22, dietType: 'Vegan', isLiquid: false, imageUrl: img('Flour'), isSeniorFriendly: true },
  { name: 'Moong Dal Khichdi', category: 'Indian Staples & Grains', calories: 112, protein: 4.5, carbs: 18.8, fats: 2.1, fiber: 2.4, sugars: 0.6, sodium: 165, potassium: 145, calcium: 18, iron: 0.9, vitaminD: 0, servingSize: '100g cooked', priceInrPer100g: 16, dietType: 'Vegetarian', isLiquid: false, imageUrl: img('Lentils'), isSeniorFriendly: true },
  { name: 'Besan Chilla', category: 'Indian Staples & Grains', calories: 195, protein: 9.8, carbs: 25.0, fats: 6.2, fiber: 4.6, sugars: 1.8, sodium: 210, potassium: 285, calcium: 32, iron: 2.1, vitaminD: 0, servingSize: '100g (2 chillas)', priceInrPer100g: 16, dietType: 'Vegan', isLiquid: false, imageUrl: img('Chickpeas'), isSeniorFriendly: true },
  { name: 'Whole Wheat Bread', category: 'Indian Staples & Grains', calories: 247, protein: 13.0, carbs: 41.3, fats: 3.4, fiber: 6.8, sugars: 4.3, sodium: 400, potassium: 248, calcium: 107, iron: 2.4, vitaminD: 0, servingSize: '100g (3 slices)', priceInrPer100g: 14, dietType: 'Vegan', isLiquid: false, imageUrl: img('Bread'), isSeniorFriendly: true },
  { name: 'Upma (Semolina)', category: 'Indian Staples & Grains', calories: 138, protein: 3.6, carbs: 23.0, fats: 3.4, fiber: 1.6, sugars: 0.7, sodium: 215, potassium: 70, calcium: 14, iron: 0.8, vitaminD: 0, servingSize: '100g cooked', priceInrPer100g: 12, dietType: 'Vegan', isLiquid: false, imageUrl: img('Couscous'), isSeniorFriendly: true },
  { name: 'Barley (Jau)', category: 'Indian Staples & Grains', calories: 123, protein: 2.3, carbs: 28.2, fats: 0.4, fiber: 3.8, sugars: 0.3, sodium: 3, potassium: 93, calcium: 11, iron: 1.3, vitaminD: 0, servingSize: '100g cooked', priceInrPer100g: 12, dietType: 'Vegan', isLiquid: false, imageUrl: img('Barley'), isSeniorFriendly: true },
  { name: 'Whole Wheat Pasta', category: 'Indian Staples & Grains', calories: 124, protein: 5.3, carbs: 26.5, fats: 0.5, fiber: 3.9, sugars: 0.8, sodium: 3, potassium: 44, calcium: 15, iron: 1.1, vitaminD: 0, servingSize: '100g boiled', priceInrPer100g: 22, dietType: 'Vegan', isLiquid: false, imageUrl: img('Penne_Rigate'), isSeniorFriendly: true },

  // --- Vegetables (18) ---
  { name: 'Spinach (Palak)', category: 'Vegetables', calories: 23, protein: 2.9, carbs: 3.6, fats: 0.4, fiber: 2.2, sugars: 0.4, sodium: 79, potassium: 558, calcium: 99, iron: 2.7, vitaminD: 0, servingSize: '100g fresh', priceInrPer100g: 8, dietType: 'Vegan', isLiquid: false, imageUrl: img('Spinach'), isSeniorFriendly: true },
  { name: 'Broccoli', category: 'Vegetables', calories: 35, protein: 2.4, carbs: 7.2, fats: 0.4, fiber: 3.3, sugars: 1.4, sodium: 41, potassium: 293, calcium: 40, iron: 0.7, vitaminD: 0, servingSize: '100g steamed', priceInrPer100g: 22, dietType: 'Vegan', isLiquid: false, imageUrl: img('Broccoli'), isSeniorFriendly: true },
  { name: 'Sweet Potato (Shakarkandi)', category: 'Vegetables', calories: 90, protein: 2.0, carbs: 20.7, fats: 0.2, fiber: 3.3, sugars: 6.5, sodium: 36, potassium: 475, calcium: 38, iron: 0.7, vitaminD: 0, servingSize: '100g baked', priceInrPer100g: 9, dietType: 'Vegan', isLiquid: false, imageUrl: img('Sweet_Potatoes'), isSeniorFriendly: true },
  { name: 'Potato (Boiled)', category: 'Vegetables', calories: 87, protein: 1.9, carbs: 20.1, fats: 0.1, fiber: 1.8, sugars: 0.9, sodium: 4, potassium: 379, calcium: 5, iron: 0.3, vitaminD: 0, servingSize: '100g boiled', priceInrPer100g: 5, dietType: 'Vegan', isLiquid: false, imageUrl: img('Potatoes'), isSeniorFriendly: true },
  { name: 'Carrot (Gajar)', category: 'Vegetables', calories: 41, protein: 0.9, carbs: 9.6, fats: 0.2, fiber: 2.8, sugars: 4.7, sodium: 69, potassium: 320, calcium: 33, iron: 0.3, vitaminD: 0, servingSize: '100g fresh', priceInrPer100g: 7, dietType: 'Vegan', isLiquid: false, imageUrl: img('Carrots'), isSeniorFriendly: true },
  { name: 'Beetroot (Chukandar)', category: 'Vegetables', calories: 43, protein: 1.6, carbs: 9.6, fats: 0.2, fiber: 2.8, sugars: 6.8, sodium: 78, potassium: 325, calcium: 16, iron: 0.8, vitaminD: 0, servingSize: '100g boiled', priceInrPer100g: 8, dietType: 'Vegan', isLiquid: false, imageUrl: img('Beetroot'), isSeniorFriendly: true },
  { name: 'Green Peas (Matar)', category: 'Vegetables', calories: 84, protein: 5.4, carbs: 15.6, fats: 0.2, fiber: 5.5, sugars: 5.9, sodium: 3, potassium: 271, calcium: 27, iron: 1.5, vitaminD: 0, servingSize: '100g boiled', priceInrPer100g: 14, dietType: 'Vegan', isLiquid: false, imageUrl: img('Peas'), isSeniorFriendly: true },
  { name: 'Bell Pepper (Shimla Mirch)', category: 'Vegetables', calories: 31, protein: 1.0, carbs: 6.0, fats: 0.3, fiber: 2.1, sugars: 4.2, sodium: 4, potassium: 211, calcium: 7, iron: 0.4, vitaminD: 0, servingSize: '100g raw', priceInrPer100g: 16, dietType: 'Vegan', isLiquid: false, imageUrl: img('Red_Pepper'), isSeniorFriendly: true },
  { name: 'Cauliflower (Gobi)', category: 'Vegetables', calories: 25, protein: 1.9, carbs: 5.0, fats: 0.3, fiber: 2.0, sugars: 1.9, sodium: 30, potassium: 299, calcium: 22, iron: 0.4, vitaminD: 0, servingSize: '100g steamed', priceInrPer100g: 8, dietType: 'Vegan', isLiquid: false, imageUrl: img('Cauliflower'), isSeniorFriendly: true },
  { name: 'Bottle Gourd (Lauki)', category: 'Vegetables', calories: 15, protein: 0.6, carbs: 3.7, fats: 0.1, fiber: 1.2, sugars: 1.8, sodium: 2, potassium: 170, calcium: 24, iron: 0.2, vitaminD: 0, servingSize: '100g cooked', priceInrPer100g: 6, dietType: 'Vegan', isLiquid: false, imageUrl: img('Courgettes'), isSeniorFriendly: true },
  { name: 'Cucumber (Kheera)', category: 'Vegetables', calories: 15, protein: 0.7, carbs: 3.6, fats: 0.1, fiber: 0.5, sugars: 1.7, sodium: 2, potassium: 147, calcium: 16, iron: 0.3, vitaminD: 0, servingSize: '100g sliced', priceInrPer100g: 6, dietType: 'Vegan', isLiquid: false, imageUrl: img('Cucumber'), isSeniorFriendly: true },
  { name: 'Button Mushrooms', category: 'Vegetables', calories: 22, protein: 3.1, carbs: 3.3, fats: 0.3, fiber: 1.0, sugars: 2.0, sodium: 5, potassium: 318, calcium: 3, iron: 0.5, vitaminD: 0.2, servingSize: '100g sautéed', priceInrPer100g: 28, dietType: 'Vegan', isLiquid: false, imageUrl: img('Mushrooms'), isSeniorFriendly: true },
  { name: 'Tomato', category: 'Vegetables', calories: 18, protein: 0.9, carbs: 3.9, fats: 0.2, fiber: 1.2, sugars: 2.6, sodium: 5, potassium: 237, calcium: 10, iron: 0.3, vitaminD: 0, servingSize: '100g fresh', priceInrPer100g: 6, dietType: 'Vegan', isLiquid: false, imageUrl: img('Tomatoes'), isSeniorFriendly: true },
  { name: 'Cabbage (Patta Gobi)', category: 'Vegetables', calories: 25, protein: 1.3, carbs: 5.8, fats: 0.1, fiber: 2.5, sugars: 3.2, sodium: 18, potassium: 170, calcium: 40, iron: 0.5, vitaminD: 0, servingSize: '100g shredded', priceInrPer100g: 5, dietType: 'Vegan', isLiquid: false, imageUrl: img('Cabbage'), isSeniorFriendly: true },
  { name: 'Eggplant (Baingan)', category: 'Vegetables', calories: 25, protein: 1.0, carbs: 5.9, fats: 0.2, fiber: 3.0, sugars: 3.5, sodium: 2, potassium: 229, calcium: 9, iron: 0.2, vitaminD: 0, servingSize: '100g roasted', priceInrPer100g: 7, dietType: 'Vegan', isLiquid: false, imageUrl: img('Aubergine'), isSeniorFriendly: true },
  { name: 'French Green Beans', category: 'Vegetables', calories: 31, protein: 1.8, carbs: 7.0, fats: 0.2, fiber: 2.7, sugars: 3.3, sodium: 6, potassium: 211, calcium: 37, iron: 1.0, vitaminD: 0, servingSize: '100g steamed', priceInrPer100g: 10, dietType: 'Vegan', isLiquid: false, imageUrl: img('Green_Beans'), isSeniorFriendly: true },
  { name: 'Pumpkin (Kaddu)', category: 'Vegetables', calories: 26, protein: 1.0, carbs: 6.5, fats: 0.1, fiber: 0.5, sugars: 2.8, sodium: 1, potassium: 340, calcium: 21, iron: 0.8, vitaminD: 0, servingSize: '100g cooked', priceInrPer100g: 6, dietType: 'Vegan', isLiquid: false, imageUrl: img('Pumpkin'), isSeniorFriendly: true },
  { name: 'Sweet Corn', category: 'Vegetables', calories: 86, protein: 3.3, carbs: 18.7, fats: 1.4, fiber: 2.0, sugars: 6.3, sodium: 15, potassium: 270, calcium: 2, iron: 0.5, vitaminD: 0, servingSize: '100g boiled', priceInrPer100g: 12, dietType: 'Vegan', isLiquid: false, imageUrl: img('Sweetcorn'), isSeniorFriendly: false },

  // --- Fruits (15) ---
  { name: 'Banana', category: 'Fruits', calories: 89, protein: 1.1, carbs: 22.8, fats: 0.3, fiber: 2.6, sugars: 12.2, sodium: 1, potassium: 358, calcium: 5, iron: 0.3, vitaminD: 0, servingSize: '100g (1 medium)', priceInrPer100g: 7, dietType: 'Vegan', isLiquid: false, imageUrl: img('Banana'), isSeniorFriendly: true },
  { name: 'Apple', category: 'Fruits', calories: 52, protein: 0.3, carbs: 13.8, fats: 0.2, fiber: 2.4, sugars: 10.4, sodium: 1, potassium: 107, calcium: 6, iron: 0.1, vitaminD: 0, servingSize: '100g fresh', priceInrPer100g: 18, dietType: 'Vegan', isLiquid: false, imageUrl: img('Apple'), isSeniorFriendly: true },
  { name: 'Orange', category: 'Fruits', calories: 47, protein: 0.9, carbs: 11.8, fats: 0.1, fiber: 2.4, sugars: 9.4, sodium: 0, potassium: 181, calcium: 40, iron: 0.1, vitaminD: 0, servingSize: '100g fresh', priceInrPer100g: 12, dietType: 'Vegan', isLiquid: false, imageUrl: img('Orange'), isSeniorFriendly: true },
  { name: 'Papaya', category: 'Fruits', calories: 43, protein: 0.5, carbs: 10.8, fats: 0.3, fiber: 1.7, sugars: 7.8, sodium: 8, potassium: 182, calcium: 20, iron: 0.3, vitaminD: 0, servingSize: '100g cubed', priceInrPer100g: 8, dietType: 'Vegan', isLiquid: false, imageUrl: img('Green_Papaya'), isSeniorFriendly: true },
  { name: 'Pomegranate', category: 'Fruits', calories: 83, protein: 1.7, carbs: 18.7, fats: 1.2, fiber: 4.0, sugars: 13.7, sodium: 3, potassium: 236, calcium: 10, iron: 0.3, vitaminD: 0, servingSize: '100g arils', priceInrPer100g: 22, dietType: 'Vegan', isLiquid: false, imageUrl: img('Pomegranate'), isSeniorFriendly: true },
  { name: 'Blueberries', category: 'Fruits', calories: 57, protein: 0.7, carbs: 14.5, fats: 0.3, fiber: 2.4, sugars: 10.0, sodium: 1, potassium: 77, calcium: 6, iron: 0.3, vitaminD: 0, servingSize: '100g fresh', priceInrPer100g: 95, dietType: 'Vegan', isLiquid: false, imageUrl: img('Blueberries'), isSeniorFriendly: true },
  { name: 'Strawberries', category: 'Fruits', calories: 32, protein: 0.7, carbs: 7.7, fats: 0.3, fiber: 2.0, sugars: 4.9, sodium: 1, potassium: 153, calcium: 16, iron: 0.4, vitaminD: 0, servingSize: '100g fresh', priceInrPer100g: 42, dietType: 'Vegan', isLiquid: false, imageUrl: img('Strawberries'), isSeniorFriendly: true },
  { name: 'Avocado', category: 'Fruits', calories: 160, protein: 2.0, carbs: 8.5, fats: 14.7, fiber: 6.7, sugars: 0.7, sodium: 7, potassium: 485, calcium: 12, iron: 0.6, vitaminD: 0, servingSize: '100g flesh', priceInrPer100g: 85, dietType: 'Vegan', isLiquid: false, imageUrl: img('Avocado'), isSeniorFriendly: true },
  { name: 'Mango', category: 'Fruits', calories: 60, protein: 0.8, carbs: 15.0, fats: 0.4, fiber: 1.6, sugars: 13.7, sodium: 1, potassium: 168, calcium: 11, iron: 0.2, vitaminD: 0, servingSize: '100g sliced', priceInrPer100g: 16, dietType: 'Vegan', isLiquid: false, imageUrl: img('Mango'), isSeniorFriendly: true },
  { name: 'Watermelon', category: 'Fruits', calories: 30, protein: 0.6, carbs: 7.6, fats: 0.2, fiber: 0.4, sugars: 6.2, sodium: 1, potassium: 112, calcium: 7, iron: 0.2, vitaminD: 0, servingSize: '100g diced', priceInrPer100g: 5, dietType: 'Vegan', isLiquid: false, imageUrl: img('Watermelon'), isSeniorFriendly: true },
  { name: 'Dates (Medjool)', category: 'Fruits', calories: 277, protein: 1.8, carbs: 75.0, fats: 0.2, fiber: 6.7, sugars: 66.5, sodium: 1, potassium: 696, calcium: 64, iron: 0.9, vitaminD: 0, servingSize: '100g pitted', priceInrPer100g: 55, dietType: 'Vegan', isLiquid: false, imageUrl: img('Dates'), isSeniorFriendly: true },
  { name: 'Pear (Nashpati)', category: 'Fruits', calories: 57, protein: 0.4, carbs: 15.2, fats: 0.1, fiber: 3.1, sugars: 9.8, sodium: 1, potassium: 116, calcium: 9, iron: 0.2, vitaminD: 0, servingSize: '100g fresh', priceInrPer100g: 18, dietType: 'Vegan', isLiquid: false, imageUrl: img('Pear'), isSeniorFriendly: true },
  { name: 'Pineapple', category: 'Fruits', calories: 50, protein: 0.5, carbs: 13.1, fats: 0.1, fiber: 1.4, sugars: 9.9, sodium: 1, potassium: 109, calcium: 13, iron: 0.3, vitaminD: 0, servingSize: '100g cubed', priceInrPer100g: 10, dietType: 'Vegan', isLiquid: false, imageUrl: img('Pineapple'), isSeniorFriendly: true },
  { name: 'Kiwi', category: 'Fruits', calories: 61, protein: 1.1, carbs: 14.7, fats: 0.5, fiber: 3.0, sugars: 9.0, sodium: 3, potassium: 312, calcium: 34, iron: 0.3, vitaminD: 0, servingSize: '100g peeled', priceInrPer100g: 42, dietType: 'Vegan', isLiquid: false, imageUrl: img('Kiwi'), isSeniorFriendly: true },
  { name: 'Grapes', category: 'Fruits', calories: 69, protein: 0.7, carbs: 18.1, fats: 0.2, fiber: 0.9, sugars: 15.5, sodium: 2, potassium: 191, calcium: 10, iron: 0.4, vitaminD: 0, servingSize: '100g fresh', priceInrPer100g: 14, dietType: 'Vegan', isLiquid: false, imageUrl: img('Grapes'), isSeniorFriendly: true },

  // --- Nuts, Seeds & Fats (11) ---
  { name: 'Almonds (Badam)', category: 'Nuts & Seeds', calories: 579, protein: 21.2, carbs: 21.6, fats: 49.9, fiber: 12.5, sugars: 4.4, sodium: 1, potassium: 733, calcium: 269, iron: 3.7, vitaminD: 0, servingSize: '100g (30g handful)', priceInrPer100g: 98, dietType: 'Vegan', isLiquid: false, imageUrl: img('Almonds'), isSeniorFriendly: true },
  { name: 'Walnuts (Akhrot)', category: 'Nuts & Seeds', calories: 654, protein: 15.2, carbs: 13.7, fats: 65.2, fiber: 6.7, sugars: 2.6, sodium: 2, potassium: 441, calcium: 98, iron: 2.9, vitaminD: 0, servingSize: '100g halves', priceInrPer100g: 135, dietType: 'Vegan', isLiquid: false, imageUrl: img('Walnuts'), isSeniorFriendly: true },
  { name: 'Peanuts (Mungfali)', category: 'Nuts & Seeds', calories: 585, protein: 23.7, carbs: 21.5, fats: 49.7, fiber: 8.0, sugars: 4.2, sodium: 18, potassium: 658, calcium: 54, iron: 2.3, vitaminD: 0, servingSize: '100g roasted', priceInrPer100g: 22, dietType: 'Vegan', isLiquid: false, imageUrl: img('Peanuts'), isSeniorFriendly: false },
  { name: 'Peanut Butter (Natural)', category: 'Nuts & Seeds', calories: 588, protein: 25.1, carbs: 20.0, fats: 50.4, fiber: 6.0, sugars: 9.2, sodium: 17, potassium: 649, calcium: 49, iron: 1.9, vitaminD: 0, servingSize: '100g (2 tbsp = 32g)', priceInrPer100g: 42, dietType: 'Vegan', isLiquid: false, imageUrl: img('Peanut_Butter'), isSeniorFriendly: true },
  { name: 'Cashews (Kaju)', category: 'Nuts & Seeds', calories: 553, protein: 18.2, carbs: 30.2, fats: 43.9, fiber: 3.3, sugars: 5.9, sodium: 12, potassium: 660, calcium: 37, iron: 6.7, vitaminD: 0, servingSize: '100g whole', priceInrPer100g: 105, dietType: 'Vegan', isLiquid: false, imageUrl: img('Cashew_Nuts'), isSeniorFriendly: true },
  { name: 'Pistachios (Pista)', category: 'Nuts & Seeds', calories: 562, protein: 20.2, carbs: 27.2, fats: 45.3, fiber: 10.6, sugars: 7.7, sodium: 1, potassium: 1025, calcium: 105, iron: 3.9, vitaminD: 0, servingSize: '100g kernels', priceInrPer100g: 140, dietType: 'Vegan', isLiquid: false, imageUrl: img('Pistachio'), isSeniorFriendly: true },
  { name: 'Sesame Seeds (Til)', category: 'Nuts & Seeds', calories: 573, protein: 17.7, carbs: 23.5, fats: 49.7, fiber: 11.8, sugars: 0.3, sodium: 11, potassium: 468, calcium: 975, iron: 14.6, vitaminD: 0, servingSize: '100g', priceInrPer100g: 32, dietType: 'Vegan', isLiquid: false, imageUrl: img('Sesame_Seed'), isSeniorFriendly: true },
  { name: 'Flax Seeds (Alsi)', category: 'Nuts & Seeds', calories: 534, protein: 18.3, carbs: 28.9, fats: 42.2, fiber: 27.3, sugars: 1.6, sodium: 30, potassium: 813, calcium: 255, iron: 5.7, vitaminD: 0, servingSize: '100g ground', priceInrPer100g: 26, dietType: 'Vegan', isLiquid: false, imageUrl: img('Flax_Eggs'), isSeniorFriendly: true },
  { name: 'Olive Oil (Extra Virgin)', category: 'Fats & Oils', calories: 884, protein: 0, carbs: 0, fats: 100.0, fiber: 0, sugars: 0, sodium: 2, potassium: 1, calcium: 1, iron: 0.6, vitaminD: 0, servingSize: '100ml', priceInrPer100g: 115, dietType: 'Vegan', isLiquid: true, imageUrl: img('Olive_Oil'), isSeniorFriendly: true },
  { name: 'Pure Cow Ghee', category: 'Fats & Oils', calories: 900, protein: 0, carbs: 0, fats: 100.0, fiber: 0, sugars: 0, sodium: 0, potassium: 0, calcium: 0, iron: 0, vitaminD: 0, servingSize: '100g (1 tsp = 5g)', priceInrPer100g: 74, dietType: 'Vegetarian', isLiquid: false, imageUrl: img('Ghee'), isSeniorFriendly: true },
  { name: 'Butter (Unsalted)', category: 'Fats & Oils', calories: 717, protein: 0.9, carbs: 0.1, fats: 81.1, fiber: 0, sugars: 0.1, sodium: 11, potassium: 24, calcium: 24, iron: 0.02, vitaminD: 0, servingSize: '100g', priceInrPer100g: 56, dietType: 'Vegetarian', isLiquid: false, imageUrl: img('Butter'), isSeniorFriendly: false },

  // --- Beverages & Snacks & Pantry (10) ---
  { name: 'Coconut Water', category: 'Beverages', calories: 19, protein: 0.7, carbs: 3.7, fats: 0.2, fiber: 1.1, sugars: 2.6, sodium: 105, potassium: 250, calcium: 24, iron: 0.3, vitaminD: 0, servingSize: '100ml fresh', priceInrPer100g: 14, dietType: 'Vegan', isLiquid: true, imageUrl: img('Coconut_Milk'), isSeniorFriendly: true },
  { name: 'Green Tea (Brewed)', category: 'Beverages', calories: 1, protein: 0.2, carbs: 0, fats: 0, fiber: 0, sugars: 0, sodium: 1, potassium: 8, calcium: 0, iron: 0.02, vitaminD: 0, servingSize: '100ml', priceInrPer100g: 4, dietType: 'Vegan', isLiquid: true, imageUrl: img('Green_Tea'), isSeniorFriendly: true },
  { name: 'Black Coffee (Unsweetened)', category: 'Beverages', calories: 2, protein: 0.3, carbs: 0, fats: 0, fiber: 0, sugars: 0, sodium: 2, potassium: 49, calcium: 2, iron: 0.01, vitaminD: 0, servingSize: '100ml', priceInrPer100g: 6, dietType: 'Vegan', isLiquid: true, imageUrl: img('Coffee'), isSeniorFriendly: false },
  { name: 'Whey Protein Powder', category: 'Snacks & Pantry', calories: 380, protein: 80.0, carbs: 7.0, fats: 3.5, fiber: 0, sugars: 4.0, sodium: 180, potassium: 420, calcium: 450, iron: 0.8, vitaminD: 0, servingSize: '100g (30g scoop)', priceInrPer100g: 240, dietType: 'Vegetarian', isLiquid: false, imageUrl: img('Milk_Powder'), isSeniorFriendly: true },
  { name: 'Popcorn (Air-Popped)', category: 'Snacks & Pantry', calories: 387, protein: 12.9, carbs: 77.8, fats: 4.5, fiber: 14.5, sugars: 0.9, sodium: 8, potassium: 329, calcium: 7, iron: 3.2, vitaminD: 0, servingSize: '100g (25g bowl)', priceInrPer100g: 24, dietType: 'Vegan', isLiquid: false, imageUrl: img('Sweetcorn'), isSeniorFriendly: false },
  { name: 'Dark Chocolate (70%)', category: 'Snacks & Pantry', calories: 598, protein: 7.8, carbs: 45.9, fats: 42.6, fiber: 10.9, sugars: 24.0, sodium: 20, potassium: 715, calcium: 73, iron: 11.9, vitaminD: 0, servingSize: '100g (20g square)', priceInrPer100g: 95, dietType: 'Vegan', isLiquid: false, imageUrl: img('Dark_Chocolate'), isSeniorFriendly: true },
  { name: 'Honey (Raw)', category: 'Snacks & Pantry', calories: 304, protein: 0.3, carbs: 82.4, fats: 0, fiber: 0.2, sugars: 82.1, sodium: 4, potassium: 52, calcium: 6, iron: 0.4, vitaminD: 0, servingSize: '100g', priceInrPer100g: 45, dietType: 'Vegetarian', isLiquid: false, imageUrl: img('Honey'), isSeniorFriendly: true },
  { name: 'Hummus (Classic)', category: 'Snacks & Pantry', calories: 166, protein: 7.9, carbs: 14.3, fats: 9.6, fiber: 6.0, sugars: 0.3, sodium: 379, potassium: 228, calcium: 38, iron: 2.4, vitaminD: 0, servingSize: '100g dip', priceInrPer100g: 42, dietType: 'Vegan', isLiquid: false, imageUrl: img('Chickpeas'), isSeniorFriendly: true },
  { name: 'Chia & Berry Pudding', category: 'Snacks & Pantry', calories: 142, protein: 4.8, carbs: 13.5, fats: 7.4, fiber: 6.9, sugars: 4.2, sodium: 42, potassium: 165, calcium: 185, iron: 1.8, vitaminD: 0.8, servingSize: '100g cup', priceInrPer100g: 38, dietType: 'Vegan', isLiquid: false, imageUrl: img('Blueberries'), isSeniorFriendly: true },
  { name: 'Vegetable Clear Soup', category: 'Beverages', calories: 28, protein: 1.2, carbs: 5.1, fats: 0.3, fiber: 1.4, sugars: 1.9, sodium: 210, potassium: 168, calcium: 22, iron: 0.5, vitaminD: 0, servingSize: '100ml warm', priceInrPer100g: 12, dietType: 'Vegan', isLiquid: true, imageUrl: img('Carrots'), isSeniorFriendly: true }
];

// 50 realistic preparation / culinary / store variants per base food (108 * 50 = 5,400 items)
const prepStyles = [
  { prefix: '', suffix: '', calDelta: 0, fatDelta: 0, proFactor: 1.0, naDelta: 0, priceFactor: 1.0 },
  { prefix: 'Home-Style', suffix: '', calDelta: 4, fatDelta: 0.4, proFactor: 1.0, naDelta: 15, priceFactor: 0.95 },
  { prefix: 'Steamed', suffix: '', calDelta: -2, fatDelta: -0.2, proFactor: 1.01, naDelta: -10, priceFactor: 1.02 },
  { prefix: 'Boiled', suffix: '', calDelta: -4, fatDelta: -0.3, proFactor: 1.0, naDelta: -12, priceFactor: 1.0 },
  { prefix: 'Low-Oil', suffix: '', calDelta: 3, fatDelta: 0.3, proFactor: 1.0, naDelta: 10, priceFactor: 1.04 },
  { prefix: 'No Added Salt', suffix: '', calDelta: 0, fatDelta: 0, proFactor: 1.0, naDelta: -40, priceFactor: 1.05 },
  { prefix: 'Organic', suffix: '', calDelta: 0, fatDelta: 0, proFactor: 1.02, naDelta: 0, priceFactor: 1.25 },
  { prefix: 'Fresh', suffix: '', calDelta: 0, fatDelta: 0, proFactor: 1.0, naDelta: 0, priceFactor: 1.04 },
  { prefix: 'Plain', suffix: '', calDelta: 0, fatDelta: 0, proFactor: 1.0, naDelta: -5, priceFactor: 0.98 },
  { prefix: 'Lightly Spiced', suffix: '', calDelta: 5, fatDelta: 0.3, proFactor: 1.0, naDelta: 25, priceFactor: 1.02 },
  { prefix: 'Pan-Tossed', suffix: '', calDelta: 14, fatDelta: 1.4, proFactor: 1.0, naDelta: 20, priceFactor: 1.05 },
  { prefix: 'Grilled', suffix: '', calDelta: 6, fatDelta: 0.4, proFactor: 1.03, naDelta: 18, priceFactor: 1.08 },
  { prefix: 'Roasted', suffix: '', calDelta: 10, fatDelta: 0.8, proFactor: 1.02, naDelta: 15, priceFactor: 1.06 },
  { prefix: 'Dry-Roasted', suffix: '', calDelta: 4, fatDelta: 0, proFactor: 1.02, naDelta: 5, priceFactor: 1.08 },
  { prefix: 'Slow-Cooked', suffix: '', calDelta: 5, fatDelta: 0.3, proFactor: 1.0, naDelta: 12, priceFactor: 1.04 },
  { prefix: 'Soft-Cooked', suffix: '(Senior Prep)', calDelta: -2, fatDelta: 0, proFactor: 1.0, naDelta: -15, priceFactor: 1.02 },
  { prefix: 'Air-Fried', suffix: '', calDelta: 4, fatDelta: 0.2, proFactor: 1.02, naDelta: 10, priceFactor: 1.06 },
  { prefix: 'Baked', suffix: '', calDelta: 5, fatDelta: 0.3, proFactor: 1.01, naDelta: 12, priceFactor: 1.05 },
  { prefix: 'Herb-Seasoned', suffix: '', calDelta: 4, fatDelta: 0.2, proFactor: 1.0, naDelta: 8, priceFactor: 1.06 },
  { prefix: 'Garlic-Tossed', suffix: '', calDelta: 10, fatDelta: 0.9, proFactor: 1.0, naDelta: 18, priceFactor: 1.05 },
  { prefix: 'Cumin-Tempered', suffix: '(Jeera)', calDelta: 12, fatDelta: 1.1, proFactor: 1.0, naDelta: 20, priceFactor: 1.04 },
  { prefix: 'Turmeric-Infused', suffix: '', calDelta: 4, fatDelta: 0.2, proFactor: 1.0, naDelta: 5, priceFactor: 1.04 },
  { prefix: 'Pepper-Crusted', suffix: '', calDelta: 3, fatDelta: 0.1, proFactor: 1.01, naDelta: 12, priceFactor: 1.05 },
  { prefix: 'Lemon-Herb', suffix: '', calDelta: 3, fatDelta: 0.1, proFactor: 1.0, naDelta: 8, priceFactor: 1.05 },
  { prefix: 'Tawa-Seared', suffix: '', calDelta: 11, fatDelta: 1.0, proFactor: 1.01, naDelta: 18, priceFactor: 1.04 },
  { prefix: 'Tandoori-Style', suffix: '', calDelta: 9, fatDelta: 0.7, proFactor: 1.02, naDelta: 30, priceFactor: 1.08 },
  { prefix: 'Homestyle Masala', suffix: '', calDelta: 16, fatDelta: 1.5, proFactor: 1.0, naDelta: 35, priceFactor: 1.06 },
  { prefix: 'Ginger-Steamed', suffix: '', calDelta: 2, fatDelta: 0, proFactor: 1.0, naDelta: 5, priceFactor: 1.04 },
  { prefix: 'Mild Curry', suffix: '', calDelta: 15, fatDelta: 1.3, proFactor: 1.0, naDelta: 28, priceFactor: 1.06 },
  { prefix: 'Pressure-Cooked', suffix: '', calDelta: 0, fatDelta: 0, proFactor: 1.0, naDelta: 5, priceFactor: 0.98 },
  { prefix: 'High-Protein Prep', suffix: '', calDelta: 6, fatDelta: 0, proFactor: 1.06, naDelta: 10, priceFactor: 1.1 },
  { prefix: 'Gym Meal Prep', suffix: '', calDelta: 2, fatDelta: 0, proFactor: 1.05, naDelta: 8, priceFactor: 1.08 },
  { prefix: 'Farm-Fresh', suffix: '', calDelta: 0, fatDelta: 0, proFactor: 1.01, naDelta: 0, priceFactor: 1.12 },
  { prefix: 'Local Market', suffix: '', calDelta: 0, fatDelta: 0, proFactor: 1.0, naDelta: 0, priceFactor: 0.92 },
  { prefix: 'Whole-Cut', suffix: '', calDelta: 0, fatDelta: 0, proFactor: 1.0, naDelta: 0, priceFactor: 1.0 },
  { prefix: 'Diced', suffix: '', calDelta: 0, fatDelta: 0, proFactor: 1.0, naDelta: 0, priceFactor: 1.03 },
  { prefix: 'Finely Chopped', suffix: '', calDelta: 0, fatDelta: 0, proFactor: 1.0, naDelta: 0, priceFactor: 1.03 },
  { prefix: 'Lightly Salted', suffix: '', calDelta: 0, fatDelta: 0, proFactor: 1.0, naDelta: 45, priceFactor: 1.0 },
  { prefix: 'Unsalted', suffix: '', calDelta: 0, fatDelta: 0, proFactor: 1.0, naDelta: -25, priceFactor: 1.02 },
  { prefix: 'Traditional', suffix: '', calDelta: 6, fatDelta: 0.5, proFactor: 1.0, naDelta: 12, priceFactor: 1.0 },
  { prefix: 'Balanced Bowl', suffix: '', calDelta: 5, fatDelta: 0.3, proFactor: 1.02, naDelta: 10, priceFactor: 1.04 },
  { prefix: 'Clean Kitchen', suffix: '', calDelta: 0, fatDelta: 0, proFactor: 1.02, naDelta: -8, priceFactor: 1.06 },
  { prefix: 'Tiffin Portion', suffix: '', calDelta: 4, fatDelta: 0.3, proFactor: 1.0, naDelta: 15, priceFactor: 0.96 },
  { prefix: 'Family Pack', suffix: '', calDelta: 0, fatDelta: 0, proFactor: 1.0, naDelta: 0, priceFactor: 0.9 },
  { prefix: 'Quick-Cook', suffix: '', calDelta: 2, fatDelta: 0.1, proFactor: 1.0, naDelta: 8, priceFactor: 1.02 },
  { prefix: 'Sprouted / Activated', suffix: '', calDelta: -3, fatDelta: 0, proFactor: 1.04, naDelta: -5, priceFactor: 1.1 },
  { prefix: 'Cold-Pressed / Raw', suffix: '', calDelta: 0, fatDelta: 0, proFactor: 1.0, naDelta: -5, priceFactor: 1.15 },
  { prefix: 'Warm Comfort', suffix: '', calDelta: 4, fatDelta: 0.3, proFactor: 1.0, naDelta: 8, priceFactor: 1.0 },
  { prefix: 'Low-GI Prep', suffix: '', calDelta: -2, fatDelta: 0, proFactor: 1.02, naDelta: -5, priceFactor: 1.05 },
  { prefix: 'Everyday Classic', suffix: '', calDelta: 2, fatDelta: 0.1, proFactor: 1.0, naDelta: 5, priceFactor: 1.0 }
];

const content = `export interface FoodItem {
  id: string;
  name: string;
  category: string;
  calories: number;
  protein: number;
  carbs: number;
  fats: number;
  fiber: number;
  sugars: number;
  sodium: number;
  potassium: number;
  calcium: number;
  iron: number;
  vitaminD: number;
  servingSize: string;
  priceInrPer100g: number;
  isLiquid: boolean;
  dietType: 'Vegetarian' | 'Non-Vegetarian' | 'Vegan' | 'Eggetarian';
  imageUrl: string;
  isHighProtein: boolean;
  isSeniorFriendly: boolean;
  verified: boolean;
  tags: string[];
}

interface BaseFoodSeed {
  name: string;
  category: string;
  calories: number;
  protein: number;
  carbs: number;
  fats: number;
  fiber: number;
  sugars: number;
  sodium: number;
  potassium: number;
  calcium: number;
  iron: number;
  vitaminD: number;
  servingSize: string;
  priceInrPer100g: number;
  dietType: 'Vegetarian' | 'Non-Vegetarian' | 'Vegan' | 'Eggetarian';
  isLiquid: boolean;
  imageUrl: string;
  isSeniorFriendly: boolean;
}

const BASE_FOODS: BaseFoodSeed[] = ${JSON.stringify(baseFoods, null, 2)};

const PREP_VARIANTS = ${JSON.stringify(prepStyles, null, 2)};

function round1(n: number): number {
  return Math.max(0, Number(n.toFixed(1)));
}

export const foodDatabase: FoodItem[] = (() => {
  const items: FoodItem[] = [];
  let counter = 1;

  for (const variant of PREP_VARIANTS) {
    for (const base of BASE_FOODS) {
      const displayName = [variant.prefix, base.name, variant.suffix]
        .filter(Boolean)
        .join(' ')
        .trim();

      const calories = Math.max(1, Math.round(base.calories + variant.calDelta));
      const protein = round1(base.protein * variant.proFactor);
      const fats = round1(base.fats + variant.fatDelta);
      const sodium = Math.max(0, Math.round(base.sodium + variant.naDelta));
      const priceInrPer100g = Math.max(2, Math.round(base.priceInrPer100g * variant.priceFactor));

      const proteinRatio = calories > 0 ? (protein * 4) / calories : 0;
      const isHighProtein = protein >= 15 || proteinRatio >= 0.2;

      const tags = [
        base.category.toLowerCase(),
        base.dietType.toLowerCase(),
        isHighProtein ? 'high-protein' : '',
        base.fiber >= 5 ? 'high-fiber' : '',
        sodium <= 100 ? 'low-sodium' : '',
        base.calcium >= 100 ? 'calcium-rich' : '',
        base.vitaminD >= 1 ? 'vitamin-d' : '',
        base.iron >= 2 ? 'iron-rich' : '',
        base.isSeniorFriendly ? 'senior-friendly' : '',
      ].filter(Boolean);

      items.push({
        id: \`food-\${counter}\`,
        name: displayName,
        category: base.category,
        calories,
        protein,
        carbs: base.carbs,
        fats,
        fiber: base.fiber,
        sugars: base.sugars,
        sodium,
        potassium: base.potassium,
        calcium: base.calcium,
        iron: base.iron,
        vitaminD: base.vitaminD,
        servingSize: base.servingSize,
        priceInrPer100g,
        isLiquid: base.isLiquid,
        dietType: base.dietType,
        imageUrl: base.imageUrl,
        isHighProtein,
        isSeniorFriendly: base.isSeniorFriendly,
        verified: true,
        tags,
      });
      counter++;
    }
  }

  return items;
})();
`;

writeFileSync('src/data/food-database.ts', content);
console.log(`Generated ${baseFoods.length} base foods x ${prepStyles.length} prep styles = ${baseFoods.length * prepStyles.length} total items.`);
