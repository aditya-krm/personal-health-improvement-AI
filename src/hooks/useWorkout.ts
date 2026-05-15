import { useAppContext } from "../context/AppContext";

export function useWorkout() {
    const { state, toggleExercise } = useAppContext();

    return {
        title: state.workout.title,
        exercises: state.workout.exercises,
        toggleExercise,
    };
}
