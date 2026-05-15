import { useMemo } from "react";
import { useAppContext } from "../context/AppContext";
import type { NutritionItem } from "../types/nutrition";

export function useNutrition() {
    const { state, addMeal, removeMeal } = useAppContext();
    const { goals, meals } = state.nutrition;

    const totals = useMemo(() => {
        return {
            calories: meals.reduce((sum, m) => sum + m.totalCalories, 0),
            protein: meals.reduce((sum, m) => sum + m.totalProtein, 0),
            carbs: meals.reduce((sum, m) => sum + m.totalCarbs, 0),
            fat: meals.reduce((sum, m) => sum + m.totalFat, 0),
            fiber: meals.reduce((sum, m) => sum + m.totalFiber, 0),
        };
    }, [meals]);

    const remaining = useMemo(() => {
        return {
            calories: Math.max(0, goals.calories - totals.calories),
            protein: Math.max(0, goals.protein - totals.protein),
            carbs: Math.max(0, goals.carbs - totals.carbs),
            fat: Math.max(0, goals.fat - totals.fat),
        };
    }, [goals, totals]);

    const progress = useMemo(() => {
        return {
            calories: Math.min(1, totals.calories / goals.calories),
            protein: Math.min(1, totals.protein / goals.protein),
            carbs: Math.min(1, totals.carbs / goals.carbs),
            fat: Math.min(1, totals.fat / goals.fat),
        };
    }, [goals, totals]);

    const logMeal = (rawInput: string, items: NutritionItem[]) => {
        addMeal(rawInput, items);
    };

    return {
        goals,
        meals,
        totals,
        remaining,
        progress,
        logMeal,
        removeMeal,
    };
}
