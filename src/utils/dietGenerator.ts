import { UserProfile } from '../hooks/useAuth';
import {
  calculateTargets,
  calculateSeniorTargets,
  NutritionTargets,
  SeniorProfileInput,
} from './calculations';
import { mealDatabase, MealDietType, MealEntry } from '../data/meal-database';

export interface Meal {
  id: string;
  name: string;
  type: 'breakfast' | 'lunch' | 'dinner' | 'snack';
  calories: number;
  protein: number;
  carbs: number;
  fats: number;
  fiber?: number;
  sodium?: number;
  calcium?: number;
  vitaminD?: number;
  ingredients: string[];
  servingSize: string;
  dietType?: MealDietType;
  allergens?: string[];
  tags?: string[];
}

export interface TargetMatchSummary {
  plannedCalories: number;
  plannedProtein: number;
  plannedCarbs: number;
  plannedFats: number;
  calorieDiff: number;
  proteinDiff: number;
  calorieMatchPct: number;
  proteinMatchPct: number;
}

export interface DietPlan {
  id: string;
  goal: string;
  targetCalories: number;
  targetProtein: number;
  targetCarbs: number;
  targetFats: number;
  targetWater?: number;
  targetFiber?: number;
  recommendationSummary?: string;
  rationaleTags?: string[];
  targetMatch?: TargetMatchSummary;
  seniorReminders?: string[];
  meals: {
    breakfast: Meal[];
    lunch: Meal[];
    dinner: Meal[];
    snack: Meal[];
  };
  groceryList: string[];
  createdAt: string;
}

const isDietCompatible = (mealDiet: MealDietType, userDiet?: string): boolean => {
  if (!userDiet || userDiet === 'Non-Vegetarian') return true;
  if (userDiet === 'Vegan') return mealDiet === 'Vegan';
  if (userDiet === 'Vegetarian') return mealDiet === 'Vegan' || mealDiet === 'Vegetarian';
  if (userDiet === 'Eggetarian') {
    return mealDiet === 'Vegan' || mealDiet === 'Vegetarian' || mealDiet === 'Eggetarian';
  }
  return true;
};

const ALLERGY_SYNONYMS: Record<string, string[]> = {
  dairy: ['dairy', 'milk', 'lactose', 'paneer', 'curd', 'yogurt', 'cheese', 'ghee', 'whey'],
  milk: ['dairy', 'milk', 'lactose', 'paneer', 'curd', 'yogurt', 'cheese', 'whey'],
  lactose: ['dairy', 'milk', 'lactose', 'paneer', 'curd', 'yogurt', 'cheese', 'whey'],
  eggs: ['egg', 'eggs'],
  egg: ['egg', 'eggs'],
  peanuts: ['peanut', 'peanuts'],
  peanut: ['peanut', 'peanuts'],
  nuts: ['nuts', 'tree nuts', 'almonds', 'walnuts', 'cashews', 'peanuts'],
  'tree nuts': ['tree nuts', 'almonds', 'walnuts', 'cashews'],
  almonds: ['almonds', 'tree nuts'],
  walnuts: ['walnuts', 'tree nuts'],
  soy: ['soy', 'soya', 'tofu', 'tempeh', 'edamame'],
  soya: ['soy', 'soya', 'tofu', 'tempeh', 'edamame'],
  gluten: ['gluten', 'wheat', 'roti', 'bread', 'daliya'],
  wheat: ['gluten', 'wheat', 'roti', 'bread', 'daliya'],
  fish: ['fish', 'salmon', 'tuna', 'rohu', 'mackerel'],
};

const parseAllergies = (allergiesRaw?: string): string[] => {
  if (!allergiesRaw) return [];
  const ignored = new Set(['none', 'nil', 'na', 'n/a', 'no', 'nothing', '']);
  const tokens = allergiesRaw
    .toLowerCase()
    .split(/[,;/]+/)
    .map((t) => t.trim())
    .filter((t) => t && !ignored.has(t));

  const expanded = new Set<string>();
  tokens.forEach((token) => {
    expanded.add(token);
    const synonyms = ALLERGY_SYNONYMS[token];
    if (synonyms) {
      synonyms.forEach((s) => expanded.add(s));
    }
  });
  return Array.from(expanded);
};

const isAllergySafe = (meal: MealEntry, allergyTokens: string[]): boolean => {
  if (allergyTokens.length === 0) return true;
  const searchable = [
    meal.name,
    ...(meal.allergens || []),
    ...(meal.ingredients || []),
  ]
    .join(' ')
    .toLowerCase();

  return !allergyTokens.some((token) => searchable.includes(token));
};

const filterEligibleMeals = (dietPreference?: string, allergies?: string): MealEntry[] => {
  const allergyTokens = parseAllergies(allergies);
  const strict = mealDatabase.filter(
    (m) => isDietCompatible(m.dietType, dietPreference) && isAllergySafe(m, allergyTokens)
  );
  if (strict.length >= 4) return strict;

  // Fallback keeping diet preference strictly intact if allergies left too few items
  const dietOnly = mealDatabase.filter((m) => isDietCompatible(m.dietType, dietPreference));
  return dietOnly.length > 0 ? dietOnly : mealDatabase;
};

const computeMealGoalScore = (
  meal: MealEntry,
  goal: string,
  slotCalTarget: number
): number => {
  const proteinRatio = meal.calories > 0 ? (meal.protein * 4) / meal.calories : 0;
  let score = meal.protein * 1.6 + proteinRatio * 40;

  if (meal.tags.includes('high-protein')) score += 18;

  if (goal === 'Muscle gain' || goal === 'Weight gain') {
    if (meal.tags.includes('calorie-dense')) score += 24;
    score += meal.calories * 0.04;
    if (meal.tags.includes('low-calorie')) score -= 12;
  } else if (goal === 'Weight loss' || goal === 'Muscle loss') {
    if (meal.tags.includes('low-calorie')) score += 22;
    if (meal.tags.includes('high-fiber')) score += 18;
    score += meal.fiber * 1.5;
    if (meal.tags.includes('calorie-dense')) score -= 18;
    // Penalize meals exceeding slot calorie budget too much
    if (meal.calories > slotCalTarget * 1.15) score -= 20;
  } else {
    // Maintenance / General wellness
    if (meal.tags.includes('high-fiber')) score += 12;
    if (meal.tags.includes('heart-friendly')) score += 10;
  }

  // Reward closeness to the slot calorie budget
  const calDiff = Math.abs(meal.calories - slotCalTarget);
  score -= calDiff * 0.04;

  return score;
};

const computeTargetMatch = (
  selectedMeals: Meal[],
  targets: NutritionTargets
): TargetMatchSummary => {
  const plannedCalories = Math.round(selectedMeals.reduce((s, m) => s + m.calories, 0));
  const plannedProtein = Math.round(selectedMeals.reduce((s, m) => s + m.protein, 0));
  const plannedCarbs = Math.round(selectedMeals.reduce((s, m) => s + m.carbs, 0));
  const plannedFats = Math.round(selectedMeals.reduce((s, m) => s + m.fats, 0));

  const calorieDiff = plannedCalories - targets.calories;
  const proteinDiff = plannedProtein - targets.protein;

  const calorieMatchPct = Math.max(
    0,
    Math.min(100, Math.round(100 - (Math.abs(calorieDiff) / Math.max(1, targets.calories)) * 100))
  );
  const proteinMatchPct = Math.max(
    0,
    Math.min(100, Math.round(100 - (Math.abs(proteinDiff) / Math.max(1, targets.protein)) * 100))
  );

  return {
    plannedCalories,
    plannedProtein,
    plannedCarbs,
    plannedFats,
    calorieDiff,
    proteinDiff,
    calorieMatchPct,
    proteinMatchPct,
  };
};

const optimizeDailySelection = (
  eligible: MealEntry[],
  targets: NutritionTargets,
  scoreFn: (meal: MealEntry, slotBudget: number) => number,
  desiredSnackCounts: number[]
) => {
  const byType = {
    breakfast: eligible.filter((m) => m.type === 'breakfast'),
    lunch: eligible.filter((m) => m.type === 'lunch'),
    dinner: eligible.filter((m) => m.type === 'dinner'),
    snack: eligible.filter((m) => m.type === 'snack'),
  };

  const rankSlot = (items: MealEntry[], slotRatio: number, limit = 6) =>
    [...items]
      .sort((a, b) => scoreFn(b, targets.calories * slotRatio) - scoreFn(a, targets.calories * slotRatio))
      .slice(0, limit);

  const topB = rankSlot(byType.breakfast, 0.25, 6);
  const topL = rankSlot(byType.lunch, 0.32, 6);
  const topD = rankSlot(byType.dinner, 0.28, 6);
  const topS = rankSlot(byType.snack, 0.12, 8);

  // Build snack bundles of desired sizes (allowing repeats only if fewer snacks exist)
  const snackBundles: MealEntry[][] = [];
  for (const count of desiredSnackCounts) {
    if (count === 1) {
      topS.slice(0, 5).forEach((s) => snackBundles.push([s]));
    } else if (count === 2) {
      for (let i = 0; i < Math.min(4, topS.length); i++) {
        for (let j = i + 1; j < Math.min(6, topS.length); j++) {
          snackBundles.push([topS[i], topS[j]]);
        }
      }
      if (snackBundles.length === 0 && topS.length > 0) {
        snackBundles.push([topS[0], topS[0]]);
      }
    } else if (count === 3 && topS.length >= 3) {
      for (let i = 0; i < Math.min(3, topS.length); i++) {
        for (let j = i + 1; j < Math.min(5, topS.length); j++) {
          for (let k = j + 1; k < Math.min(6, topS.length); k++) {
            snackBundles.push([topS[i], topS[j], topS[k]]);
          }
        }
      }
    }
  }
  if (snackBundles.length === 0 && byType.snack.length > 0) {
    snackBundles.push([byType.snack[0]]);
  }

  type Combo = {
    b: MealEntry;
    l: MealEntry;
    d: MealEntry;
    snacks: MealEntry[];
    loss: number;
  };

  const candidates: Combo[] = [];

  for (const b of topB) {
    for (const l of topL) {
      for (const d of topD) {
        for (const snacks of snackBundles) {
          const all = [b, l, d, ...snacks];
          const cal = all.reduce((s, m) => s + m.calories, 0);
          const pro = all.reduce((s, m) => s + m.protein, 0);
          const calPenalty = Math.abs(cal - targets.calories) / Math.max(1, targets.calories);
          // Slightly reward meeting/exceeding protein target while penalizing big shortfalls
          const proPenalty =
            pro < targets.protein
              ? ((targets.protein - pro) / Math.max(1, targets.protein)) * 1.4
              : ((pro - targets.protein) / Math.max(1, targets.protein)) * 0.4;
          const avgQuality =
            all.reduce((s, m) => s + scoreFn(m, targets.calories * 0.25), 0) / all.length;

          const loss = calPenalty * 2.2 + proPenalty * 1.8 - avgQuality * 0.002;
          candidates.push({ b, l, d, snacks, loss });
        }
      }
    }
  }

  candidates.sort((a, b) => a.loss - b.loss);
  // Pick deterministically the best-fitting combination for instant goal switching
  const chosen = candidates[0] || {
    b: byType.breakfast[0],
    l: byType.lunch[0],
    d: byType.dinner[0],
    snacks: byType.snack.slice(0, 1),
    loss: 0,
  };

  return chosen;
};

export const generateDynamicPlan = (user: UserProfile): DietPlan => {
  if (!user) {
    throw new Error('Metabolic engine requires active biometric signature.');
  }
  const goal = user.goal || 'General wellness';
  const targets = calculateTargets(user);
  const eligible = filterEligibleMeals(user.dietPreference, user.allergies);

  const isGain = goal === 'Muscle gain' || goal === 'Weight gain';
  const isLoss = goal === 'Weight loss' || goal === 'Muscle loss';

  const desiredSnackCounts = isGain ? [2, 3] : isLoss ? [1, 2] : [2];

  const chosen = optimizeDailySelection(
    eligible,
    targets,
    (meal, slotBudget) => computeMealGoalScore(meal, goal, slotBudget),
    desiredSnackCounts
  );

  const allSelected: Meal[] = [chosen.b, chosen.l, chosen.d, ...chosen.snacks].filter(Boolean);
  const targetMatch = computeTargetMatch(allSelected, targets);

  const groceryList = Array.from(
    new Set(allSelected.flatMap((m) => m.ingredients || []))
  );

  const dietLabel = user.dietPreference || 'Balanced';
  const strategyLabel = isGain
    ? 'Calorie Surplus (+350–450 kcal)'
    : isLoss
    ? 'Calorie Deficit (-450 kcal)'
    : 'Balanced Maintenance';

  const rationaleTags = [
    strategyLabel,
    'High Protein Priority',
    isLoss ? 'High Fiber & Satiety' : isGain ? 'Calorie-Dense Nutrition' : 'Macro Balanced',
    dietLabel,
  ];
  if (parseAllergies(user.allergies).length > 0) {
    rationaleTags.push(`Allergy-Safe (${user.allergies})`);
  }

  const recommendationSummary = `${
    isGain ? 'Calorie Surplus' : isLoss ? 'Calorie Deficit' : 'Balanced TDEE'
  } • High Protein • ${dietLabel}`;

  return {
    id: `plan-${Date.now()}`,
    goal,
    targetCalories: targets.calories,
    targetProtein: targets.protein,
    targetCarbs: targets.carbs,
    targetFats: targets.fats,
    targetWater: targets.water,
    targetFiber: targets.fiber,
    recommendationSummary,
    rationaleTags,
    targetMatch,
    meals: {
      breakfast: chosen.b ? [chosen.b] : [],
      lunch: chosen.l ? [chosen.l] : [],
      dinner: chosen.d ? [chosen.d] : [],
      snack: chosen.snacks || [],
    },
    groceryList,
    createdAt: new Date().toISOString(),
  };
};

export const generateSeniorPlan = (input: SeniorProfileInput): DietPlan => {
  const targets = calculateSeniorTargets(input);
  const eligible = filterEligibleMeals(input.dietPreference, input.allergies);

  const seniorScore = (meal: MealEntry, slotBudget: number): number => {
    let score = meal.protein * 1.5;

    if (meal.tags.includes('senior-friendly')) score += 28;
    if (meal.tags.includes('easy-digest')) score += 24;
    if (meal.tags.includes('high-protein')) score += 16;

    if (input.focuses.includes('Bone Health')) {
      score += (meal.calcium || 0) * 0.06 + (meal.vitaminD || 0) * 3.0;
      if (meal.tags.includes('bone-health')) score += 20;
    }
    if (input.focuses.includes('Heart-Friendly')) {
      if (meal.tags.includes('heart-friendly')) score += 22;
      if ((meal.sodium || 0) <= 220) score += 14;
      if ((meal.sodium || 0) > 350) score -= 22;
    }
    if (input.focuses.includes('Easy Digestion')) {
      if (meal.tags.includes('easy-digest')) score += 26;
      if (meal.fats > 24) score -= 12;
    }
    if (input.focuses.includes('Blood Sugar Balance')) {
      if (meal.tags.includes('blood-sugar-friendly')) score += 22;
      score += (meal.fiber || 0) * 2.0;
    }
    if (input.focuses.includes('Muscle Preservation')) {
      score += meal.protein * 1.2;
      if (meal.tags.includes('high-protein')) score += 18;
    }

    score -= Math.abs(meal.calories - slotBudget) * 0.03;
    return score;
  };

  const chosen = optimizeDailySelection(eligible, targets, seniorScore, [2]);
  const allSelected: Meal[] = [chosen.b, chosen.l, chosen.d, ...chosen.snacks].filter(Boolean);
  const targetMatch = computeTargetMatch(allSelected, targets);

  const groceryList = Array.from(
    new Set(allSelected.flatMap((m) => m.ingredients || []))
  );

  const focusSummary =
    input.focuses.length > 0 ? input.focuses.slice(0, 3).join(' • ') : 'Balanced Senior Wellness';

  const seniorReminders = [
    `Drink ${targets.water}L fluids steadily across the day (1 glass every 2 hours), as thirst signals soften after 60.`,
    `Aim for ${targets.protein}g protein split evenly across meals to support muscle strength and mobility.`,
    `Keep sodium under ${targets.sodiumLimit}mg/day; flavor dishes with lemon, turmeric, cumin, and fresh herbs instead of excess salt.`,
    `Target ${targets.calciumTarget}mg calcium & ${targets.vitaminDTarget}mcg Vitamin D daily; pair morning sunlight with dairy, tofu, ragi, or fatty fish.`,
  ];

  return {
    id: `senior-plan-${Date.now()}`,
    goal: `Senior Care (${input.age} yrs)`,
    targetCalories: targets.calories,
    targetProtein: targets.protein,
    targetCarbs: targets.carbs,
    targetFats: targets.fats,
    targetWater: targets.water,
    targetFiber: targets.fiber,
    recommendationSummary: `Senior Care • Soft & Easy-Digest • ${focusSummary}`,
    rationaleTags: [
      `Age ${input.age}+ Metabolism Adjusted`,
      `Protein ${targets.protein}g (1.2–1.5 g/kg)`,
      `Sodium <= ${targets.sodiumLimit}mg`,
      ...input.focuses,
      input.dietPreference,
    ],
    targetMatch,
    seniorReminders,
    meals: {
      breakfast: chosen.b ? [chosen.b] : [],
      lunch: chosen.l ? [chosen.l] : [],
      dinner: chosen.d ? [chosen.d] : [],
      snack: chosen.snacks || [],
    },
    groceryList,
    createdAt: new Date().toISOString(),
  };
};
