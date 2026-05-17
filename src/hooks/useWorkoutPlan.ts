import { useCallback, useEffect, useState } from "react";
import { useAppContext } from "../context/AppContext";
import {
  importWorkoutPlan,
  loadWorkoutPlan,
  resetWorkoutPlan,
  saveWorkoutPlan,
  type WorkoutPlanData,
} from "../lib/workoutPlan";

export function useWorkoutPlan() {
  const { refreshWorkout } = useAppContext();
  const [plan, setPlan] = useState<WorkoutPlanData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      const data = await loadWorkoutPlan();
      setPlan(data);
      setLoading(false);
    })();
  }, []);

  const removeExercise = useCallback(
    async (dayKey: string, section: "cardio" | "daywise", exerciseIndex: number) => {
      if (!plan) return;
      const dayData = { ...plan[dayKey] };
      const sectionData = [...((dayData[section] as Record<string, unknown>[]) ?? [])];
      sectionData.splice(exerciseIndex, 1);
      dayData[section] = sectionData;
      const updated = { ...plan, [dayKey]: dayData };
      setPlan(updated);
      saveWorkoutPlan(updated);
      await refreshWorkout();
    },
    [plan, refreshWorkout]
  );

  const editExercise = useCallback(
    async (
      dayKey: string,
      section: "cardio" | "daywise",
      exerciseIndex: number,
      updatedExercise: Record<string, unknown>
    ) => {
      if (!plan) return;
      const dayData = { ...plan[dayKey] };
      const sectionData = [...((dayData[section] as Record<string, unknown>[]) ?? [])];
      sectionData[exerciseIndex] = updatedExercise;
      dayData[section] = sectionData;
      const updated = { ...plan, [dayKey]: dayData };
      setPlan(updated);
      saveWorkoutPlan(updated);
      await refreshWorkout();
    },
    [plan, refreshWorkout]
  );

  const importPlan = useCallback(
    async (jsonString: string): Promise<boolean> => {
      const result = importWorkoutPlan(jsonString);
      if (result) {
        setPlan(result);
        await refreshWorkout();
        return true;
      }
      return false;
    },
    [refreshWorkout]
  );

  const resetPlan = useCallback(async () => {
    resetWorkoutPlan();
    const data = await loadWorkoutPlan();
    setPlan(data);
    await refreshWorkout();
  }, [refreshWorkout]);

  return {
    plan,
    loading,
    removeExercise,
    editExercise,
    importPlan,
    resetPlan,
  };
}
