import { Ionicons } from "@expo/vector-icons";
import { useEffect, useRef } from "react";
import { Animated, Text, TouchableOpacity } from "react-native";
import { useError } from "../context/ErrorContext";

const SEVERITY_CONFIG = {
  error: {
    bg: "bg-red-500/90",
    icon: "alert-circle" as const,
    iconColor: "#fff",
  },
  warning: {
    bg: "bg-yellow-500/90",
    icon: "warning" as const,
    iconColor: "#000",
  },
  info: {
    bg: "bg-blue-500/90",
    icon: "information-circle" as const,
    iconColor: "#fff",
  },
};

export function StatusToast() {
  const { error, clearError } = useError();
  const translateY = useRef(new Animated.Value(-100)).current;

  useEffect(() => {
    if (error) {
      Animated.spring(translateY, {
        toValue: 0,
        useNativeDriver: true,
        tension: 80,
        friction: 12,
      }).start();
    } else {
      Animated.timing(translateY, {
        toValue: -100,
        duration: 200,
        useNativeDriver: true,
      }).start();
    }
  }, [error, translateY]);

  if (!error) return null;

  const config = SEVERITY_CONFIG[error.severity];

  return (
    <Animated.View
      style={{ transform: [{ translateY }] }}
      className={`absolute top-0 left-0 right-0 z-50 pt-14 px-4 pb-3 ${config.bg}`}
    >
      <TouchableOpacity
        onPress={clearError}
        activeOpacity={0.8}
        className="flex-row items-center gap-2"
      >
        <Ionicons name={config.icon} size={18} color={config.iconColor} />
        <Text className="text-white text-sm font-medium flex-1" numberOfLines={2}>
          {error.message}
        </Text>
        <Ionicons name="close" size={16} color="#fff" />
      </TouchableOpacity>
    </Animated.View>
  );
}
