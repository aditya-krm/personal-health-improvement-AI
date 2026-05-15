import { Ionicons } from "@expo/vector-icons";
import { useState } from "react";
import { ActivityIndicator, Text, TextInput, TouchableOpacity, View } from "react-native";
import { useError } from "../context/ErrorContext";
import { useNutrition } from "../hooks/useNutrition";
import { analyzeFood } from "../lib/analyzeFood";
import { MealAccordion } from "./MealAccordion";

export function FoodLogCard() {
  const [foodInput, setFoodInput] = useState("");
  const [loading, setLoading] = useState(false);
  const { meals, logMeal, removeMeal } = useNutrition();
  const { showError } = useError();

  const handleAdd = async () => {
    const trimmed = foodInput.trim();
    if (!trimmed) return;

    setLoading(true);

    try {
      const result = await analyzeFood(trimmed);

      if (result) {
        logMeal(trimmed, result.items);
        setFoodInput("");
      } else {
        showError("Couldn't analyze food. Please try again.");
      }
    } catch (err) {
      showError(
        err instanceof Error ? err.message : "Something went wrong while logging food."
      );
    } finally {
      setLoading(false);
    }
  };

  const sortedMeals = [...meals].reverse();

  return (
    <View className="bg-neutral-900 rounded-2xl p-5 mb-4">
      <View className="flex-row items-center gap-2 mb-4">
        <Ionicons name="restaurant-outline" size={22} color="#4ade80" />
        <Text className="text-white text-lg font-semibold">Log Food</Text>
      </View>
      <TextInput
        className="bg-neutral-800 rounded-xl px-4 py-4 text-white text-lg mb-3"
        placeholder="Type what you ate..."
        placeholderTextColor="#666"
        value={foodInput}
        onChangeText={setFoodInput}
        editable={!loading}
      />
      <TouchableOpacity
        className={`rounded-xl py-4 items-center mb-5 ${loading ? "bg-green-400/50" : "bg-green-400"}`}
        activeOpacity={0.8}
        onPress={handleAdd}
        disabled={loading}
      >
        {loading ? (
          <ActivityIndicator color="#000" />
        ) : (
          <Text className="text-black text-lg font-bold">ADD</Text>
        )}
      </TouchableOpacity>

      <View className="gap-2.5">
        {sortedMeals.length === 0 ? (
          <Text className="text-neutral-500 text-base">No meals logged yet today.</Text>
        ) : (
          sortedMeals.map((meal) => (
            <MealAccordion key={meal.id} meal={meal} onDelete={removeMeal} />
          ))
        )}
      </View>
    </View>
  );
}
