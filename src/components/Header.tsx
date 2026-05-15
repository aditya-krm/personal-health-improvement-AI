import { Ionicons } from "@expo/vector-icons";
import { Text, View } from "react-native";

export function Header() {
    return (
        <View className="flex-row justify-between items-center mb-6">
            <Text className="text-white text-base font-semibold">
                Today: Wednesday, May 14
            </Text>
            <View className="flex-row items-center bg-neutral-900 px-3 py-1.5 rounded-xl gap-1">
                <Ionicons name="flame" size={14} color="#4ade80" />
                <Text className="text-green-400 text-xs font-semibold">7 day streak</Text>
            </View>
        </View>
    );
}
