import { Text, View } from "react-native";

interface CalorieRingProps {
    consumed: number;
    goal: number;
}

export function CalorieRing({ consumed, goal }: CalorieRingProps) {
    const remaining = goal - consumed;

    return (
        <View className="items-center mb-8">
            <View className="w-48 h-48 rounded-full border-[10px] border-neutral-800 justify-center items-center relative">
                {/* Green progress arc overlay */}
                <View className="absolute w-48 h-48 rounded-full border-[10px] border-transparent border-t-green-400 border-r-green-400 -top-[10px] -left-[10px]" />
                <View className="items-center">
                    <Text className="text-white text-2xl font-bold">
                        {consumed} / {goal} kcal
                    </Text>
                    <Text className="text-neutral-400 text-sm mt-1">
                        {remaining} calories remaining
                    </Text>
                </View>
            </View>
        </View>
    );
}
