import { File, Paths } from "expo-file-system";
import defaultPlan from "../data/exercises.json";

const planFile = new File(Paths.document, "workout_plan.json");

export type WorkoutPlanData = Record<string, Record<string, unknown>>;

/**
 * Load the user's custom workout plan, or fall back to the bundled default.
 */
export async function loadWorkoutPlan(): Promise<WorkoutPlanData> {
  try {
    if (planFile.exists) {
      const raw = await planFile.text();
      return JSON.parse(raw) as WorkoutPlanData;
    }
  } catch (err) {
    console.error("[workoutPlan] Failed to load custom plan:", err);
  }
  return defaultPlan as unknown as WorkoutPlanData;
}

/**
 * Save a modified workout plan to disk.
 */
export function saveWorkoutPlan(data: WorkoutPlanData): void {
  try {
    planFile.write(JSON.stringify(data, null, 2));
  } catch (err) {
    console.error("[workoutPlan] Failed to save plan:", err);
  }
}

/**
 * Reset to the bundled default plan (deletes custom file).
 */
export function resetWorkoutPlan(): void {
  try {
    if (planFile.exists) {
      planFile.delete();
    }
  } catch (err) {
    console.error("[workoutPlan] Failed to reset plan:", err);
  }
}

/**
 * Import a plan from a JSON string (e.g. from file picker).
 */
export function importWorkoutPlan(jsonString: string): WorkoutPlanData | null {
  try {
    const parsed = JSON.parse(jsonString) as WorkoutPlanData;
    // Basic validation: check it has at least one day key
    const validDays = ["monday", "tuesday", "wednesday", "thursday", "friday", "saturday", "sunday"];
    const keys = Object.keys(parsed);
    const hasValidDay = keys.some((k) => validDays.includes(k));
    if (!hasValidDay) {
      throw new Error("JSON must contain at least one day key (monday-sunday)");
    }
    saveWorkoutPlan(parsed);
    return parsed;
  } catch (err) {
    console.error("[workoutPlan] Failed to import plan:", err);
    return null;
  }
}
