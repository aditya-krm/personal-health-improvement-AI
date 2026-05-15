import { Ionicons } from "@expo/vector-icons";
import { useRef, useState } from "react";
import { Animated, Text, TouchableOpacity, View } from "react-native";
import type { MealEntry } from "../types/nutrition";

interface MealAccordionProps {
  meal: MealEntry;
  onDelete: (id: string) => void;
}

export function MealAccordion({ meal, onDelete }: MealAccordionProps) {
  const [expanded, setExpanded] = useState(false);
  const rotation = useRef(new Animated.Value(0)).current;

  const toggle = () => {
    Animated.timing(rotation, {
      toValue: expanded ? 0 : 1,
      duration: 200,
      useNativeDriver: true,
    }).start();
    setExpanded(!expanded);
  };

  const rotateInterpolate = rotation.interpolate({
    inputRange: [0, 1],
    outputRange: ["0deg", "180deg"],
  });

  return (
    <View className="bg-neutral-800 rounded-xl overflow-hidden">
      {/* Header row */}
      <TouchableOpacity
        onPress={toggle}
        activeOpacity={0.7}
        className="flex-row items-center justify-between px-4 py-3.5"
      >
        <View className="flex-row items-center gap-2 flex-1">
          <Ionicons name="ellipse" size={8} color="#4ade80" />
          <Text className="text-white text-base font-medium flex-1" numberOfLines={1}>
            {meal.rawInput}
          </Text>
        </View>
        <View className="flex-row items-center gap-2">
          <Text className="text-green-400 text-base font-semibold">
            {meal.totalCalories} kcal
          </Text>
          <Animated.View style={{ transform: [{ rotate: rotateInterpolate }] }}>
            <Ionicons name="chevron-down" size={18} color="#888" />
          </Animated.View>
        </View>
      </TouchableOpacity>

      {/* Expanded content */}
      {expanded && (
        <View className="px-4 pb-4">
          {/* Macro summary */}
          <View className="flex-row justify-between mb-3 bg-neutral-900 rounded-lg px-4 py-3">
            <MacroPill label="Protein" value={meal.totalProtein} unit="g" />
            <MacroPill label="Carbs" value={meal.totalCarbs} unit="g" />
            <MacroPill label="Fat" value={meal.totalFat} unit="g" />
            <MacroPill label="Fiber" value={meal.totalFiber} unit="g" />
          </View>

          {/* Individual items */}
          {meal.items.length > 1 && (
            <View className="gap-2.5 mb-3">
              {meal.items.map((item, index) => (
                <View key={index} className="flex-row items-center justify-between">
                  <View className="flex-row items-center gap-2 flex-1">
                    <Text className="text-neutral-500 text-sm">•</Text>
                    <Text className="text-neutral-300 text-sm flex-1">
                      {item.name} ({item.quantity})
                    </Text>
                  </View>
                  <Text className="text-neutral-400 text-sm">{item.calories} kcal</Text>
                </View>
              ))}
            </View>
          )}

          {/* Single item detail */}
          {meal.items.length === 1 && (
            <View className="mb-3">
              <Text className="text-neutral-400 text-sm">
                {meal.items[0].name} · {meal.items[0].quantity}
              </Text>
            </View>
          )}

          {/* Delete button */}
          <TouchableOpacity
            onPress={() => onDelete(meal.id)}
            activeOpacity={0.7}
            className="flex-row items-center justify-center gap-1.5 py-2.5 border border-neutral-700 rounded-lg"
          >
            <Ionicons name="trash-outline" size={16} color="#f87171" />
            <Text className="text-red-400 text-sm font-medium">Remove</Text>
          </TouchableOpacity>
        </View>
      )}
    </View>
  );
}

function MacroPill({ label, value, unit }: { label: string; value: number; unit: string }) {
  return (
    <View className="items-center">
      <Text className="text-white text-sm font-semibold">
        {value}{unit}
      </Text>
      <Text className="text-neutral-500 text-xs">{label}</Text>
    </View>
  );
}
