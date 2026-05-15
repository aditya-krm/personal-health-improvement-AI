import { useMemo } from "react";
import { useAppContext } from "../context/AppContext";

/** Approx calories burned per exercise completed (gym average) */
const CALS_PER_EXERCISE = 50;
/** Approx calories burned per 1000 steps */
const CALS_PER_1000_STEPS = 40;

export function useActivity() {
    const { state, setSteps } = useAppContext();
    const { activity, workout, nutrition } = state;

    const completedExercises = workout.exercises.filter((ex) => ex.done).length;

    const burnedCalories = useMemo(() => {
        const fromWorkout = completedExercises * CALS_PER_EXERCISE;
        const fromSteps = Math.round((activity.steps / 1000) * CALS_PER_1000_STEPS);
        return {
            workout: fromWorkout,
            steps: fromSteps,
            total: fromWorkout + fromSteps,
        };
    }, [completedExercises, activity.steps]);

    const netCalories = useMemo(() => {
        const consumed = nutrition.meals.reduce((sum, m) => sum + m.totalCalories, 0);
        return consumed - burnedCalories.total;
    }, [nutrition.meals, burnedCalories.total]);

    const stepsProgress = useMemo(() => {
        return Math.min(1, activity.steps / activity.stepsGoal);
    }, [activity.steps, activity.stepsGoal]);

    return {
        steps: activity.steps,
        stepsGoal: activity.stepsGoal,
        stepsProgress,
        burnedCalories,
        netCalories,
        completedExercises,
        setSteps,
    };
}
