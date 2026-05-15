import { Ionicons } from "@expo/vector-icons";
import { Text, TouchableOpacity, View } from "react-native";

interface Exercise {
    name: string;
    done: boolean;
}

interface WorkoutCardProps {
    title: string;
    exercises: Exercise[];
    onToggle: (index: number) => void;
}

export function WorkoutCard({ title, exercises, onToggle }: WorkoutCardProps) {
    return (
        <View className="bg-neutral-900 rounded-2xl p-5 mb-4">
            <View className="flex-row items-center gap-2 mb-3">
                <Ionicons name="barbell-outline" size={20} color="#4ade80" />
                <Text className="text-white text-base font-semibold">Today's Workout</Text>
            </View>
            <Text className="text-green-400 text-xl font-bold mb-4">{title}</Text>
            <View className="gap-3">
                {exercises.map((exercise, index) => (
                    <TouchableOpacity
                        key={index}
                        className="flex-row items-center gap-3"
                        onPress={() => onToggle(index)}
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
    );
}
