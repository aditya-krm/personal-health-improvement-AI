import { Ionicons } from "@expo/vector-icons";
import { useState } from "react";
import { Text, TextInput, TouchableOpacity, View } from "react-native";
import { useNutrition } from "../hooks/useNutrition";

export function FoodLogCard() {
    const [foodInput, setFoodInput] = useState("");
    const { meals, logMeal } = useNutrition();

    const handleAdd = () => {
        if (!foodInput.trim()) return;

        // TODO: Replace with LLM API call to parse nutrition
        // For now, add a placeholder entry
        logMeal(foodInput, [
            {
                name: foodInput,
                quantity: "1 serving",
                calories: 200,
                protein: 10,
                carbs: 25,
                fat: 8,
                fiber: 3,
            },
        ]);
        setFoodInput("");
    };

    // Show last 3 meals, most recent first
    const recentMeals = [...meals].reverse().slice(0, 3);

    return (
        <View className="bg-neutral-900 rounded-2xl p-5 mb-4">
            <View className="flex-row items-center gap-2 mb-3">
                <Ionicons name="restaurant-outline" size={20} color="#4ade80" />
                <Text className="text-white text-base font-semibold">Log Food</Text>
            </View>
            <TextInput
                className="bg-neutral-800 rounded-xl px-4 py-3.5 text-white text-base mb-3"
                placeholder="Type what you ate..."
                placeholderTextColor="#666"
                value={foodInput}
                onChangeText={setFoodInput}
            />
            <TouchableOpacity
                className="bg-green-400 rounded-xl py-3.5 items-center mb-4"
                activeOpacity={0.8}
                onPress={handleAdd}
            >
                <Text className="text-black text-base font-bold">ADD</Text>
            </TouchableOpacity>

            <View className="gap-2.5">
                {recentMeals.map((meal) => (
                    <View key={meal.id} className="flex-row items-center gap-2">
                        <Ionicons name="ellipse" size={6} color="#4ade80" />
                        <Text className="text-neutral-400 text-sm">
                            {meal.rawInput} - {meal.totalCalories} kcal
                        </Text>
                    </View>
                ))}
            </View>
        </View>
    );
}
