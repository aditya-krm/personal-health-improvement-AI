import { Ionicons } from "@expo/vector-icons";
import { usePathname, useRouter } from "expo-router";
import { Text, TouchableOpacity, View } from "react-native";

const TABS = [
    { name: "Home", route: "/", icon: "home" as const },
    { name: "Workout", route: "/workout", icon: "barbell" as const },
    { name: "Plan", route: "/plan", icon: "calendar" as const },
] as const;

export function FloatingTabBar() {
    const router = useRouter();
    const pathname = usePathname();

    // Don't show tab bar on the active exercise screen
    if (pathname.startsWith("/workout/active")) return null;

    return (
        <View className="absolute bottom-10 left-0 right-0 items-center">
            <View className="flex-row bg-neutral-900/95 rounded-full px-3 py-3 gap-1.5 border border-neutral-800">
                {TABS.map((tab) => {
                    const isActive =
                        tab.route === "/" ? pathname === "/" : pathname.startsWith(tab.route);

                    return (
                        <TouchableOpacity
                            key={tab.route}
                            onPress={() => router.replace(tab.route as any)}
                            activeOpacity={0.7}
                            className={`flex-row items-center gap-2 px-5 py-3.5 rounded-full ${isActive ? "bg-neutral-800" : ""
                                }`}
                        >
                            <Ionicons
                                name={isActive ? tab.icon : (`${tab.icon}-outline` as any)}
                                size={22}
                                color={isActive ? "#4ade80" : "#888"}
                            />
                            {isActive && (
                                <Text className="text-green-400 text-base font-semibold">
                                    {tab.name}
                                </Text>
                            )}
                        </TouchableOpacity>
                    );
                })}
            </View>
        </View>
    );
}
