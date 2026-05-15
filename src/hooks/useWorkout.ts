import { useMemo } from "react";
import { useAppContext } from "../context/AppContext";

export function useWorkout() {
    const { state, toggleExercise } = useAppContext();
    const { workout } = state;

    const cardioExercises = useMemo(
        () => workout.exercises.filter((ex) => ex.section === "cardio"),
        [workout.exercises]
    );

    const daywiseExercises = useMemo(
        () => workout.exercises.filter((ex) => ex.section === "daywise"),
        [workout.exercises]
    );

    const allDone = workout.exercises.length > 0 && workout.exercises.every((ex) => ex.done);
    const completedCount = workout.exercises.filter((ex) => ex.done).length;
    const totalCount = workout.exercises.length;

    return {
        focus: workout.focus,
        totalTimeMin: workout.totalTimeMin,
        exercises: workout.exercises,
        cardioExercises,
        daywiseExercises,
        allDone,
        completedCount,
        totalCount,
        toggleExercise,
    };
}
