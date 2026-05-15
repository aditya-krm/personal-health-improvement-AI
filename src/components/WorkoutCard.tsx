import { Ionicons } from "@expo/vector-icons";
import { useEffect, useRef, useState } from "react";
import { Animated, Text, TouchableOpacity, View } from "react-native";
import { useWorkout } from "../hooks/useWorkout";
import type { WorkoutExercise } from "../types/workout";

export function WorkoutCard() {
  const {
    focus,
    totalTimeMin,
    cardioExercises,
    daywiseExercises,
    allDone,
    completedCount,
    totalCount,
    toggleExercise,
    exercises,
  } = useWorkout();

  const [expanded, setExpanded] = useState(!allDone);
  const rotation = useRef(new Animated.Value(allDone ? 1 : 0)).current;

  useEffect(() => {
    if (allDone && expanded) {
      collapse();
    }
  }, [allDone]);

  const collapse = () => {
    Animated.timing(rotation, { toValue: 1, duration: 200, useNativeDriver: true }).start();
    setExpanded(false);
  };

  const expand = () => {
    Animated.timing(rotation, { toValue: 0, duration: 200, useNativeDriver: true }).start();
    setExpanded(true);
  };

  const toggle = () => (expanded ? collapse() : expand());

  const rotateInterpolate = rotation.interpolate({
    inputRange: [0, 1],
    outputRange: ["0deg", "180deg"],
  });

  // Get the global index for toggling
  const getGlobalIndex = (exercise: WorkoutExercise) => exercises.indexOf(exercise);

  return (
    <View className="bg-neutral-900 rounded-2xl overflow-hidden mb-4">
      {/* Header */}
      <TouchableOpacity
        onPress={toggle}
        activeOpacity={0.7}
        className="flex-row items-center justify-between p-5"
      >
        <View className="flex-row items-center gap-2 flex-1">
          <Ionicons name="barbell-outline" size={20} color="#4ade80" />
          <Text className="text-white text-base font-semibold">Today's Workout</Text>
          {allDone && (
            <View className="bg-green-400/20 px-2 py-0.5 rounded-md ml-2">
              <Text className="text-green-400 text-xs font-semibold">Completed</Text>
            </View>
          )}
        </View>
        <View className="flex-row items-center gap-2">
          {!allDone && (
            <Text className="text-neutral-500 text-xs">
              {completedCount}/{totalCount}
            </Text>
          )}
          <Animated.View style={{ transform: [{ rotate: rotateInterpolate }] }}>
            <Ionicons name="chevron-down" size={16} color="#888" />
          </Animated.View>
        </View>
      </TouchableOpacity>

      {/* Expanded content */}
      {expanded && (
        <View className="px-5 pb-5">
          {/* Focus + time */}
          <View className="flex-row items-center justify-between mb-4">
            <Text className="text-green-400 text-xl font-bold">{focus}</Text>
            <View className="flex-row items-center gap-1">
              <Ionicons name="time-outline" size={14} color="#888" />
              <Text className="text-neutral-500 text-xs">{totalTimeMin} min</Text>
            </View>
          </View>

          {/* Cardio section */}
          {cardioExercises.length > 0 && (
            <View className="mb-5">
              <View className="flex-row items-center gap-1.5 mb-3">
                <Ionicons name="heart-outline" size={14} color="#f97316" />
                <Text className="text-orange-400 text-sm font-semibold">Cardio & Core</Text>
              </View>
              <View className="gap-2.5">
                {cardioExercises.map((exercise) => (
                  <ExerciseRow
                    key={getGlobalIndex(exercise)}
                    exercise={exercise}
                    onToggle={() => toggleExercise(getGlobalIndex(exercise))}
                  />
                ))}
              </View>
            </View>
          )}

          {/* Daywise section */}
          {daywiseExercises.length > 0 && (
            <View>
              <View className="flex-row items-center gap-1.5 mb-3">
                <Ionicons name="fitness-outline" size={14} color="#60a5fa" />
                <Text className="text-blue-400 text-sm font-semibold">{focus} Exercises</Text>
              </View>
              <View className="gap-2.5">
                {daywiseExercises.map((exercise) => (
                  <ExerciseRow
                    key={getGlobalIndex(exercise)}
                    exercise={exercise}
                    onToggle={() => toggleExercise(getGlobalIndex(exercise))}
                  />
                ))}
              </View>
            </View>
          )}
        </View>
      )}
    </View>
  );
}

function ExerciseRow({ exercise, onToggle }: { exercise: WorkoutExercise; onToggle: () => void }) {
  return (
    <TouchableOpacity
      className="flex-row items-start gap-3"
      onPress={onToggle}
      activeOpacity={0.7}
    >
      <View
        className={`w-6 h-6 rounded-full border-2 border-green-400 justify-center items-center mt-0.5 ${exercise.done ? "bg-green-400" : ""
          }`}
      >
        {exercise.done && <Ionicons name="checkmark" size={12} color="#000" />}
      </View>
      <View className="flex-1">
        <Text
          className={`text-sm font-medium ${exercise.done ? "text-neutral-500 line-through" : "text-white"
            }`}
        >
          {exercise.name}
        </Text>
        {exercise.detail !== "" && (
          <Text className="text-neutral-500 text-xs mt-0.5">{exercise.detail}</Text>
        )}
        {exercise.notes && (
          <Text className="text-neutral-600 text-xs italic mt-0.5">{exercise.notes}</Text>
        )}
        {/* Sub-exercises for circuit type */}
        {exercise.subExercises && exercise.subExercises.length > 0 && (
          <View className="mt-1.5 ml-2 gap-1">
            {exercise.subExercises.map((sub, i) => (
              <View key={i} className="flex-row items-center gap-1.5">
                <Text className="text-neutral-600 text-[10px]">▸</Text>
                <Text className="text-neutral-400 text-xs">{sub}</Text>
              </View>
            ))}
          </View>
        )}
      </View>
    </TouchableOpacity>
  );
}
