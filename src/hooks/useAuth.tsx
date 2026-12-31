import React, { createContext, useContext, useState, useEffect } from 'react';
import { DietPlan, generateDynamicPlan, Meal } from '../utils/dietGenerator';
import { mealDatabase } from '../data/meal-database';

export interface UserProfile {
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  dob: string;
  gender: 'Male' | 'Female' | 'Other' | '';
  height: string; // in cm
  weight: string; // in kg
  activityLevel: 'Sedentary' | 'Light' | 'Moderate' | 'Active' | 'Very Active' | '';
  goal:
    | 'Muscle gain'
    | 'Muscle loss'
    | 'Weight gain'
    | 'Weight loss'
    | 'Maintenance'
    | 'General wellness'
    | '';
  dietPreference: 'Vegetarian' | 'Vegan' | 'Non-Vegetarian' | 'Eggetarian' | '';
  allergies: string;
  healthConditions: string;
  sleepDuration: string; // hours
  stressLevel: 'Low' | 'Medium' | 'High' | '';
  profilePicture: string | null; // base64 string
  onboardingComplete: boolean;
  authProvider?: 'email' | 'mobile' | 'google' | 'facebook' | 'apple' | 'demo';
}

export interface DietTrayItem {
  id: string;
  name: string;
  category?: string;
  calories: number;
  protein: number;
  carbs: number;
  fats: number;
  fiber?: number;
  servingSize: string;
  imageUrl?: string;
  priceInrPer100g?: number;
  slot?: 'breakfast' | 'lunch' | 'dinner' | 'snack';
}

export interface SavedDietSnapshot {
  id: string;
  title: string;
  savedAt: string;
  totalCalories: number;
  totalProtein: number;
  items: DietTrayItem[];
}

export interface DailyLogEntry {
  id: string;
  label: string;
  calories: number;
  protein: number;
  carbs: number;
  fats: number;
  waterLiters?: number;
  time: string;
  slot?: 'breakfast' | 'snack' | 'lunch' | 'dinner';
  planMealId?: string;
  portionLabel?: string;
}

export interface DailyLogState {
  date: string;
  calories: number;
  protein: number;
  carbs: number;
  fats: number;
  waterLiters: number;
  entries: DailyLogEntry[];
}

export const getLocalIsoDate = (): string => {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
};

export const recomputeDailyTotals = (
  entries: DailyLogEntry[],
  date: string = getLocalIsoDate()
): DailyLogState => {
  let calories = 0;
  let protein = 0;
  let carbs = 0;
  let fats = 0;
  let waterLiters = 0;

  for (const entry of entries) {
    if (!entry) continue;
    calories += Number.isFinite(Number(entry.calories)) ? Number(entry.calories) : 0;
    protein += Number.isFinite(Number(entry.protein)) ? Number(entry.protein) : 0;
    carbs += Number.isFinite(Number(entry.carbs)) ? Number(entry.carbs) : 0;
    fats += Number.isFinite(Number(entry.fats)) ? Number(entry.fats) : 0;
    waterLiters += Number.isFinite(Number(entry.waterLiters)) ? Number(entry.waterLiters) : 0;
  }

  return {
    date,
    calories: Math.max(0, Math.round(calories)),
    protein: Math.max(0, Math.round(protein)),
    carbs: Math.max(0, Math.round(carbs)),
    fats: Math.max(0, Math.round(fats)),
    waterLiters: Math.max(0, Number(waterLiters.toFixed(2))),
    entries,
  };
};

interface AuthContextType {
  user: UserProfile | null;
  isLoading: boolean;
  currentPlan: DietPlan | null;
  integratedFoods: any[];
  dailyLog: DailyLogState;
  savedCardIds: string[];
  dietTray: DietTrayItem[];
  savedDiets: SavedDietSnapshot[];
  login: (email: string) => void;
  loginWithProvider: (
    provider: 'mobile' | 'google' | 'facebook' | 'apple',
    info?: { phone?: string; email?: string; name?: string }
  ) => void;
  loginDemo: () => void;
  logout: () => void;
  updateProfile: (data: Partial<UserProfile>) => void;
  generatePlan: (goalOverride?: UserProfile['goal']) => void;
  setPlanDirectly: (plan: DietPlan) => void;
  integrateFood: (food: any, slot: 'breakfast' | 'lunch' | 'dinner' | 'snack') => void;
  removeFromPlan: (slot: string, mealId: string) => void;
  addToDietTray: (food: any, slot?: 'breakfast' | 'lunch' | 'dinner' | 'snack') => void;
  removeFromDietTray: (id: string) => void;
  clearDietTray: () => void;
  saveDietTray: (title?: string) => SavedDietSnapshot | null;
  logQuickEntry: (entry: Omit<DailyLogEntry, 'id' | 'time'>) => DailyLogEntry;
  logMealEntry: (entry: Omit<DailyLogEntry, 'id' | 'time'>) => DailyLogEntry;
  removeMealEntry: (id: string) => DailyLogEntry | null;
  restoreDailyLogEntry: (entry: DailyLogEntry) => void;
  togglePlanSlotLogged: (
    slot: 'breakfast' | 'snack' | 'lunch' | 'dinner',
    meal: Pick<Meal, 'id' | 'name' | 'calories' | 'protein' | 'carbs' | 'fats'>
  ) => { logged: boolean; entry?: DailyLogEntry };
  swapPlanMeal: (
    slot: 'breakfast' | 'snack' | 'lunch' | 'dinner',
    mealId: string,
    goalOverride?: string
  ) => { previousMealName: string; nextMealName: string } | null;
  removeDailyLogEntry: (id: string) => void;
  resetDailyLog: () => void;
  toggleSavedCard: (cardId: string) => boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

const USER_STORAGE_KEY = 'nutri_user_profile_v3';
const PLAN_STORAGE_KEY = 'nutri_active_plan_v3';
const DAILY_LOG_STORAGE_KEY = 'nutri_daily_log_v1';
const SAVED_CARDS_STORAGE_KEY = 'nutri_saved_cards_v1';
const DIET_TRAY_STORAGE_KEY = 'nutri_diet_tray_v1';
const SAVED_DIETS_STORAGE_KEY = 'nutri_saved_diets_v1';

const getTodayKey = (): string => getLocalIsoDate();

const createEmptyDailyLog = (): DailyLogState => ({
  date: getTodayKey(),
  calories: 0,
  protein: 0,
  carbs: 0,
  fats: 0,
  waterLiters: 0,
  entries: [],
});

const DEFAULT_USER: UserProfile = {
  firstName: '',
  lastName: '',
  email: '',
  phone: '',
  dob: '',
  gender: '',
  height: '',
  weight: '',
  activityLevel: '',
  goal: '',
  dietPreference: '',
  allergies: '',
  healthConditions: '',
  sleepDuration: '',
  stressLevel: '',
  profilePicture: null,
  onboardingComplete: false,
};

const DEMO_USER: UserProfile = {
  firstName: 'Aarav',
  lastName: 'Mehta',
  email: 'aarav@nutrimind.ai',
  phone: '',
  dob: '1995-06-15',
  gender: 'Male',
  height: '176',
  weight: '72',
  activityLevel: 'Moderate',
  goal: 'Muscle gain',
  dietPreference: 'Vegetarian',
  allergies: 'None',
  healthConditions: 'None',
  sleepDuration: '7.5',
  stressLevel: 'Low',
  profilePicture: null,
  onboardingComplete: true,
};

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<UserProfile | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [currentPlan, setCurrentPlan] = useState<DietPlan | null>(null);
  const [dailyLog, setDailyLog] = useState<DailyLogState>(createEmptyDailyLog);
  const [savedCardIds, setSavedCardIds] = useState<string[]>([]);
  const [dietTray, setDietTray] = useState<DietTrayItem[]>([]);
  const [savedDiets, setSavedDiets] = useState<SavedDietSnapshot[]>([]);

  useEffect(() => {
    try {
      const savedUser = localStorage.getItem(USER_STORAGE_KEY);
      if (savedUser) {
        setUser(JSON.parse(savedUser));
      }

      const savedPlan = localStorage.getItem(PLAN_STORAGE_KEY);
      if (savedPlan) {
        setCurrentPlan(JSON.parse(savedPlan));
      }

      const savedLog = localStorage.getItem(DAILY_LOG_STORAGE_KEY);
      if (savedLog) {
        const parsed: DailyLogState = JSON.parse(savedLog);
        if (parsed && parsed.date === getTodayKey()) {
          setDailyLog(parsed);
        } else {
          const fresh = createEmptyDailyLog();
          setDailyLog(fresh);
          localStorage.setItem(DAILY_LOG_STORAGE_KEY, JSON.stringify(fresh));
        }
      }

      const savedCards = localStorage.getItem(SAVED_CARDS_STORAGE_KEY);
      if (savedCards) {
        const parsed = JSON.parse(savedCards);
        if (Array.isArray(parsed)) setSavedCardIds(parsed);
      }

      const savedTray = localStorage.getItem(DIET_TRAY_STORAGE_KEY);
      if (savedTray) {
        const parsed = JSON.parse(savedTray);
        if (Array.isArray(parsed)) setDietTray(parsed);
      }

      const savedDietHistory = localStorage.getItem(SAVED_DIETS_STORAGE_KEY);
      if (savedDietHistory) {
        const parsed = JSON.parse(savedDietHistory);
        if (Array.isArray(parsed)) setSavedDiets(parsed);
      }
    } catch (e) {
      console.error('Failed to parse persisted NUTRI-MIND AI state:', e);
      localStorage.removeItem(USER_STORAGE_KEY);
    } finally {
      const timer = setTimeout(() => {
        setIsLoading(false);
      }, 250);
      return () => clearTimeout(timer);
    }
  }, []);

  const login = (email: string) => {
    setIsLoading(true);
    try {
      const savedUser = localStorage.getItem(USER_STORAGE_KEY);
      if (savedUser) {
        setUser(JSON.parse(savedUser));
      } else {
        const newUser = { ...DEFAULT_USER, email, firstName: 'User' };
        setUser(newUser);
        localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(newUser));
      }
    } catch (e) {
      console.error('Login error:', e);
      const newUser = { ...DEFAULT_USER, email, firstName: 'User' };
      setUser(newUser);
    } finally {
      setTimeout(() => setIsLoading(false), 300);
    }
  };

  const loginWithProvider = (
    provider: 'mobile' | 'google' | 'facebook' | 'apple',
    info?: { phone?: string; email?: string; name?: string }
  ) => {
    const rawName = (info?.name || '').trim();
    const parts = rawName ? rawName.split(/\s+/) : [];
    const defaultNames: Record<typeof provider, [string, string, string]> = {
      mobile: ['Mobile', 'Member', 'member@nutrimind.ai'],
      google: ['Google', 'User', info?.email || 'google.user@gmail.com'],
      facebook: ['Facebook', 'User', info?.email || 'member@facebook.com'],
      apple: ['Apple', 'Member', info?.email || 'member@icloud.com'],
    };
    const [defFirst, defLast, defEmail] = defaultNames[provider];
    const nextUser: UserProfile = {
      ...DEMO_USER,
      firstName: parts[0] || defFirst,
      lastName: parts.slice(1).join(' ') || defLast,
      email: info?.email?.trim() || defEmail,
      phone: info?.phone?.trim() || DEMO_USER.phone,
      authProvider: provider,
      onboardingComplete: true,
    };
    setUser(nextUser);
    try {
      localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(nextUser));
    } catch {
      // Ignore storage errors
    }
    if (!currentPlan) {
      const plan = generateDynamicPlan(nextUser);
      setCurrentPlan(plan);
      try {
        localStorage.setItem(PLAN_STORAGE_KEY, JSON.stringify(plan));
      } catch {
        // Ignore storage errors
      }
    }
    setIsLoading(false);
  };

  const loginDemo = () => {
    const demoWithProvider: UserProfile = { ...DEMO_USER, authProvider: 'demo' };
    setUser(demoWithProvider);
    localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(demoWithProvider));
    if (!currentPlan) {
      const plan = generateDynamicPlan(demoWithProvider);
      setCurrentPlan(plan);
      localStorage.setItem(PLAN_STORAGE_KEY, JSON.stringify(plan));
    }
    setIsLoading(false);
  };

  const logout = () => {
    setUser(null);
    localStorage.removeItem(USER_STORAGE_KEY);
  };

  const updateProfile = (data: Partial<UserProfile>) => {
    setUser((prev) => {
      if (!prev) return null;
      const updated = { ...prev, ...data };
      try {
        localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(updated));
      } catch (e) {
        console.error('Failed to save profile:', e);
      }
      return updated;
    });
  };

  const setPlanDirectly = (plan: DietPlan) => {
    setCurrentPlan(plan);
    try {
      localStorage.setItem(PLAN_STORAGE_KEY, JSON.stringify(plan));
    } catch (e) {
      console.error('Failed to save plan:', e);
    }
  };

  const generatePlan = (goalOverride?: UserProfile['goal']) => {
    const baseUser = user || DEMO_USER;
    const effectiveUser = goalOverride ? { ...baseUser, goal: goalOverride } : baseUser;
    const newPlan = generateDynamicPlan(effectiveUser);
    setPlanDirectly(newPlan);
  };

  const integrateFood = (food: any, slot: 'breakfast' | 'lunch' | 'dinner' | 'snack') => {
    if (!food) return;
    try {
      const activeUser = user || DEMO_USER;
      setCurrentPlan((prev) => {
        const plan = prev || generateDynamicPlan(activeUser);
        const updatedMeals = {
          ...(plan.meals || { breakfast: [], lunch: [], dinner: [], snack: [] }),
        };
        updatedMeals[slot] = [
          ...(updatedMeals[slot] || []),
          {
            ...food,
            id: `integrated-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
          },
        ];

        const updatedPlan = { ...plan, meals: updatedMeals };
        localStorage.setItem(PLAN_STORAGE_KEY, JSON.stringify(updatedPlan));
        return updatedPlan;
      });
    } catch (e) {
      console.error('Integration Fatal Error:', e);
    }
  };

  const removeFromPlan = (slot: string, mealId: string) => {
    try {
      setCurrentPlan((prev) => {
        if (!prev) return null;
        const updatedMeals = { ...prev.meals };
        (updatedMeals as any)[slot] = ((updatedMeals as any)[slot] || []).filter(
          (m: any) => m.id !== mealId
        );

        const updatedPlan = { ...prev, meals: updatedMeals };
        localStorage.setItem(PLAN_STORAGE_KEY, JSON.stringify(updatedPlan));
        return updatedPlan;
      });
    } catch (e) {
      console.error('Removal Error:', e);
    }
  };

  const logMealEntry = (entry: Omit<DailyLogEntry, 'id' | 'time'>): DailyLogEntry => {
    const newItem: DailyLogEntry = {
      ...entry,
      calories: Math.max(0, Math.round(Number(entry.calories) || 0)),
      protein: Math.max(0, Math.round(Number(entry.protein) || 0)),
      carbs: Math.max(0, Math.round(Number(entry.carbs) || 0)),
      fats: Math.max(0, Math.round(Number(entry.fats) || 0)),
      id: `log-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };

    setDailyLog((prev) => {
      const today = getTodayKey();
      const baseEntries = prev.date === today ? prev.entries : [];
      const updated = recomputeDailyTotals([newItem, ...baseEntries], today);
      try {
        localStorage.setItem(DAILY_LOG_STORAGE_KEY, JSON.stringify(updated));
      } catch {
        // Ignore
      }
      return updated;
    });

    return newItem;
  };

  const logQuickEntry = (entry: Omit<DailyLogEntry, 'id' | 'time'>): DailyLogEntry => {
    return logMealEntry(entry);
  };

  const removeMealEntry = (id: string): DailyLogEntry | null => {
    let removed: DailyLogEntry | null = null;
    setDailyLog((prev) => {
      const today = getTodayKey();
      const baseEntries = prev.date === today ? prev.entries : [];
      removed = baseEntries.find((e) => e.id === id) || null;
      if (!removed) return prev;
      const updated = recomputeDailyTotals(
        baseEntries.filter((e) => e.id !== id),
        today
      );
      try {
        localStorage.setItem(DAILY_LOG_STORAGE_KEY, JSON.stringify(updated));
      } catch {
        // Ignore
      }
      return updated;
    });
    return removed;
  };

  const removeDailyLogEntry = (id: string) => {
    removeMealEntry(id);
  };

  const restoreDailyLogEntry = (entry: DailyLogEntry) => {
    setDailyLog((prev) => {
      const today = getTodayKey();
      const baseEntries = prev.date === today ? prev.entries : [];
      if (baseEntries.some((e) => e.id === entry.id)) return prev;
      const updated = recomputeDailyTotals([entry, ...baseEntries], today);
      try {
        localStorage.setItem(DAILY_LOG_STORAGE_KEY, JSON.stringify(updated));
      } catch {
        // Ignore
      }
      return updated;
    });
  };

  const togglePlanSlotLogged = (
    slot: 'breakfast' | 'snack' | 'lunch' | 'dinner',
    meal: Pick<Meal, 'id' | 'name' | 'calories' | 'protein' | 'carbs' | 'fats'>
  ): { logged: boolean; entry?: DailyLogEntry } => {
    const today = getTodayKey();
    const baseEntries = dailyLog.date === today ? dailyLog.entries : [];
    const existing = baseEntries.find(
      (e) =>
        (e.planMealId && e.planMealId === meal.id && e.slot === slot) ||
        (e.slot === slot && e.label === meal.name)
    );

    if (existing) {
      removeMealEntry(existing.id);
      return { logged: false, entry: existing };
    }

    const created = logMealEntry({
      label: meal.name,
      calories: meal.calories,
      protein: meal.protein,
      carbs: meal.carbs,
      fats: meal.fats,
      slot,
      planMealId: meal.id,
      portionLabel: 'Planned serving',
    });
    return { logged: true, entry: created };
  };

  const swapPlanMeal = (
    slot: 'breakfast' | 'snack' | 'lunch' | 'dinner',
    mealId: string,
    goalOverride?: string
  ): { previousMealName: string; nextMealName: string } | null => {
    const activeUser = user || DEMO_USER;
    const basePlan = currentPlan || generateDynamicPlan(activeUser);
    const slotList = basePlan.meals?.[slot] || [];
    const oldMeal = slotList.find((m) => m.id === mealId);
    if (!oldMeal) return null;

    const userDiet = activeUser.dietPreference || 'Non-Vegetarian';
    const allergiesRaw = (activeUser.allergies || '')
      .toLowerCase()
      .split(/[,;/]+/)
      .map((s) => s.trim())
      .filter((s) => s && !['none', 'nil', 'na', 'n/a', 'no'].includes(s));

    const isCompatibleDiet = (mealDiet: string) => {
      if (userDiet === 'Non-Vegetarian') return true;
      if (userDiet === 'Vegan') return mealDiet === 'Vegan';
      if (userDiet === 'Vegetarian') return mealDiet === 'Vegan' || mealDiet === 'Vegetarian';
      if (userDiet === 'Eggetarian') {
        return mealDiet === 'Vegan' || mealDiet === 'Vegetarian' || mealDiet === 'Eggetarian';
      }
      return true;
    };

    const existingNames = new Set(slotList.map((m) => m.name));
    let candidates = mealDatabase.filter((m) => {
      if (m.type !== slot) return false;
      if (!isCompatibleDiet(m.dietType)) return false;
      if (existingNames.has(m.name)) return false;
      const allergenText = [...m.allergens, ...m.ingredients, m.name].join(' ').toLowerCase();
      return !allergiesRaw.some((al) => allergenText.includes(al));
    });

    if (candidates.length === 0) {
      candidates = mealDatabase.filter(
        (m) => m.type === slot && isCompatibleDiet(m.dietType) && m.name !== oldMeal.name
      );
    }
    if (candidates.length === 0) return null;

    const effectiveGoal = goalOverride || basePlan.goal || activeUser.goal || 'Maintenance';
    candidates.sort((a, b) => {
      const scoreMeal = (m: typeof a) => {
        let sc = m.protein * 2.5;
        if (effectiveGoal === 'Muscle gain' || effectiveGoal === 'Weight gain') {
          sc += m.calories * 0.05;
        } else if (effectiveGoal === 'Weight loss' || effectiveGoal === 'Muscle loss') {
          sc += m.fiber * 3 - m.calories * 0.04;
        } else if (effectiveGoal === 'Senior Care') {
          sc += (m.tags.includes('senior-friendly') ? 20 : 0) + m.calcium * 0.05;
        }
        return sc;
      };
      return scoreMeal(b) - scoreMeal(a);
    });

    const chosen = candidates[0];
    const replacementMeal: Meal = {
      id: chosen.id,
      name: chosen.name,
      type: chosen.type,
      calories: chosen.calories,
      protein: chosen.protein,
      carbs: chosen.carbs,
      fats: chosen.fats,
      fiber: chosen.fiber,
      sodium: chosen.sodium,
      calcium: chosen.calcium,
      vitaminD: chosen.vitaminD,
      ingredients: chosen.ingredients,
      servingSize: chosen.servingSize,
      dietType: chosen.dietType,
      allergens: chosen.allergens,
      tags: chosen.tags,
    };

    const nextMeals = {
      ...basePlan.meals,
      [slot]: slotList.map((m) => (m.id === mealId ? replacementMeal : m)),
    };

    const allIngredients = new Set<string>();
    Object.values(nextMeals).forEach((arr) =>
      arr.forEach((m) => (m.ingredients || []).forEach((ing) => allIngredients.add(ing)))
    );

    setPlanDirectly({
      ...basePlan,
      meals: nextMeals,
      groceryList: Array.from(allIngredients),
    });

    return { previousMealName: oldMeal.name, nextMealName: chosen.name };
  };

  const resetDailyLog = () => {
    const fresh = createEmptyDailyLog();
    setDailyLog(fresh);
    try {
      localStorage.setItem(DAILY_LOG_STORAGE_KEY, JSON.stringify(fresh));
    } catch {
      // Ignore
    }
  };

  const toggleSavedCard = (cardId: string): boolean => {
    let added = false;
    setSavedCardIds((prev) => {
      const exists = prev.includes(cardId);
      const next = exists ? prev.filter((id) => id !== cardId) : [...prev, cardId];
      added = !exists;
      try {
        localStorage.setItem(SAVED_CARDS_STORAGE_KEY, JSON.stringify(next));
      } catch {
        // Ignore
      }
      return next;
    });
    return added;
  };

  const addToDietTray = (food: any, slot: 'breakfast' | 'lunch' | 'dinner' | 'snack' = 'lunch') => {
    if (!food) return;
    const item: DietTrayItem = {
      id: food.id || `tray-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      name: food.name,
      category: food.category,
      calories: Number(food.calories || 0),
      protein: Number(food.protein || 0),
      carbs: Number(food.carbs || 0),
      fats: Number(food.fats || 0),
      fiber: Number(food.fiber || 0),
      servingSize: food.servingSize || '100g',
      imageUrl: food.imageUrl,
      priceInrPer100g: food.priceInrPer100g,
      slot,
    };
    setDietTray((prev) => {
      const existsIdx = prev.findIndex((x) => x.id === item.id || x.name === item.name);
      const next =
        existsIdx >= 0
          ? prev.map((x, idx) => (idx === existsIdx ? { ...item, slot } : x))
          : [item, ...prev];
      try {
        localStorage.setItem(DIET_TRAY_STORAGE_KEY, JSON.stringify(next));
      } catch {
        // Ignore
      }
      return next;
    });
  };

  const removeFromDietTray = (id: string) => {
    setDietTray((prev) => {
      const next = prev.filter((item) => item.id !== id);
      try {
        localStorage.setItem(DIET_TRAY_STORAGE_KEY, JSON.stringify(next));
      } catch {
        // Ignore
      }
      return next;
    });
  };

  const clearDietTray = () => {
    setDietTray([]);
    try {
      localStorage.setItem(DIET_TRAY_STORAGE_KEY, JSON.stringify([]));
    } catch {
      // Ignore
    }
  };

  const saveDietTray = (title?: string): SavedDietSnapshot | null => {
    if (dietTray.length === 0) return null;
    const activeUser = user || DEMO_USER;
    const basePlan = currentPlan || generateDynamicPlan(activeUser);

    const updatedMeals = {
      breakfast: [...(basePlan.meals?.breakfast || [])],
      lunch: [...(basePlan.meals?.lunch || [])],
      dinner: [...(basePlan.meals?.dinner || [])],
      snack: [...(basePlan.meals?.snack || [])],
    };

    dietTray.forEach((item) => {
      const targetSlot = item.slot || 'lunch';
      const alreadyInSlot = updatedMeals[targetSlot].some((m: any) => m.name === item.name);
      if (!alreadyInSlot) {
        updatedMeals[targetSlot].push({
          id: `saved-tray-${item.id}-${Date.now()}`,
          name: item.name,
          type: targetSlot,
          calories: item.calories,
          protein: item.protein,
          carbs: item.carbs,
          fats: item.fats,
          fiber: item.fiber || 0,
          servingSize: item.servingSize,
          dietType: activeUser.dietPreference || 'Vegetarian',
          ingredients: [item.name],
          allergens: [],
          tags: item.protein >= 15 ? ['high-protein'] : [],
        });
      }
    });

    const nextPlan: DietPlan = { ...basePlan, meals: updatedMeals };
    setPlanDirectly(nextPlan);

    const snapshot: SavedDietSnapshot = {
      id: `diet-${Date.now()}`,
      title: title || `Custom Diet (${dietTray.length} items)`,
      savedAt: new Date().toISOString(),
      totalCalories: Math.round(dietTray.reduce((s, x) => s + x.calories, 0)),
      totalProtein: Number(dietTray.reduce((s, x) => s + x.protein, 0).toFixed(1)),
      items: dietTray,
    };

    setSavedDiets((prev) => {
      const next = [snapshot, ...prev].slice(0, 12);
      try {
        localStorage.setItem(SAVED_DIETS_STORAGE_KEY, JSON.stringify(next));
      } catch {
        // Ignore
      }
      return next;
    });

    return snapshot;
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        isLoading,
        currentPlan,
        integratedFoods: [],
        dailyLog,
        savedCardIds,
        dietTray,
        savedDiets,
        login,
        loginWithProvider,
        loginDemo,
        logout,
        updateProfile,
        generatePlan,
        setPlanDirectly,
        integrateFood,
        removeFromPlan,
        addToDietTray,
        removeFromDietTray,
        clearDietTray,
        saveDietTray,
        logQuickEntry,
        logMealEntry,
        removeMealEntry,
        restoreDailyLogEntry,
        togglePlanSlotLogged,
        swapPlanMeal,
        removeDailyLogEntry,
        resetDailyLog,
        toggleSavedCard,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
