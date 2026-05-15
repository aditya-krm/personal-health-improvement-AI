import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import exerciseData from "../data/exercises.json";
import { isSameDay, loadState, saveState, type PersistedState } from "../lib/storage";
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
  hydrated: boolean;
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

function getDefaultState(today: Date): AppState {
  return {
    day: { date: today, streak: 1 },
    workout: getWorkoutForDate(today),
    nutrition: {
      goals: { calories: 1700, protein: 140, carbs: 180, fat: 55 },
      meals: [],
    },
    hydrated: false,
  };
}

// --- Context ---

const AppContext = createContext<AppContextValue | null>(null);

// --- Provider ---

export function AppProvider({ children }: { children: ReactNode }) {
  const today = useMemo(() => new Date(), []);
  const [state, setState] = useState<AppState>(() => getDefaultState(today));
  const isInitialMount = useRef(true);

  // Load persisted state on mount
  useEffect(() => {
    (async () => {
      const persisted = await loadState();

      if (!persisted) {
        // First time — use defaults
        setState((prev) => ({ ...prev, hydrated: true }));
        return;
      }

      const lastSaved = new Date(persisted.lastSavedDate);
      const isToday = isSameDay(lastSaved, today);

      if (isToday) {
        // Same day — restore everything
        setState({
          day: { date: today, streak: persisted.streak },
          workout: persisted.workout,
          nutrition: {
            goals: persisted.nutrition.goals,
            meals: persisted.nutrition.meals.map((m) => ({
              ...m,
              loggedAt: new Date(m.loggedAt),
            })),
          },
          hydrated: true,
        });
      } else {
        // New day — reset meals & workout, keep streak + goals
        setState({
          day: { date: today, streak: persisted.streak + 1 },
          workout: getWorkoutForDate(today),
          nutrition: {
            goals: persisted.nutrition.goals,
            meals: [],
          },
          hydrated: true,
        });
      }
    })();
  }, [today]);

  // Persist state on every change (after initial hydration)
  useEffect(() => {
    if (isInitialMount.current) {
      isInitialMount.current = false;
      return;
    }

    if (!state.hydrated) return;

    const persisted: PersistedState = {
      lastSavedDate: state.day.date.toISOString(),
      streak: state.day.streak,
      workout: state.workout,
      nutrition: {
        goals: state.nutrition.goals,
        meals: state.nutrition.meals.map((m) => ({
          ...m,
          loggedAt: m.loggedAt.toISOString(),
        })),
      },
    };

    saveState(persisted);
  }, [state]);

  // --- Actions ---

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
