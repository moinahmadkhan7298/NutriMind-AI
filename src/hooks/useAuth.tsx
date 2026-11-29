import React, { createContext, useContext, useState, useEffect } from 'react';
import { DietPlan, generateDynamicPlan } from '../utils/dietGenerator';
import { foodDatabase } from '../data/food-database';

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
  goal: 'Muscle gain' | 'Muscle loss' | 'Weight gain' | 'Weight loss' | 'Maintenance' | 'General wellness' | '';
  dietPreference: 'Vegetarian' | 'Vegan' | 'Non-Vegetarian' | '';
  allergies: string;
  healthConditions: string;
  sleepDuration: string; // hours
  stressLevel: 'Low' | 'Medium' | 'High' | '';
  profilePicture: string | null; // base64 string
  onboardingComplete: boolean;
}

interface AuthContextType {
  user: UserProfile | null;
  isLoading: boolean;
  currentPlan: DietPlan | null;
  integratedFoods: any[];
  login: (email: string) => void;
  logout: () => void;
  updateProfile: (data: Partial<UserProfile>) => void;
  generatePlan: () => void;
  integrateFood: (food: any, slot: 'breakfast' | 'lunch' | 'dinner' | 'snack') => void;
  removeFromPlan: (slot: string, mealId: string) => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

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

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<UserProfile | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [currentPlan, setCurrentPlan] = useState<DietPlan | null>(null);

  useEffect(() => {
    try {
      const savedUser = localStorage.getItem('nutri_user_profile_v3');
      if (savedUser) {
        setUser(JSON.parse(savedUser));
      }
      
      const savedPlan = localStorage.getItem('nutri_active_plan_v3');
      if (savedPlan) {
        setCurrentPlan(JSON.parse(savedPlan));
      }
    } catch (e) {
      console.error('Failed to parse user profile:', e);
      localStorage.removeItem('nutri_user_profile_v3');
    } finally {
      const timer = setTimeout(() => {
        setIsLoading(false);
      }, 500);
      return () => clearTimeout(timer);
    }
  }, []);

  const login = (email: string) => {
    setIsLoading(true);
    try {
      const savedUser = localStorage.getItem('nutri_user_profile_v3');
      if (savedUser) {
        setUser(JSON.parse(savedUser));
      } else {
        const newUser = { ...DEFAULT_USER, email, firstName: 'User' };
        setUser(newUser);
        localStorage.setItem('nutri_user_profile_v3', JSON.stringify(newUser));
      }
    } catch (e) {
      console.error('Login error:', e);
      const newUser = { ...DEFAULT_USER, email, firstName: 'User' };
      setUser(newUser);
    } finally {
      setTimeout(() => setIsLoading(false), 800);
    }
  };

  const logout = () => {
    setUser(null);
    localStorage.removeItem('nutri_user_profile_v3');
  };

  const updateProfile = (data: Partial<UserProfile>) => {
    setUser(prev => {
      if (!prev) return null;
      const updated = { ...prev, ...data };
      try {
        localStorage.setItem('nutri_user_profile_v3', JSON.stringify(updated));
      } catch (e) {
        console.error('Failed to save profile:', e);
      }
      return updated;
    });
  };

  const generatePlan = () => {
    if (!user) return;
    const newPlan = generateDynamicPlan(user);
    setCurrentPlan(newPlan);
    localStorage.setItem('nutri_active_plan_v3', JSON.stringify(newPlan));
  };

  const integrateFood = (food: any, slot: 'breakfast' | 'lunch' | 'dinner' | 'snack') => {
    if (!food || !user) return;
    try {
      setCurrentPlan(prev => {
        const plan = prev || generateDynamicPlan(user);
        const updatedMeals = { ...(plan.meals || { breakfast: [], lunch: [], dinner: [], snack: [] }) };
        updatedMeals[slot] = [...(updatedMeals[slot] || []), { ...food, id: `integrated-${Date.now()}` }];
        
        const updatedPlan = { ...plan, meals: updatedMeals };
        localStorage.setItem('nutri_active_plan_v3', JSON.stringify(updatedPlan));
        return updatedPlan;
      });
    } catch (e) {
      console.error('Integration Fatal Error:', e);
    }
  };

  const removeFromPlan = (slot: string, mealId: string) => {
    try {
      setCurrentPlan(prev => {
        if (!prev) return null;
        const updatedMeals = { ...prev.meals };
        (updatedMeals as any)[slot] = (updatedMeals as any)[slot].filter((m: any) => m.id !== mealId);
        
        const updatedPlan = { ...prev, meals: updatedMeals };
        localStorage.setItem('nutri_active_plan_v3', JSON.stringify(updatedPlan));
        return updatedPlan;
      });
    } catch (e) {
      console.error('Removal Error:', e);
    }
  };

  return (
    <AuthContext.Provider value={{ 
      user, 
      isLoading, 
      currentPlan, 
      integratedFoods: [], // Keeping for backward compatibility if needed, though mostly unused now
      login, 
      logout, 
      updateProfile, 
      generatePlan, 
      integrateFood,
      removeFromPlan
    }}>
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
