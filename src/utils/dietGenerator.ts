import { UserProfile } from '../hooks/useAuth';
import { calculateTargets } from './calculations';
import { mealDatabase } from '../data/meal-database';

export interface Meal {
  id: string;
  name: string;
  type: 'breakfast' | 'lunch' | 'dinner' | 'snack';
  calories: number;
  protein: number;
  carbs: number;
  fats: number;
  ingredients: string[];
  servingSize: string;
}

export interface DietPlan {
  id: string;
  goal: string;
  targetCalories: number;
  targetProtein: number;
  targetCarbs: number;
  targetFats: number;
  meals: {
    breakfast: Meal[];
    lunch: Meal[];
    dinner: Meal[];
    snack: Meal[];
  };
  groceryList: string[];
  createdAt: string;
}

export const generateDynamicPlan = (user: UserProfile): DietPlan => {
  if (!user) {
    throw new Error('Metabolic engine requires active biometric signature.');
  }
  const targets = calculateTargets(user);
  
  // Filter meals by type
  const breakfasts = mealDatabase.filter(m => m.type === 'breakfast');
  const lunches = mealDatabase.filter(m => m.type === 'lunch');
  const dinners = mealDatabase.filter(m => m.type === 'dinner');
  const snacks = mealDatabase.filter(m => m.type === 'snack');

  // Randomization engine
  const getRandomMeal = (mealArray: any[]) => mealArray[Math.floor(Math.random() * mealArray.length)];

  // Pick primary meals
  const selectedBreakfast = getRandomMeal(breakfasts);
  const selectedLunch = getRandomMeal(lunches);
  const selectedDinner = getRandomMeal(dinners);
  
  // Pick 2-3 snacks based on goal
  const numSnacks = user.goal === 'Muscle gain' || user.goal === 'Weight gain' ? 3 : 2;
  const selectedSnacks = [];
  for (let i = 0; i < numSnacks; i++) {
    selectedSnacks.push(getRandomMeal(snacks));
  }

  // Generate Grocery List
  const allIngredients = [
    ...selectedBreakfast.ingredients,
    ...selectedLunch.ingredients,
    ...selectedDinner.ingredients,
    ...selectedSnacks.flatMap(s => s.ingredients)
  ];
  
  const groceryList = Array.from(new Set(allIngredients));

  return {
    id: `plan-${Date.now()}`,
    goal: user.goal || 'General wellness',
    targetCalories: targets.calories,
    targetProtein: targets.protein,
    targetCarbs: targets.carbs,
    targetFats: targets.fats,
    meals: {
      breakfast: [selectedBreakfast],
      lunch: [selectedLunch],
      dinner: [selectedDinner],
      snack: selectedSnacks
    },
    groceryList,
    createdAt: new Date().toISOString()
  };
};
