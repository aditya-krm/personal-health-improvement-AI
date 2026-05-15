/**
 * A single exercise item that can be checked off.
 * Flattened from the JSON — includes display info for the UI.
 */
export interface WorkoutExercise {
    name: string;
    done: boolean;
    /** Which section this belongs to */
    section: "cardio" | "daywise";
    /** Display detail string, e.g. "4×10 · 90s rest" */
    detail: string;
    /** Optional notes */
    notes?: string;
    /** For circuit-type exercises, sub-exercises list */
    subExercises?: string[];
}

export interface WorkoutState {
    focus: string;
    totalTimeMin: number;
    exercises: WorkoutExercise[];
}
