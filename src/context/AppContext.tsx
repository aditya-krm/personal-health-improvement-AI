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
import type { WorkoutExercise, WorkoutState } from "../types/workout";

// --- Types ---

interface DayState {
  date: Date;
  streak: number;
}

interface NutritionState {
  goals: NutritionGoals;
  meals: MealEntry[];
}

interface ActivityState {
  steps: number;
  stepsGoal: number;
}

interface AppState {
  day: DayState;
  workout: WorkoutState;
  nutrition: NutritionState;
  activity: ActivityState;
  hydrated: boolean;
}

interface AppContextValue {
  state: AppState;
  setStreak: (streak: number) => void;
  toggleExercise: (index: number) => void;
  addMeal: (rawInput: string, items: NutritionItem[]) => void;
  removeMeal: (id: string) => void;
  setSteps: (steps: number) => void;
}

// --- Helpers ---

const DAYS = ["sunday", "monday", "tuesday", "wednesday", "thursday", "friday", "saturday"] as const;

function formatExerciseDetail(ex: Record<string, unknown>): string {
  // HIIT type
  if (ex.type === "hiit") {
    return `${ex.rounds} rounds · ${ex.work_sec}s work / ${ex.rest_sec}s rest · ${ex.cycles} cycles`;
  }
  // Circuit type
  if (ex.type === "circuit") {
    return `${ex.rounds} rounds · ${ex.work_sec}s work / ${ex.rest_sec}s rest`;
  }
  // Duration-based (treadmill, stretching, etc.)
  if (ex.duration_min) {
    return `${ex.duration_min} min`;
  }
  // Duration in seconds (plank)
  if (ex.duration_sec && ex.sets) {
    return `${ex.sets}×${ex.duration_sec}s · ${ex.rest_sec}s rest`;
  }
  // Standard sets × reps
  if (ex.sets && ex.reps) {
    return `${ex.sets}×${ex.reps} · ${ex.rest_sec}s rest`;
  }
  return "";
}

function parseExercises(items: Record<string, unknown>[], section: "cardio" | "daywise"): WorkoutExercise[] {
  return items.map((ex) => ({
    name: ex.name as string,
    done: false,
    section,
    detail: formatExerciseDetail(ex),
    notes: ex.notes as string | undefined,
    subExercises: (ex.exercises as string[] | undefined) ?? undefined,
  }));
}

function getWorkoutForDate(date: Date): WorkoutState {
  const dayKey = DAYS[date.getDay()] as keyof typeof exerciseData;
  const dayData = exerciseData[dayKey] as Record<string, unknown>;

  const cardioItems = (dayData.cardio as Record<string, unknown>[]) ?? [];
  const daywiseItems = (dayData.daywise as Record<string, unknown>[]) ?? [];

  const exercises: WorkoutExercise[] = [
    ...parseExercises(cardioItems, "cardio"),
    ...parseExercises(daywiseItems, "daywise"),
  ];

  return {
    focus: dayData.focus as string,
    totalTimeMin: (dayData.total_time_min as number) ?? 0,
    exercises,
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
    activity: {
      steps: 0,
      stepsGoal: 10000,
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
        setState((prev) => ({ ...prev, hydrated: true }));
        return;
      }

      const lastSaved = new Date(persisted.lastSavedDate);
      const isToday = isSameDay(lastSaved, today);

      if (isToday) {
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
          activity: persisted.activity ?? { steps: 0, stepsGoal: 10000 },
          hydrated: true,
        });
      } else {
        setState({
          day: { date: today, streak: persisted.streak + 1 },
          workout: getWorkoutForDate(today),
          nutrition: {
            goals: persisted.nutrition.goals,
            meals: [],
          },
          activity: {
            steps: 0,
            stepsGoal: persisted.activity?.stepsGoal ?? 10000,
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
      activity: state.activity,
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

  const setSteps = (steps: number) => {
    setState((prev) => ({
      ...prev,
      activity: { ...prev.activity, steps },
    }));
  };

  return (
    <AppContext.Provider value={{ state, setStreak, toggleExercise, addMeal, removeMeal, setSteps }}>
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
