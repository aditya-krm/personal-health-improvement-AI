import { Ionicons } from "@expo/vector-icons";
import { Text, TextInput, TouchableOpacity, View } from "react-native";

interface FoodItem {
    name: string;
    kcal: number;
}

interface FoodLogCardProps {
    foodInput: string;
    onChangeInput: (text: string) => void;
    onAdd: () => void;
    recentItems: FoodItem[];
}

export function FoodLogCard({
    foodInput,
    onChangeInput,
    onAdd,
    recentItems,
}: FoodLogCardProps) {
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
                onChangeText={onChangeInput}
            />
            <TouchableOpacity
                className="bg-green-400 rounded-xl py-3.5 items-center mb-4"
                activeOpacity={0.8}
                onPress={onAdd}
            >
                <Text className="text-black text-base font-bold">ADD</Text>
            </TouchableOpacity>

            <View className="gap-2.5">
                {recentItems.map((item, index) => (
                    <View key={index} className="flex-row items-center gap-2">
                        <Ionicons name="ellipse" size={6} color="#4ade80" />
                        <Text className="text-neutral-400 text-sm">
                            {item.name} - {item.kcal} kcal
                        </Text>
                    </View>
                ))}
            </View>
        </View>
    );
}
