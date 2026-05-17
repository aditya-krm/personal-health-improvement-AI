import { Ionicons } from "@expo/vector-icons";
import { File } from "expo-file-system";
import { useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Modal,
  ScrollView,
  StatusBar,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { FloatingTabBar } from "../../src/components/FloatingTabBar";
import { useError } from "../../src/context/ErrorContext";
import { useWorkoutPlan } from "../../src/hooks/useWorkoutPlan";

const DAYS_ORDER = [
  "monday",
  "tuesday",
  "wednesday",
  "thursday",
  "friday",
  "saturday",
  "sunday",
] as const;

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
  const todayIndex = today.getDay();
  const todayKey = DAYS_ORDER[todayIndex === 0 ? 6 : todayIndex - 1];

  const { plan, loading, removeExercise, editExercise, importPlan, resetPlan } =
    useWorkoutPlan();
  const { showError } = useError();

  const [expandedDay, setExpandedDay] = useState<string | null>(todayKey);
  const [editModal, setEditModal] = useState<{
    dayKey: string;
    section: "cardio" | "daywise";
    index: number;
    exercise: Record<string, unknown>;
  } | null>(null);
  const [importModal, setImportModal] = useState(false);
  const [importText, setImportText] = useState("");

  const toggleDay = (day: string) => {
    setExpandedDay((prev) => (prev === day ? null : day));
  };

  const handleRemove = (
    dayKey: string,
    section: "cardio" | "daywise",
    index: number,
    name: string
  ) => {
    Alert.alert("Remove Exercise", `Remove "${name}" from ${dayKey}?`, [
      { text: "Cancel", style: "cancel" },
      {
        text: "Remove",
        style: "destructive",
        onPress: () => removeExercise(dayKey, section, index),
      },
    ]);
  };

  const handleImport = async () => {
    if (!importText.trim()) return;
    const success = await importPlan(importText.trim());
    if (success) {
      setImportModal(false);
      setImportText("");
      showError("Workout plan imported successfully!", "info");
    } else {
      showError("Invalid JSON. Make sure it has day keys (monday-sunday).");
    }
  };

  const handleImportFromFile = async () => {
    try {
      const result = await File.pickFileAsync(undefined, "application/json");
      if (!result) return;
      const file = Array.isArray(result) ? result[0] : result;
      const content = await file.text();
      const success = importPlan(content);
      if (await success) {
        setImportModal(false);
        setImportText("");
        showError("Workout plan imported from file!", "info");
      } else {
        showError("Invalid JSON file. Check the format.");
      }
    } catch (err) {
      showError("Couldn't read file. Try pasting JSON instead.");
    }
  };

  const handleReset = () => {
    Alert.alert("Reset Plan", "Reset to the default workout plan?", [
      { text: "Cancel", style: "cancel" },
      {
        text: "Reset",
        style: "destructive",
        onPress: () => {
          resetPlan();
          showError("Plan reset to default.", "info");
        },
      },
    ]);
  };

  if (loading || !plan) {
    return (
      <View className="flex-1 bg-black justify-center items-center">
        <ActivityIndicator color="#4ade80" size="large" />
      </View>
    );
  }

  return (
    <View className="flex-1 bg-black">
      <StatusBar barStyle="light-content" />
      <ScrollView
        contentContainerStyle={{
          paddingHorizontal: 20,
          paddingTop: 60,
          paddingBottom: 120,
        }}
        showsVerticalScrollIndicator={false}
      >
        {/* Header */}
        <View className="mb-6">
          <Text className="text-white text-3xl font-bold mb-2">Weekly Plan</Text>
          <Text className="text-neutral-400 text-base">
            Your full training split · tap exercises to edit
          </Text>
        </View>

        {/* Action buttons */}
        <View className="flex-row gap-3 mb-6">
          <TouchableOpacity
            onPress={() => setImportModal(true)}
            className="flex-1 flex-row items-center justify-center gap-2 bg-neutral-900 border border-neutral-700 rounded-xl py-3.5"
            activeOpacity={0.7}
          >
            <Ionicons name="cloud-upload-outline" size={18} color="#60a5fa" />
            <Text className="text-blue-400 text-base font-semibold">Import JSON</Text>
          </TouchableOpacity>
          <TouchableOpacity
            onPress={handleReset}
            className="flex-1 flex-row items-center justify-center gap-2 bg-neutral-900 border border-neutral-700 rounded-xl py-3.5"
            activeOpacity={0.7}
          >
            <Ionicons name="refresh-outline" size={18} color="#f97316" />
            <Text className="text-orange-400 text-base font-semibold">Reset</Text>
          </TouchableOpacity>
        </View>

        {/* Day cards */}
        <View className="gap-3">
          {DAYS_ORDER.map((dayKey) => {
            const dayData = plan[dayKey] as Record<string, unknown> | undefined;
            if (!dayData) return null;

            const isToday = dayKey === todayKey;
            const isExpanded = expandedDay === dayKey;
            const focus = (dayData.focus as string) ?? "Rest";
            const totalTime = (dayData.total_time_min as number) ?? 0;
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
                            <Text className="text-green-400 text-xs font-semibold">
                              Today
                            </Text>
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
                        </View>
                        <View className="gap-2">
                          {cardio.map((ex, i) => (
                            <ExerciseItem
                              key={i}
                              exercise={ex}
                              onEdit={() =>
                                setEditModal({
                                  dayKey,
                                  section: "cardio",
                                  index: i,
                                  exercise: ex,
                                })
                              }
                              onRemove={() =>
                                handleRemove(dayKey, "cardio", i, ex.name as string)
                              }
                            />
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
                        </View>
                        <View className="gap-2">
                          {daywise.map((ex, i) => (
                            <ExerciseItem
                              key={i}
                              exercise={ex}
                              onEdit={() =>
                                setEditModal({
                                  dayKey,
                                  section: "daywise",
                                  index: i,
                                  exercise: ex,
                                })
                              }
                              onRemove={() =>
                                handleRemove(dayKey, "daywise", i, ex.name as string)
                              }
                            />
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

      {/* Edit Modal */}
      {editModal && (
        <EditExerciseModal
          exercise={editModal.exercise}
          onSave={(updated) => {
            editExercise(editModal.dayKey, editModal.section, editModal.index, updated);
            setEditModal(null);
          }}
          onClose={() => setEditModal(null)}
        />
      )}

      {/* Import Modal */}
      {importModal && (
        <Modal transparent animationType="fade">
          <View className="flex-1 bg-black/80 justify-center px-6">
            <View className="bg-neutral-900 rounded-2xl p-6">
              <Text className="text-white text-xl font-bold mb-2">Import Workout Plan</Text>
              <Text className="text-neutral-400 text-sm mb-4">
                Paste your JSON or pick a file. Format: {"{"} monday: {"{"} focus, cardio[], daywise[] {"}"} ... {"}"}
              </Text>

              <TouchableOpacity
                onPress={handleImportFromFile}
                className="flex-row items-center justify-center gap-2 bg-neutral-800 border border-neutral-700 rounded-xl py-3.5 mb-4"
                activeOpacity={0.7}
              >
                <Ionicons name="document-outline" size={18} color="#4ade80" />
                <Text className="text-green-400 text-base font-semibold">
                  Pick JSON File
                </Text>
              </TouchableOpacity>

              <Text className="text-neutral-500 text-sm text-center mb-3">
                — or paste JSON below —
              </Text>

              <TextInput
                className="bg-neutral-800 rounded-xl px-4 py-3 text-white text-sm mb-4 max-h-48"
                placeholder="Paste JSON here..."
                placeholderTextColor="#666"
                value={importText}
                onChangeText={setImportText}
                multiline
                textAlignVertical="top"
              />

              <View className="flex-row gap-3">
                <TouchableOpacity
                  onPress={() => {
                    setImportModal(false);
                    setImportText("");
                  }}
                  className="flex-1 bg-neutral-800 rounded-xl py-3.5 items-center"
                  activeOpacity={0.7}
                >
                  <Text className="text-white text-base font-semibold">Cancel</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  onPress={handleImport}
                  className="flex-1 bg-green-400 rounded-xl py-3.5 items-center"
                  activeOpacity={0.8}
                >
                  <Text className="text-black text-base font-bold">Import</Text>
                </TouchableOpacity>
              </View>
            </View>
          </View>
        </Modal>
      )}
    </View>
  );
}

// --- Exercise Item with edit/remove ---

function ExerciseItem({
  exercise,
  onEdit,
  onRemove,
}: {
  exercise: Record<string, unknown>;
  onEdit: () => void;
  onRemove: () => void;
}) {
  const name = exercise.name as string;
  const detail = formatDetail(exercise);
  const notes = exercise.notes as string | undefined;
  const subExercises = exercise.exercises as string[] | undefined;

  return (
    <View className="bg-neutral-800 rounded-xl px-4 py-3 flex-row items-start justify-between">
      <View className="flex-1">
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
      <View className="flex-row items-center gap-2 ml-3">
        <TouchableOpacity onPress={onEdit} hitSlop={8} activeOpacity={0.6}>
          <Ionicons name="pencil-outline" size={16} color="#60a5fa" />
        </TouchableOpacity>
        <TouchableOpacity onPress={onRemove} hitSlop={8} activeOpacity={0.6}>
          <Ionicons name="trash-outline" size={16} color="#f87171" />
        </TouchableOpacity>
      </View>
    </View>
  );
}

// --- Edit Modal ---

function EditExerciseModal({
  exercise,
  onSave,
  onClose,
}: {
  exercise: Record<string, unknown>;
  onSave: (updated: Record<string, unknown>) => void;
  onClose: () => void;
}) {
  const [name, setName] = useState((exercise.name as string) ?? "");
  const [sets, setSets] = useState(String(exercise.sets ?? ""));
  const [reps, setReps] = useState(String(exercise.reps ?? ""));
  const [restSec, setRestSec] = useState(String(exercise.rest_sec ?? ""));
  const [durationMin, setDurationMin] = useState(String(exercise.duration_min ?? ""));
  const [notes, setNotes] = useState((exercise.notes as string) ?? "");

  const handleSave = () => {
    const updated: Record<string, unknown> = { ...exercise, name };
    if (sets) updated.sets = parseInt(sets, 10) || sets;
    if (reps) updated.reps = parseInt(reps, 10) || reps;
    if (restSec) updated.rest_sec = parseInt(restSec, 10);
    if (durationMin) updated.duration_min = parseInt(durationMin, 10);
    if (notes) updated.notes = notes;
    else delete updated.notes;
    onSave(updated);
  };

  const hasSetsReps = exercise.sets !== undefined;
  const hasDuration = exercise.duration_min !== undefined;

  return (
    <Modal transparent animationType="fade">
      <View className="flex-1 bg-black/80 justify-center px-6">
        <View className="bg-neutral-900 rounded-2xl p-6">
          <Text className="text-white text-xl font-bold mb-5">Edit Exercise</Text>

          <View className="gap-4">
            {/* Name */}
            <View>
              <Text className="text-neutral-400 text-sm mb-1.5">Name</Text>
              <TextInput
                className="bg-neutral-800 rounded-xl px-4 py-3 text-white text-base"
                value={name}
                onChangeText={setName}
              />
            </View>

            {/* Sets & Reps */}
            {hasSetsReps && (
              <View className="flex-row gap-3">
                <View className="flex-1">
                  <Text className="text-neutral-400 text-sm mb-1.5">Sets</Text>
                  <TextInput
                    className="bg-neutral-800 rounded-xl px-4 py-3 text-white text-base"
                    value={sets}
                    onChangeText={setSets}
                    keyboardType="number-pad"
                  />
                </View>
                <View className="flex-1">
                  <Text className="text-neutral-400 text-sm mb-1.5">Reps</Text>
                  <TextInput
                    className="bg-neutral-800 rounded-xl px-4 py-3 text-white text-base"
                    value={reps}
                    onChangeText={setReps}
                  />
                </View>
                <View className="flex-1">
                  <Text className="text-neutral-400 text-sm mb-1.5">Rest (s)</Text>
                  <TextInput
                    className="bg-neutral-800 rounded-xl px-4 py-3 text-white text-base"
                    value={restSec}
                    onChangeText={setRestSec}
                    keyboardType="number-pad"
                  />
                </View>
              </View>
            )}

            {/* Duration */}
            {hasDuration && (
              <View>
                <Text className="text-neutral-400 text-sm mb-1.5">Duration (min)</Text>
                <TextInput
                  className="bg-neutral-800 rounded-xl px-4 py-3 text-white text-base"
                  value={durationMin}
                  onChangeText={setDurationMin}
                  keyboardType="number-pad"
                />
              </View>
            )}

            {/* Notes */}
            <View>
              <Text className="text-neutral-400 text-sm mb-1.5">Notes</Text>
              <TextInput
                className="bg-neutral-800 rounded-xl px-4 py-3 text-white text-base"
                value={notes}
                onChangeText={setNotes}
                placeholder="Optional"
                placeholderTextColor="#666"
              />
            </View>
          </View>

          {/* Buttons */}
          <View className="flex-row gap-3 mt-6">
            <TouchableOpacity
              onPress={onClose}
              className="flex-1 bg-neutral-800 rounded-xl py-3.5 items-center"
              activeOpacity={0.7}
            >
              <Text className="text-white text-base font-semibold">Cancel</Text>
            </TouchableOpacity>
            <TouchableOpacity
              onPress={handleSave}
              className="flex-1 bg-green-400 rounded-xl py-3.5 items-center"
              activeOpacity={0.8}
            >
              <Text className="text-black text-base font-bold">Save</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  );
}

// --- Helpers ---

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
