import { Ionicons } from "@expo/vector-icons";
import { useEffect, useRef, useState } from "react";
import { Animated, Text, TouchableOpacity, View } from "react-native";
import { useWorkout } from "../hooks/useWorkout";

export function WorkoutCard() {
  const { title, exercises, toggleExercise } = useWorkout();
  const allDone = exercises.length > 0 && exercises.every((ex) => ex.done);
  const completedCount = exercises.filter((ex) => ex.done).length;

  // Start expanded, auto-collapse when all done
  const [expanded, setExpanded] = useState(!allDone);
  const rotation = useRef(new Animated.Value(allDone ? 1 : 0)).current;

  // Auto-collapse when all exercises are completed
  useEffect(() => {
    if (allDone && expanded) {
      collapse();
    }
  }, [allDone]);

  const collapse = () => {
    Animated.timing(rotation, {
      toValue: 1,
      duration: 200,
      useNativeDriver: true,
    }).start();
    setExpanded(false);
  };

  const expand = () => {
    Animated.timing(rotation, {
      toValue: 0,
      duration: 200,
      useNativeDriver: true,
    }).start();
    setExpanded(true);
  };

  const toggle = () => {
    if (expanded) collapse();
    else expand();
  };

  const rotateInterpolate = rotation.interpolate({
    inputRange: [0, 1],
    outputRange: ["0deg", "180deg"],
  });

  return (
    <View className="bg-neutral-900 rounded-2xl overflow-hidden mb-4">
      {/* Header — always visible, tappable */}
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
              {completedCount}/{exercises.length}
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
          <Text className="text-green-400 text-xl font-bold mb-4">{title}</Text>
          <View className="gap-3">
            {exercises.map((exercise, index) => (
              <TouchableOpacity
                key={index}
                className="flex-row items-center gap-3"
                onPress={() => toggleExercise(index)}
                activeOpacity={0.7}
              >
                <View
                  className={`w-7 h-7 rounded-full border-2 border-green-400 justify-center items-center ${exercise.done ? "bg-green-400" : ""
                    }`}
                >
                  {exercise.done && (
                    <Ionicons name="checkmark" size={14} color="#000" />
                  )}
                </View>
                <Text
                  className={`text-base ${exercise.done ? "text-neutral-500 line-through" : "text-white"
                    }`}
                >
                  {exercise.name}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>
      )}
    </View>
  );
}
