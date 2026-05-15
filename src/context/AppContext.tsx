import { createContext, useContext, useMemo, useState, type ReactNode } from "react";
import exerciseData from "../data/exercises.json";
import type { MealEntry, NutritionGoals, NutritionItem } from "../types/nutrition";

// --- Types ---

interface DayState {
  date: Date;
  streak: number;
}

interface Exercise {
  name: string;
  done: boolean;
}

interface WorkoutState {
  title: string;
  exercises: Exercise[];
}

interface NutritionState {
  goals: NutritionGoals;
  meals: MealEntry[];
}

interface AppState {
  day: DayState;
  workout: WorkoutState;
  nutrition: NutritionState;
}

interface AppContextValue {
  state: AppState;
  setStreak: (streak: number) => void;
  toggleExercise: (index: number) => void;
  addMeal: (rawInput: string, items: NutritionItem[]) => void;
  removeMeal: (id: string) => void;
}

// --- Helpers ---

const DAYS = ["sunday", "monday", "tuesday", "wednesday", "thursday", "friday", "saturday"] as const;

function getWorkoutForDate(date: Date): WorkoutState {
  const dayKey = DAYS[date.getDay()] as keyof typeof exerciseData;
  const dayData = exerciseData[dayKey];

  return {
    title: dayData.title,
    exercises: dayData.exercises.map((name) => ({ name, done: false })),
  };
}

function generateId(): string {
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
}

// --- Context ---

const AppContext = createContext<AppContextValue | null>(null);

// --- Provider ---

export function AppProvider({ children }: { children: ReactNode }) {
  const today = useMemo(() => new Date(), []);

  const [state, setState] = useState<AppState>(() => ({
    day: {
      date: today,
      streak: 7,
    },
    workout: getWorkoutForDate(today),
    nutrition: {
      goals: {
        calories: 1700,
        protein: 140,
        carbs: 180,
        fat: 55,
      },
      meals: [
        // Hardcoded sample meals for now — will be replaced by AI-logged entries
        {
          id: "sample-1",
          rawInput: "Oatmeal with milk",
          items: [{ name: "Oatmeal", quantity: "100g", calories: 310, protein: 11, carbs: 54, fat: 7, fiber: 8 }],
          totalCalories: 310,
          totalProtein: 11,
          totalCarbs: 54,
          totalFat: 7,
          totalFiber: 8,
          loggedAt: new Date(),
        },
        {
          id: "sample-2",
          rawInput: "Protein Shake",
          items: [{ name: "Protein Shake", quantity: "1 scoop + milk", calories: 250, protein: 30, carbs: 12, fat: 5, fiber: 1 }],
          totalCalories: 250,
          totalProtein: 30,
          totalCarbs: 12,
          totalFat: 5,
          totalFiber: 1,
          loggedAt: new Date(),
        },
      ],
    },
  }));

  const setStreak = (streak: number) => {
    setState((prev) => ({
      ...prev,
      day: { ...prev.day, streak },
    }));
  };

  const toggleExercise = (index: number) => {
    setState((prev) => ({
      ...prev,
      workout: {
        ...prev.workout,
        exercises: prev.workout.exercises.map((ex, i) =>
          i === index ? { ...ex, done: !ex.done } : ex
        ),
      },
    }));
  };

  const addMeal = (rawInput: string, items: NutritionItem[]) => {
    const totalCalories = items.reduce((sum, item) => sum + item.calories, 0);
    const totalProtein = items.reduce((sum, item) => sum + item.protein, 0);
    const totalCarbs = items.reduce((sum, item) => sum + item.carbs, 0);
    const totalFat = items.reduce((sum, item) => sum + item.fat, 0);
    const totalFiber = items.reduce((sum, item) => sum + item.fiber, 0);

    const newMeal: MealEntry = {
      id: generateId(),
      rawInput,
      items,
      totalCalories,
      totalProtein,
      totalCarbs,
      totalFat,
      totalFiber,
      loggedAt: new Date(),
    };

    setState((prev) => ({
      ...prev,
      nutrition: {
        ...prev.nutrition,
        meals: [...prev.nutrition.meals, newMeal],
      },
    }));
  };

  const removeMeal = (id: string) => {
    setState((prev) => ({
      ...prev,
      nutrition: {
        ...prev.nutrition,
        meals: prev.nutrition.meals.filter((m) => m.id !== id),
      },
    }));
  };

  return (
    <AppContext.Provider value={{ state, setStreak, toggleExercise, addMeal, removeMeal }}>
      {children}
    </AppContext.Provider>
  );
}

// --- Hook ---

export function useAppContext() {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error("useAppContext must be used within an AppProvider");
  }
  return context;
}
