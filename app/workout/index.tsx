import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { ScrollView, StatusBar, Text, TouchableOpacity, View } from "react-native";
import { FloatingTabBar } from "../../src/components/FloatingTabBar";
import { useWorkout } from "../../src/hooks/useWorkout";
import type { WorkoutExercise } from "../../src/types/workout";

export default function WorkoutPage() {
    const router = useRouter();
    const {
        focus,
        totalTimeMin,
        cardioExercises,
        daywiseExercises,
        allDone,
        completedCount,
        totalCount,
        exercises,
    } = useWorkout();

    const handleExercisePress = (exercise: WorkoutExercise) => {
        const globalIndex = exercises.indexOf(exercise);
        router.push(`/workout/active?index=${globalIndex}`);
    };

    return (
        <View className="flex-1 bg-black">
            <StatusBar barStyle="light-content" />
            <ScrollView
                contentContainerStyle={{ paddingHorizontal: 20, paddingTop: 60, paddingBottom: 120 }}
                showsVerticalScrollIndicator={false}
            >
                {/* Header */}
                <View className="mb-8">
                    <View className="flex-row items-center justify-between mb-3">
                        <Text className="text-white text-3xl font-bold">{focus}</Text>
                        {allDone && (
                            <View className="bg-green-400/20 px-3 py-1.5 rounded-lg">
                                <Text className="text-green-400 text-sm font-semibold">All Done 🎉</Text>
                            </View>
                        )}
                    </View>
                    <View className="flex-row items-center gap-5">
                        <View className="flex-row items-center gap-1.5">
                            <Ionicons name="time-outline" size={16} color="#888" />
                            <Text className="text-neutral-400 text-base">{totalTimeMin} min</Text>
                        </View>
                        <View className="flex-row items-center gap-1.5">
                            <Ionicons name="checkmark-circle-outline" size={16} color="#4ade80" />
                            <Text className="text-neutral-400 text-base">
                                {completedCount}/{totalCount}
                            </Text>
                        </View>
                    </View>
                    {/* Progress bar */}
                    <View className="h-2 bg-neutral-800 rounded-full mt-5">
                        <View
                            className="h-2 bg-green-400 rounded-full"
                            style={{ width: `${(completedCount / totalCount) * 100}%` }}
                        />
                    </View>
                </View>

                {/* Cardio section */}
                {cardioExercises.length > 0 && (
                    <View className="mb-8">
                        <View className="flex-row items-center gap-2 mb-4">
                            <Ionicons name="heart-outline" size={18} color="#f97316" />
                            <Text className="text-orange-400 text-lg font-semibold">Cardio & Core</Text>
                        </View>
                        <View className="gap-2.5">
                            {cardioExercises.map((exercise) => (
                                <ExerciseListItem
                                    key={exercises.indexOf(exercise)}
                                    exercise={exercise}
                                    onPress={() => handleExercisePress(exercise)}
                                />
                            ))}
                        </View>
                    </View>
                )}

                {/* Daywise section */}
                {daywiseExercises.length > 0 && (
                    <View className="mb-8">
                        <View className="flex-row items-center gap-2 mb-4">
                            <Ionicons name="fitness-outline" size={18} color="#60a5fa" />
                            <Text className="text-blue-400 text-lg font-semibold">{focus} Exercises</Text>
                        </View>
                        <View className="gap-2.5">
                            {daywiseExercises.map((exercise) => (
                                <ExerciseListItem
                                    key={exercises.indexOf(exercise)}
                                    exercise={exercise}
                                    onPress={() => handleExercisePress(exercise)}
                                />
                            ))}
                        </View>
                    </View>
                )}
            </ScrollView>
            <FloatingTabBar />
        </View>
    );
}

function ExerciseListItem({
    exercise,
    onPress,
}: {
    exercise: WorkoutExercise;
    onPress: () => void;
}) {
    return (
        <TouchableOpacity
            onPress={onPress}
            activeOpacity={0.7}
            className={`flex-row items-center justify-between bg-neutral-900 rounded-xl px-4 py-4 ${exercise.done ? "opacity-50" : ""
                }`}
        >
            <View className="flex-row items-center gap-3 flex-1">
                <View
                    className={`w-7 h-7 rounded-full border-2 justify-center items-center ${exercise.done ? "bg-green-400 border-green-400" : "border-neutral-600"
                        }`}
                >
                    {exercise.done && <Ionicons name="checkmark" size={14} color="#000" />}
                </View>
                <View className="flex-1">
                    <Text
                        className={`text-base font-medium ${exercise.done ? "text-neutral-500 line-through" : "text-white"
                            }`}
                    >
                        {exercise.name}
                    </Text>
                    {exercise.detail !== "" && (
                        <Text className="text-neutral-500 text-sm mt-0.5">{exercise.detail}</Text>
                    )}
                    {exercise.notes && (
                        <Text className="text-neutral-600 text-sm italic">{exercise.notes}</Text>
                    )}
                    {exercise.subExercises && exercise.subExercises.length > 0 && (
                        <Text className="text-neutral-500 text-sm mt-0.5">
                            {exercise.subExercises.length} exercises in circuit
                        </Text>
                    )}
                </View>
            </View>
            <Ionicons name="chevron-forward" size={18} color="#555" />
        </TouchableOpacity>
    );
}
