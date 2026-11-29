import { UserProfile } from '../hooks/useAuth';

export interface NutritionTargets {
  calories: number;
  protein: number;
  carbs: number;
  fats: number;
  water: number;
}

export const calculateTargets = (user: UserProfile): NutritionTargets => {
  if (!user.weight || !user.height || !user.dob || !user.gender) {
    return { calories: 2000, protein: 150, carbs: 250, fats: 70, water: 2.5 };
  }

  const weight = parseFloat(user.weight);
  const height = parseFloat(user.height);
  const birthDate = new Date(user.dob);
  
  if (isNaN(weight) || isNaN(height) || isNaN(birthDate.getTime())) {
    return { calories: 2000, protein: 150, carbs: 250, fats: 70, water: 2.5 };
  }

  const age = new Date().getFullYear() - birthDate.getFullYear();

  // Mifflin-St Jeor Equation
  let bmr = 10 * weight + 6.25 * height - 5 * age;
  if (user.gender === 'Male') {
    bmr += 5;
  } else {
    bmr -= 161;
  }

  // Activity Multipliers
  const activityMultipliers = {
    'Sedentary': 1.2,
    'Light': 1.375,
    'Moderate': 1.55,
    'Active': 1.725,
    'Very Active': 1.9,
    '': 1.2
  };

  const multiplier = activityMultipliers[user.activityLevel] || 1.2;
  let tdee = bmr * multiplier;

  // Goal Adjustments
  switch (user.goal) {
    case 'Muscle gain':
    case 'Weight gain':
      tdee += 300;
      break;
    case 'Muscle loss':
    case 'Weight loss':
      tdee -= 400;
      break;
    default:
      break;
  }

  // Macro Distribution (General recommendation)
  // Protein: 1.8g per kg for active, 1.2g for sedentary
  const proteinPerKg = user.activityLevel === 'Very Active' || user.activityLevel === 'Active' ? 2.0 : 1.4;
  const proteinGrams = Math.round(weight * proteinPerKg);
  const proteinCal = proteinGrams * 4;

  // Fats: 25% of total calories
  const fatCal = tdee * 0.25;
  const fatGrams = Math.round(fatCal / 9);

  // Carbs: Remaining calories
  const carbCal = tdee - proteinCal - fatCal;
  const carbGrams = Math.round(carbCal / 4);

  // Water intake (35ml per kg of body weight + activity adjustment)
  const waterLiters = (weight * 0.035) + (user.activityLevel === 'Very Active' ? 1.0 : 0.5);

  return {
    calories: Math.round(tdee),
    protein: proteinGrams,
    carbs: carbGrams,
    fats: fatGrams,
    water: Number(waterLiters.toFixed(1))
  };
};
