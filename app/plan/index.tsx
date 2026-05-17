import { Ionicons } from "@expo/vector-icons";
import { useState } from "react";
import { ScrollView, StatusBar, Text, TouchableOpacity, View } from "react-native";
import { FloatingTabBar } from "../../src/components/FloatingTabBar";
import exerciseData from "../../src/data/exercises.json";

const DAYS_ORDER = ["monday", "tuesday", "wednesday", "thursday", "friday", "saturday", "sunday"] as const;

const DAY_COLORS: Record<string, string> = {
    monday: "#f87171",
    tuesday: "#fb923c",
    wednesday: "#facc15",
    thursday: "#4ade80",
    friday: "#60a5fa",
    saturday: "#a78bfa",
    sunday: "#94a3b8",
};

export default function PlanPage() {
    const today = new Date();
    const todayIndex = today.getDay(); // 0=Sun
    const todayKey = DAYS_ORDER[todayIndex === 0 ? 6 : todayIndex - 1]; // map to our array

    const [expandedDay, setExpandedDay] = useState<string | null>(todayKey);

    const toggleDay = (day: string) => {
        setExpandedDay((prev) => (prev === day ? null : day));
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
                    <Text className="text-white text-3xl font-bold mb-2">Weekly Plan</Text>
                    <Text className="text-neutral-400 text-base">
                        Your full training split at a glance
                    </Text>
                </View>

                {/* Day cards */}
                <View className="gap-3">
                    {DAYS_ORDER.map((dayKey) => {
                        const dayData = exerciseData[dayKey] as Record<string, unknown>;
                        const isToday = dayKey === todayKey;
                        const isExpanded = expandedDay === dayKey;
                        const focus = dayData.focus as string;
                        const totalTime = dayData.total_time_min as number;
                        const cardio = (dayData.cardio as Record<string, unknown>[]) ?? [];
                        const daywise = (dayData.daywise as Record<string, unknown>[]) ?? [];
                        const color = DAY_COLORS[dayKey];

                        return (
                            <View
                                key={dayKey}
                                className={`bg-neutral-900 rounded-2xl overflow-hidden ${isToday ? "border border-green-400/30" : ""
                                    }`}
                            >
                                {/* Day header */}
                                <TouchableOpacity
                                    onPress={() => toggleDay(dayKey)}
                                    activeOpacity={0.7}
                                    className="flex-row items-center justify-between p-5"
                                >
                                    <View className="flex-row items-center gap-3 flex-1">
                                        <View
                                            className="w-3 h-3 rounded-full"
                                            style={{ backgroundColor: color }}
                                        />
                                        <View>
                                            <View className="flex-row items-center gap-2">
                                                <Text className="text-white text-lg font-bold capitalize">
                                                    {dayKey}
                                                </Text>
                                                {isToday && (
                                                    <View className="bg-green-400/20 px-2 py-0.5 rounded">
                                                        <Text className="text-green-400 text-xs font-semibold">Today</Text>
                                                    </View>
                                                )}
                                            </View>
                                            <Text className="text-neutral-400 text-base">{focus}</Text>
                                        </View>
                                    </View>
                                    <View className="flex-row items-center gap-3">
                                        <View className="flex-row items-center gap-1">
                                            <Ionicons name="time-outline" size={14} color="#888" />
                                            <Text className="text-neutral-500 text-sm">{totalTime}m</Text>
                                        </View>
                                        <Ionicons
                                            name={isExpanded ? "chevron-up" : "chevron-down"}
                                            size={18}
                                            color="#888"
                                        />
                                    </View>
                                </TouchableOpacity>

                                {/* Expanded content */}
                                {isExpanded && (
                                    <View className="px-5 pb-5">
                                        {/* Cardio section */}
                                        {cardio.length > 0 && (
                                            <View className="mb-5">
                                                <View className="flex-row items-center gap-2 mb-3">
                                                    <Ionicons name="heart-outline" size={16} color="#f97316" />
                                                    <Text className="text-orange-400 text-base font-semibold">
                                                        Cardio & Core
                                                    </Text>
                                                    <Text className="text-neutral-600 text-sm">
                                                        ({cardio.length})
                                                    </Text>
                                                </View>
                                                <View className="gap-2">
                                                    {cardio.map((ex, i) => (
                                                        <ExerciseItem key={i} exercise={ex} />
                                                    ))}
                                                </View>
                                            </View>
                                        )}

                                        {/* Daywise section */}
                                        {daywise.length > 0 && (
                                            <View>
                                                <View className="flex-row items-center gap-2 mb-3">
                                                    <Ionicons name="fitness-outline" size={16} color="#60a5fa" />
                                                    <Text className="text-blue-400 text-base font-semibold">
                                                        {focus} Exercises
                                                    </Text>
                                                    <Text className="text-neutral-600 text-sm">
                                                        ({daywise.length})
                                                    </Text>
                                                </View>
                                                <View className="gap-2">
                                                    {daywise.map((ex, i) => (
                                                        <ExerciseItem key={i} exercise={ex} />
                                                    ))}
                                                </View>
                                            </View>
                                        )}
                                    </View>
                                )}
                            </View>
                        );
                    })}
                </View>
            </ScrollView>
            <FloatingTabBar />
        </View>
    );
}

function ExerciseItem({ exercise }: { exercise: Record<string, unknown> }) {
    const name = exercise.name as string;
    const detail = formatDetail(exercise);
    const notes = exercise.notes as string | undefined;
    const subExercises = exercise.exercises as string[] | undefined;

    return (
        <View className="bg-neutral-800 rounded-xl px-4 py-3">
            <Text className="text-white text-base font-medium">{name}</Text>
            {detail !== "" && (
                <Text className="text-neutral-400 text-sm mt-0.5">{detail}</Text>
            )}
            {notes && (
                <Text className="text-neutral-500 text-sm italic mt-0.5">{notes}</Text>
            )}
            {subExercises && subExercises.length > 0 && (
                <View className="mt-2 ml-2 gap-1">
                    {subExercises.map((sub, i) => (
                        <View key={i} className="flex-row items-center gap-1.5">
                            <Text className="text-neutral-600 text-sm">▸</Text>
                            <Text className="text-neutral-300 text-sm">{sub}</Text>
                        </View>
                    ))}
                </View>
            )}
        </View>
    );
}

function formatDetail(ex: Record<string, unknown>): string {
    if (ex.type === "hiit") {
        return `${ex.rounds} rounds · ${ex.work_sec}s work / ${ex.rest_sec}s rest · ${ex.cycles} cycles`;
    }
    if (ex.type === "circuit") {
        return `${ex.rounds} rounds · ${ex.work_sec}s work / ${ex.rest_sec}s rest`;
    }
    if (ex.duration_min) {
        return `${ex.duration_min} min`;
    }
    if (ex.duration_sec && ex.sets) {
        return `${ex.sets}×${ex.duration_sec}s · ${ex.rest_sec}s rest`;
    }
    if (ex.sets && ex.reps) {
        return `${ex.sets}×${ex.reps} · ${ex.rest_sec}s rest`;
    }
    return "";
}
