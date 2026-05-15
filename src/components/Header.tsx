import { Ionicons } from "@expo/vector-icons";
import { Text, View } from "react-native";
import { useDay } from "../hooks/useDay";

export function Header() {
  const { formatted, streak } = useDay();

  return (
    <View className="flex-row justify-between items-center mb-8">
      <Text className="text-white text-xl font-semibold">{formatted}</Text>
      <View className="flex-row items-center bg-neutral-900 px-4 py-2.5 rounded-xl gap-2">
        <Ionicons name="flame" size={18} color="#4ade80" />
        <Text className="text-green-400 text-base font-semibold">
          {streak} day streak
        </Text>
      </View>
    </View>
  );
}
