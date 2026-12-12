import React, { createContext, useContext, useState, useEffect } from 'react';
import { DietPlan, generateDynamicPlan } from '../utils/dietGenerator';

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

interface AuthContextType {
  user: UserProfile | null;
  isLoading: boolean;
  currentPlan: DietPlan | null;
  integratedFoods: any[];
  dailyLog: DailyLogState;
  savedCardIds: string[];
  login: (email: string) => void;
  loginDemo: () => void;
  logout: () => void;
  updateProfile: (data: Partial<UserProfile>) => void;
  generatePlan: (goalOverride?: UserProfile['goal']) => void;
  setPlanDirectly: (plan: DietPlan) => void;
  integrateFood: (food: any, slot: 'breakfast' | 'lunch' | 'dinner' | 'snack') => void;
  removeFromPlan: (slot: string, mealId: string) => void;
  logQuickEntry: (entry: Omit<DailyLogEntry, 'id' | 'time'>) => void;
  removeDailyLogEntry: (id: string) => void;
  resetDailyLog: () => void;
  toggleSavedCard: (cardId: string) => boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

const USER_STORAGE_KEY = 'nutri_user_profile_v3';
const PLAN_STORAGE_KEY = 'nutri_active_plan_v3';
const DAILY_LOG_STORAGE_KEY = 'nutri_daily_log_v1';
const SAVED_CARDS_STORAGE_KEY = 'nutri_saved_cards_v1';

const getTodayKey = (): string => new Date().toISOString().slice(0, 10);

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
    } catch (e) {
      console.error('Failed to parse persisted Nutri Mind state:', e);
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

  const loginDemo = () => {
    setUser(DEMO_USER);
    localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(DEMO_USER));
    if (!currentPlan) {
      const plan = generateDynamicPlan(DEMO_USER);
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

  const logQuickEntry = (entry: Omit<DailyLogEntry, 'id' | 'time'>) => {
    setDailyLog((prev) => {
      const base = prev.date === getTodayKey() ? prev : createEmptyDailyLog();
      const newItem: DailyLogEntry = {
        ...entry,
        id: `log-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
        time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      };
      const updated: DailyLogState = {
        date: base.date,
        calories: Math.round(base.calories + (entry.calories || 0)),
        protein: Math.round(base.protein + (entry.protein || 0)),
        carbs: Math.round(base.carbs + (entry.carbs || 0)),
        fats: Math.round(base.fats + (entry.fats || 0)),
        waterLiters: Number((base.waterLiters + (entry.waterLiters || 0)).toFixed(2)),
        entries: [newItem, ...base.entries],
      };
      try {
        localStorage.setItem(DAILY_LOG_STORAGE_KEY, JSON.stringify(updated));
      } catch {
        // Ignore
      }
      return updated;
    });
  };

  const removeDailyLogEntry = (id: string) => {
    setDailyLog((prev) => {
      const target = prev.entries.find((e) => e.id === id);
      if (!target) return prev;
      const updated: DailyLogState = {
        ...prev,
        calories: Math.max(0, Math.round(prev.calories - (target.calories || 0))),
        protein: Math.max(0, Math.round(prev.protein - (target.protein || 0))),
        carbs: Math.max(0, Math.round(prev.carbs - (target.carbs || 0))),
        fats: Math.max(0, Math.round(prev.fats - (target.fats || 0))),
        waterLiters: Math.max(
          0,
          Number((prev.waterLiters - (target.waterLiters || 0)).toFixed(2))
        ),
        entries: prev.entries.filter((e) => e.id !== id),
      };
      try {
        localStorage.setItem(DAILY_LOG_STORAGE_KEY, JSON.stringify(updated));
      } catch {
        // Ignore
      }
      return updated;
    });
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

  return (
    <AuthContext.Provider
      value={{
        user,
        isLoading,
        currentPlan,
        integratedFoods: [],
        dailyLog,
        savedCardIds,
        login,
        loginDemo,
        logout,
        updateProfile,
        generatePlan,
        setPlanDirectly,
        integrateFood,
        removeFromPlan,
        logQuickEntry,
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
