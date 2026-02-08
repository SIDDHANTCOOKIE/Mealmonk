export enum Goal {
  BULK = 'BULK',
  CUT = 'CUT',
  MAINTAIN = 'MAINTAIN'
}

export enum ActivityLevel {
  SEDENTARY = 'SEDENTARY',
  LIGHT = 'LIGHT',
  MODERATE = 'MODERATE',
  ACTIVE = 'ACTIVE',
  ATHLETE = 'ATHLETE'
}

export enum Gender {
  MALE = 'MALE',
  FEMALE = 'FEMALE',
  OTHER = 'OTHER'
}

export enum DietaryType {
  VEG = 'VEGETARIAN',
  NON_VEG = 'NON_VEGETARIAN',
  EGGETARIAN = 'EGGETARIAN'
}

export enum AppTheme {
  STANDARD = 'STANDARD',
  ARNOLD = 'ARNOLD'
}

export type MealStatus = 'PENDING' | 'CONSUMED' | 'MISSED';

export interface UserProfile {
  name: string;
  age: number;
  height: number; // cm
  weight: number; // kg
  weightGoal?: number; // kg
  gender: Gender;
  goal: Goal;
  activityLevel: ActivityLevel;
  dietaryType: DietaryType;
  dietaryPreferences: string[];
  allergies: string[];
  theme: AppTheme;
  bmr: number;
  tdee: number;
  targetCalories: number;
  macros: {
    protein: number;
    carbs: number;
    fats: number;
  };
}

export interface MealItem {
  name: string;
  calories: number;
  protein: number;
  carbs: number;
  fats: number;
  portion: string;
  ingredients?: string[];
  aiReasoning?: string;
  status?: MealStatus;
}

export interface DailyPlan {
  date: string;
  breakfast: MealItem;
  lunch: MealItem;
  dinner: MealItem;
  snacks: MealItem[];
  totalCalories: number;
  totalProtein: number;
}

export type ViewState = 
  | 'landing'
  | 'onboarding'
  | 'dashboard'
  | 'meals'
  | 'progress'
  | 'auth'
  | 'profile';

export interface AuthState {
  isAuthenticated: boolean;
  user: UserProfile | null;
}