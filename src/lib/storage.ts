import { File, Paths } from "expo-file-system";
import type { WorkoutState } from "../types/workout";

const stateFile = new File(Paths.document, "app_state.json");

/**
 * Shape of data we persist to disk.
 * Dates are stored as ISO strings for JSON compatibility.
 */
export interface PersistedState {
  /** ISO date string of when this data was last saved */
  lastSavedDate: string;
  streak: number;
  workout: WorkoutState;
  nutrition: {
    goals: {
      calories: number;
      protein: number;
      carbs: number;
      fat: number;
    };
    meals: {
      id: string;
      rawInput: string;
      items: {
        name: string;
        quantity: string;
        calories: number;
        protein: number;
        carbs: number;
        fat: number;
        fiber: number;
      }[];
      totalCalories: number;
      totalProtein: number;
      totalCarbs: number;
      totalFat: number;
      totalFiber: number;
      loggedAt: string;
    }[];
  };
  activity?: {
    steps: number;
    stepsGoal: number;
  };
}

export async function saveState(data: PersistedState): Promise<void> {
  try {
    stateFile.write(JSON.stringify(data));
  } catch (err) {
    console.error("[storage] Failed to save state:", err);
  }
}

export async function loadState(): Promise<PersistedState | null> {
  try {
    if (!stateFile.exists) return null;

    const raw = await stateFile.text();
    return JSON.parse(raw) as PersistedState;
  } catch (err) {
    console.error("[storage] Failed to load state:", err);
    return null;
  }
}

export async function clearState(): Promise<void> {
  try {
    if (stateFile.exists) {
      stateFile.delete();
    }
  } catch (err) {
    console.error("[storage] Failed to clear state:", err);
  }
}

/**
 * Check if two dates are the same calendar day.
 */
export function isSameDay(a: Date, b: Date): boolean {
  return (
    a.getFullYear() === b.getFullYear() &&
    a.getMonth() === b.getMonth() &&
    a.getDate() === b.getDate()
  );
}
