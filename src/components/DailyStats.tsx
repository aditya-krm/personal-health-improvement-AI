import { Ionicons } from "@expo/vector-icons";
import { useState } from "react";
import { Text, TextInput, View } from "react-native";
import { useActivity } from "../hooks/useActivity";
import { useNutrition } from "../hooks/useNutrition";

export function DailyStats() {
    const { totals, goals, remaining, progress } = useNutrition();
    const { steps, stepsGoal, stepsProgress, burnedCalories, netCalories, setSteps } = useActivity();
    const [editingSteps, setEditingSteps] = useState(false);
    const [stepsInput, setStepsInput] = useState("");

    const handleStepsSave = () => {
        const parsed = parseInt(stepsInput, 10);
        if (!isNaN(parsed) && parsed >= 0) {
            setSteps(parsed);
        }
        setEditingSteps(false);
        setStepsInput("");
    };

    return (
        <View className="mb-6">
            {/* Main calorie ring */}
            <View className="items-center mb-6">
                <View className="w-48 h-48 rounded-full border-[10px] border-neutral-800 justify-center items-center relative">
                    {/* Progress arc */}
                    <View
                        className="absolute w-48 h-48 rounded-full border-[10px] border-transparent border-t-green-400 border-r-green-400 -top-[10px] -left-[10px]"
                        style={{
                            transform: [{ rotate: `${(progress.calories - 0.25) * 360}deg` }],
                            opacity: progress.calories > 0 ? 1 : 0.3,
                        }}
                    />
                    <View className="items-center">
                        <Text className="text-white text-2xl font-bold">
                            {totals.calories}
                        </Text>
                        <Text className="text-neutral-400 text-sm">
                            / {goals.calories} kcal
                        </Text>
                        <Text className="text-neutral-500 text-xs mt-1">
                            {remaining.calories} remaining
                        </Text>
                    </View>
                </View>
            </View>

            {/* Stats grid */}
            <View className="flex-row gap-3 mb-3">
                {/* Steps card */}
                <View className="flex-1 bg-neutral-900 rounded-xl p-4">
                    <View className="flex-row items-center gap-1.5 mb-2">
                        <Ionicons name="footsteps-outline" size={14} color="#60a5fa" />
                        <Text className="text-neutral-400 text-xs">Steps</Text>
                    </View>
                    {editingSteps ? (
                        <TextInput
                            className="text-white text-lg font-bold bg-neutral-800 rounded-lg px-2 py-1"
                            keyboardType="number-pad"
                            value={stepsInput}
                            onChangeText={setStepsInput}
                            onSubmitEditing={handleStepsSave}
                            onBlur={handleStepsSave}
                            autoFocus
                            placeholder={String(steps)}
                            placeholderTextColor="#666"
                        />
                    ) : (
                        <Text
                            className="text-white text-lg font-bold"
                            onPress={() => {
                                setStepsInput(String(steps));
                                setEditingSteps(true);
                            }}
                        >
                            {steps.toLocaleString()}
                        </Text>
                    )}
                    <Text className="text-neutral-500 text-[10px] mt-1">
                        / {stepsGoal.toLocaleString()} goal
                    </Text>
                    {/* Mini progress bar */}
                    <View className="h-1 bg-neutral-800 rounded-full mt-2">
                        <View
                            className="h-1 bg-blue-400 rounded-full"
                            style={{ width: `${stepsProgress * 100}%` }}
                        />
                    </View>
                </View>

                {/* Burned card */}
                <View className="flex-1 bg-neutral-900 rounded-xl p-4">
                    <View className="flex-row items-center gap-1.5 mb-2">
                        <Ionicons name="flame-outline" size={14} color="#f97316" />
                        <Text className="text-neutral-400 text-xs">Burned</Text>
                    </View>
                    <Text className="text-white text-lg font-bold">
                        {burnedCalories.total}
                    </Text>
                    <Text className="text-neutral-500 text-[10px] mt-1">kcal total</Text>
                    <View className="flex-row gap-2 mt-2">
                        <Text className="text-neutral-500 text-[10px]">
                            🏋️ {burnedCalories.workout}
                        </Text>
                        <Text className="text-neutral-500 text-[10px]">
                            🚶 {burnedCalories.steps}
                        </Text>
                    </View>
                </View>
            </View>

            {/* Net calories + macros row */}
            <View className="flex-row gap-3">
                {/* Net calories */}
                <View className="flex-1 bg-neutral-900 rounded-xl p-4">
                    <View className="flex-row items-center gap-1.5 mb-2">
                        <Ionicons name="analytics-outline" size={14} color="#4ade80" />
                        <Text className="text-neutral-400 text-xs">Net</Text>
                    </View>
                    <Text className={`text-lg font-bold ${netCalories > 0 ? "text-green-400" : "text-orange-400"}`}>
                        {netCalories > 0 ? "+" : ""}{netCalories}
                    </Text>
                    <Text className="text-neutral-500 text-[10px] mt-1">kcal (eaten - burned)</Text>
                </View>

                {/* Macros summary */}
                <View className="flex-1 bg-neutral-900 rounded-xl p-4">
                    <View className="flex-row items-center gap-1.5 mb-2">
                        <Ionicons name="pie-chart-outline" size={14} color="#a78bfa" />
                        <Text className="text-neutral-400 text-xs">Macros</Text>
                    </View>
                    <View className="gap-1.5">
                        <MacroRow label="P" value={totals.protein} goal={goals.protein} color="bg-blue-400" />
                        <MacroRow label="C" value={totals.carbs} goal={goals.carbs} color="bg-yellow-400" />
                        <MacroRow label="F" value={totals.fat} goal={goals.fat} color="bg-red-400" />
                    </View>
                </View>
            </View>
        </View>
    );
}

function MacroRow({ label, value, goal, color }: { label: string; value: number; goal: number; color: string }) {
    const pct = Math.min(1, value / goal) * 100;
    return (
        <View className="flex-row items-center gap-2">
            <Text className="text-neutral-400 text-[10px] w-3">{label}</Text>
            <View className="flex-1 h-1.5 bg-neutral-800 rounded-full">
                <View className={`h-1.5 rounded-full ${color}`} style={{ width: `${pct}%` }} />
            </View>
            <Text className="text-neutral-500 text-[10px] w-8 text-right">{value}g</Text>
        </View>
    );
}
