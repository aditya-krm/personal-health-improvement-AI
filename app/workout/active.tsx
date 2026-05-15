import { Ionicons } from "@expo/vector-icons";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useEffect, useRef, useState } from "react";
import { StatusBar, Text, TouchableOpacity, Vibration, View } from "react-native";
import { useWorkout } from "../../src/hooks/useWorkout";

type TimerMode = "stopwatch" | "rest";

export default function ActiveExercise() {
    const router = useRouter();
    const { index } = useLocalSearchParams<{ index: string }>();
    const exerciseIndex = parseInt(index ?? "0", 10);
    const { exercises, toggleExercise, totalCount } = useWorkout();
    const exercise = exercises[exerciseIndex];

    const [currentSet, setCurrentSet] = useState(1);
    const [timerMode, setTimerMode] = useState<TimerMode>("stopwatch");
    const [seconds, setSeconds] = useState(0);
    const [isRunning, setIsRunning] = useState(false);
    const [restDuration, setRestDuration] = useState(0);
    const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

    // Parse rest time and total sets from detail
    const totalSets = parseSets(exercise?.detail ?? "");
    const restSec = parseRest(exercise?.detail ?? "");

    // Cleanup interval on unmount
    useEffect(() => {
        return () => {
            if (intervalRef.current) clearInterval(intervalRef.current);
        };
    }, []);

    // Timer tick effect
    useEffect(() => {
        if (isRunning) {
            intervalRef.current = setInterval(() => {
                setSeconds((prev) => {
                    if (timerMode === "rest") {
                        if (prev <= 1) {
                            // Timer done — stop on next tick via effect
                            setIsRunning(false);
                            Vibration.vibrate(500);
                            return 0;
                        }
                        return prev - 1;
                    }
                    return prev + 1;
                });
            }, 1000);
        } else {
            if (intervalRef.current) {
                clearInterval(intervalRef.current);
                intervalRef.current = null;
            }
        }

        return () => {
            if (intervalRef.current) {
                clearInterval(intervalRef.current);
                intervalRef.current = null;
            }
        };
    }, [isRunning, timerMode]);

    const stopTimer = () => {
        setIsRunning(false);
    };

    const startStopwatch = () => {
        setTimerMode("stopwatch");
        setSeconds(0);
        setIsRunning(true);
    };

    const startRest = () => {
        const duration = restSec || 60;
        setTimerMode("rest");
        setSeconds(duration);
        setRestDuration(duration);
        setIsRunning(true);
    };

    const handleSetComplete = () => {
        stopTimer();
        if (totalSets > 0 && currentSet < totalSets) {
            setCurrentSet((prev) => prev + 1);
            // Small delay to let state settle before starting rest
            setTimeout(() => startRest(), 100);
        } else {
            if (!exercise.done) {
                toggleExercise(exerciseIndex);
            }
        }
    };

    const handleMarkDone = () => {
        stopTimer();
        if (!exercise.done) {
            toggleExercise(exerciseIndex);
        }
    };

    const handleNext = () => {
        stopTimer();
        if (exerciseIndex < totalCount - 1) {
            setCurrentSet(1);
            setSeconds(0);
            setTimerMode("stopwatch");
            router.replace(`/workout/active?index=${exerciseIndex + 1}`);
        } else {
            router.back();
        }
    };

    const handleBack = () => {
        stopTimer();
        router.back();
    };

    if (!exercise) {
        return (
            <View className="flex-1 bg-black justify-center items-center">
                <Text className="text-white text-lg">Exercise not found</Text>
            </View>
        );
    }

    const formatTime = (s: number) => {
        const mins = Math.floor(s / 60);
        const secs = s % 60;
        return `${mins.toString().padStart(2, "0")}:${secs.toString().padStart(2, "0")}`;
    };

    const restProgress =
        timerMode === "rest" && restDuration > 0 ? 1 - seconds / restDuration : 0;

    return (
        <View className="flex-1 bg-black">
            <StatusBar barStyle="light-content" />

            {/* Top bar */}
            <View className="flex-row items-center justify-between px-5 pt-14 pb-4">
                <TouchableOpacity onPress={handleBack} hitSlop={12}>
                    <Ionicons name="chevron-back" size={28} color="#fff" />
                </TouchableOpacity>
                <Text className="text-neutral-400 text-base">
                    {exerciseIndex + 1} / {totalCount}
                </Text>
                <TouchableOpacity onPress={handleNext} hitSlop={12}>
                    <Ionicons name="chevron-forward" size={28} color="#fff" />
                </TouchableOpacity>
            </View>

            {/* Exercise info */}
            <View className="px-6 mb-6">
                <Text className="text-white text-3xl font-bold mb-2">{exercise.name}</Text>
                {exercise.detail !== "" && (
                    <Text className="text-neutral-400 text-lg mb-1">{exercise.detail}</Text>
                )}
                {exercise.notes && (
                    <Text className="text-neutral-500 text-base italic">{exercise.notes}</Text>
                )}
                {exercise.subExercises && exercise.subExercises.length > 0 && (
                    <View className="mt-4 bg-neutral-900 rounded-xl p-4 gap-2.5">
                        {exercise.subExercises.map((sub, i) => (
                            <View key={i} className="flex-row items-center gap-2">
                                <Text className="text-neutral-600 text-base">▸</Text>
                                <Text className="text-neutral-300 text-base">{sub}</Text>
                            </View>
                        ))}
                    </View>
                )}
            </View>

            {/* Timer display */}
            <View className="items-center flex-1 justify-center">
                {/* Set counter */}
                {totalSets > 0 && (
                    <Text className="text-neutral-400 text-lg mb-4">
                        Set {currentSet} of {totalSets}
                    </Text>
                )}

                {/* Timer circle */}
                <View className="w-60 h-60 rounded-full border-[8px] border-neutral-800 justify-center items-center relative mb-10">
                    {/* Rest progress ring */}
                    {timerMode === "rest" && isRunning && (
                        <View
                            className="absolute w-60 h-60 rounded-full border-[8px] border-transparent border-t-orange-400 border-r-orange-400 -top-[8px] -left-[8px]"
                            style={{ transform: [{ rotate: `${restProgress * 360}deg` }] }}
                        />
                    )}
                    {/* Stopwatch active indicator */}
                    {timerMode === "stopwatch" && isRunning && (
                        <View className="absolute w-60 h-60 rounded-full border-[8px] border-transparent border-t-green-400 -top-[8px] -left-[8px]" />
                    )}
                    <Text
                        className={`text-6xl font-bold ${timerMode === "rest" ? "text-orange-400" : "text-white"
                            }`}
                    >
                        {formatTime(seconds)}
                    </Text>
                    <Text className="text-neutral-500 text-base mt-2">
                        {timerMode === "rest" ? "Rest" : isRunning ? "Working" : "Ready"}
                    </Text>
                </View>

                {/* Controls */}
                <View className="flex-row items-center gap-5">
                    {!isRunning && timerMode !== "rest" && (
                        <TouchableOpacity
                            onPress={startStopwatch}
                            className="bg-green-400 w-18 h-18 rounded-full justify-center items-center"
                            style={{ width: 72, height: 72 }}
                            activeOpacity={0.8}
                        >
                            <Ionicons name="play" size={32} color="#000" />
                        </TouchableOpacity>
                    )}
                    {isRunning && timerMode === "stopwatch" && (
                        <TouchableOpacity
                            onPress={stopTimer}
                            className="bg-neutral-800 rounded-full justify-center items-center"
                            style={{ width: 72, height: 72 }}
                            activeOpacity={0.8}
                        >
                            <Ionicons name="pause" size={32} color="#fff" />
                        </TouchableOpacity>
                    )}
                    {isRunning && timerMode === "rest" && (
                        <TouchableOpacity
                            onPress={() => {
                                stopTimer();
                                setSeconds(0);
                            }}
                            className="bg-neutral-800 rounded-full justify-center items-center"
                            style={{ width: 72, height: 72 }}
                            activeOpacity={0.8}
                        >
                            <Ionicons name="stop" size={28} color="#fff" />
                        </TouchableOpacity>
                    )}
                    {!isRunning && seconds > 0 && timerMode === "stopwatch" && (
                        <TouchableOpacity
                            onPress={() => setSeconds(0)}
                            className="bg-neutral-800 rounded-full justify-center items-center"
                            style={{ width: 72, height: 72 }}
                            activeOpacity={0.8}
                        >
                            <Ionicons name="refresh" size={28} color="#fff" />
                        </TouchableOpacity>
                    )}
                </View>
            </View>

            {/* Bottom actions */}
            <View className="px-6 pb-12 gap-3">
                {/* Set complete / Start rest */}
                {totalSets > 0 && !exercise.done && (
                    <TouchableOpacity
                        onPress={handleSetComplete}
                        className="bg-neutral-900 border border-green-400/30 rounded-xl py-4 items-center"
                        activeOpacity={0.8}
                    >
                        <Text className="text-green-400 text-lg font-semibold">
                            {currentSet < totalSets
                                ? `Complete Set ${currentSet} → Rest`
                                : "Complete Final Set"}
                        </Text>
                    </TouchableOpacity>
                )}

                {/* Manual rest button (for duration-based exercises) */}
                {totalSets === 0 && !exercise.done && restSec > 0 && (
                    <TouchableOpacity
                        onPress={startRest}
                        className="bg-neutral-900 border border-orange-400/30 rounded-xl py-4 items-center"
                        activeOpacity={0.8}
                    >
                        <Text className="text-orange-400 text-lg font-semibold">
                            Start {restSec}s Rest
                        </Text>
                    </TouchableOpacity>
                )}

                {/* Mark done */}
                <TouchableOpacity
                    onPress={exercise.done ? handleNext : handleMarkDone}
                    className={`rounded-xl py-4 items-center ${exercise.done ? "bg-neutral-800" : "bg-green-400"
                        }`}
                    activeOpacity={0.8}
                >
                    <Text
                        className={`text-lg font-bold ${exercise.done ? "text-white" : "text-black"
                            }`}
                    >
                        {exercise.done ? "Next Exercise →" : "Mark as Done ✓"}
                    </Text>
                </TouchableOpacity>
            </View>
        </View>
    );
}

// --- Helpers ---

function parseSets(detail: string): number {
    const match = detail.match(/^(\d+)×/);
    return match ? parseInt(match[1], 10) : 0;
}

function parseRest(detail: string): number {
    const match = detail.match(/(\d+)s rest/);
    return match ? parseInt(match[1], 10) : 0;
}
