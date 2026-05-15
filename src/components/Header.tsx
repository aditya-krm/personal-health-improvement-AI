import { Ionicons } from "@expo/vector-icons";
import { Text, View } from "react-native";
import { useDay } from "../hooks/useDay";

export function Header() {
  const { formatted, streak } = useDay();

  return (
    <View className="flex-row justify-between items-center mb-6">
      <Text className="text-white text-base font-semibold">{formatted}</Text>
      <View className="flex-row items-center bg-neutral-900 px-3 py-1.5 rounded-xl gap-1">
        <Ionicons name="flame" size={14} color="#4ade80" />
        <Text className="text-green-400 text-xs font-semibold">
          {streak} day streak
        </Text>
      </View>
    </View>
  );
}
