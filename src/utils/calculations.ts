import { UserProfile } from '../hooks/useAuth';

export interface NutritionTargets {
  calories: number;
  protein: number;
  carbs: number;
  fats: number;
  water: number;
  fiber: number;
  sodiumLimit: number;
  calciumTarget: number;
  vitaminDTarget: number;
}

export type SeniorHealthFocus =
  | 'Bone Health'
  | 'Heart-Friendly'
  | 'Easy Digestion'
  | 'Blood Sugar Balance'
  | 'Muscle Preservation';

export type SeniorMobilityLevel =
  | 'Minimal / Chair-Bound'
  | 'Light Mobility'
  | 'Moderate Walks'
  | 'Active Senior';

export interface SeniorProfileInput {
  age: number;
  weight: number;
  height?: number;
  gender: 'Male' | 'Female' | 'Other';
  mobility: SeniorMobilityLevel;
  dietPreference: 'Vegetarian' | 'Vegan' | 'Eggetarian' | 'Non-Vegetarian';
  allergies?: string;
  focuses: SeniorHealthFocus[];
}

export const calculateTargets = (user: UserProfile): NutritionTargets => {
  if (!user.weight || !user.height || !user.dob || !user.gender) {
    return {
      calories: 2000,
      protein: 140,
      carbs: 230,
      fats: 56,
      water: 2.5,
      fiber: 28,
      sodiumLimit: 2300,
      calciumTarget: 1000,
      vitaminDTarget: 15,
    };
  }

  const weight = parseFloat(user.weight);
  const height = parseFloat(user.height);
  const birthDate = new Date(user.dob);

  if (isNaN(weight) || isNaN(height) || isNaN(birthDate.getTime())) {
    return {
      calories: 2000,
      protein: 140,
      carbs: 230,
      fats: 56,
      water: 2.5,
      fiber: 28,
      sodiumLimit: 2300,
      calciumTarget: 1000,
      vitaminDTarget: 15,
    };
  }

  const age = Math.max(15, new Date().getFullYear() - birthDate.getFullYear());

  // Mifflin-St Jeor Equation
  let bmr = 10 * weight + 6.25 * height - 5 * age;
  bmr += user.gender === 'Male' ? 5 : -161;

  // Age-adjusted resting metabolism moderation for older adults (60+)
  if (age >= 60) {
    bmr *= 0.95;
  }

  const activityMultipliers: Record<string, number> = {
    Sedentary: 1.2,
    Light: 1.375,
    Moderate: 1.55,
    Active: 1.725,
    'Very Active': 1.9,
    '': 1.2,
  };

  const multiplier = activityMultipliers[user.activityLevel] || 1.2;
  let tdee = bmr * multiplier;

  // Goal adjustments (+300 to +500 surplus for gain, -400 to -500 deficit for loss)
  switch (user.goal) {
    case 'Muscle gain':
      tdee += 350;
      break;
    case 'Weight gain':
      tdee += 450;
      break;
    case 'Muscle loss':
    case 'Weight loss':
      tdee = Math.max(1250, tdee - 450);
      break;
    default:
      break;
  }

  // Protein allocation prioritizing lean mass and goal
  let proteinPerKg = 1.4;
  if (user.goal === 'Muscle gain' || user.goal === 'Weight gain') {
    proteinPerKg = user.activityLevel === 'Very Active' || user.activityLevel === 'Active' ? 2.1 : 1.9;
  } else if (user.goal === 'Weight loss' || user.goal === 'Muscle loss') {
    // Elevated protein during deficit helps preserve lean muscle and increase satiety
    proteinPerKg = 1.8;
  } else if (age >= 60) {
    proteinPerKg = 1.35;
  } else if (user.activityLevel === 'Very Active' || user.activityLevel === 'Active') {
    proteinPerKg = 1.7;
  }

  const proteinGrams = Math.round(weight * proteinPerKg);
  const proteinCal = proteinGrams * 4;

  // Fats: 25% of calories (28% for weight gain for healthy calorie density)
  const fatRatio = user.goal === 'Weight gain' ? 0.28 : 0.25;
  const fatCal = tdee * fatRatio;
  const fatGrams = Math.round(fatCal / 9);

  // Carbs: Remaining calories (floored safely so carbs never go negative)
  const carbCal = Math.max(tdee * 0.2, tdee - proteinCal - fatCal);
  const carbGrams = Math.round(carbCal / 4);

  const waterLiters = weight * 0.035 + (user.activityLevel === 'Very Active' ? 1.0 : 0.5);

  return {
    calories: Math.round(tdee),
    protein: proteinGrams,
    carbs: carbGrams,
    fats: fatGrams,
    water: Number(waterLiters.toFixed(1)),
    fiber: user.goal === 'Weight loss' || user.goal === 'Muscle loss' ? 32 : 28,
    sodiumLimit: age >= 60 ? 1800 : 2300,
    calciumTarget: age >= 60 ? 1200 : 1000,
    vitaminDTarget: age >= 60 ? 20 : 15,
  };
};

/**
 * Senior-specific metabolic targets for adults aged 60+:
 * - Accounts for slower resting metabolism (-6% adaptation + mobility multipliers)
 * - Targets 1.2 - 1.5 g/kg protein to counter age-related sarcopenia
 * - Prioritizes Calcium (1200mg), Vitamin D (20mcg), Fiber (26-30g), and lower Sodium
 */
export const calculateSeniorTargets = (input: SeniorProfileInput): NutritionTargets => {
  const age = Math.max(60, input.age || 65);
  const weight = Math.max(35, input.weight || 65);
  const height = input.height || (input.gender === 'Male' ? 168 : 156);

  // Mifflin-St Jeor with mild age-related lean-mass metabolic adjustment
  let bmr = (10 * weight + 6.25 * height - 5 * age + (input.gender === 'Male' ? 5 : -161)) * 0.94;
  bmr = Math.max(1050, bmr);

  const mobilityMultipliers: Record<SeniorMobilityLevel, number> = {
    'Minimal / Chair-Bound': 1.15,
    'Light Mobility': 1.3,
    'Moderate Walks': 1.45,
    'Active Senior': 1.6,
  };

  const tdee = Math.round(bmr * (mobilityMultipliers[input.mobility] || 1.3));

  // Optimal senior protein: 1.2 - 1.5 g/kg
  const hasMuscleFocus = input.focuses.includes('Muscle Preservation');
  const proteinPerKg = hasMuscleFocus ? 1.45 : input.mobility === 'Active Senior' ? 1.35 : 1.25;
  const proteinGrams = Math.round(weight * proteinPerKg);

  // Heart-friendly & balanced fats (~25-27% kcal)
  const fatGrams = Math.round((tdee * 0.26) / 9);
  const carbCal = Math.max(tdee * 0.3, tdee - proteinGrams * 4 - fatGrams * 9);
  const carbGrams = Math.round(carbCal / 4);

  const isHeartFriendly = input.focuses.includes('Heart-Friendly');
  const isBloodSugar = input.focuses.includes('Blood Sugar Balance');

  // Hydration for seniors: ~30ml/kg (thirst cues weaken with age, so steady reminders matter)
  const waterLiters = Number(Math.max(1.8, weight * 0.032).toFixed(1));

  return {
    calories: tdee,
    protein: proteinGrams,
    carbs: carbGrams,
    fats: fatGrams,
    water: waterLiters,
    fiber: isBloodSugar ? 30 : 26,
    sodiumLimit: isHeartFriendly ? 1500 : 1800,
    calciumTarget: input.focuses.includes('Bone Health') ? 1200 : 1100,
    vitaminDTarget: 20,
  };
};
