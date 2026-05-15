import { useState } from "react";
import { ScrollView, StatusBar, View } from "react-native";
import { CalorieRing } from "../src/components/CalorieRing";
import { FoodLogCard } from "../src/components/FoodLogCard";
import { Header } from "../src/components/Header";
import { WorkoutCard } from "../src/components/WorkoutCard";

export default function Index() {
  const [foodInput, setFoodInput] = useState("");
  const [exercises, setExercises] = useState([
    { name: "Pull-ups", done: false },
    { name: "Rows", done: true },
    { name: "Bicep Curls", done: false },
    { name: "Cardio", done: false },
  ]);
  const [foodLog] = useState([
    { name: "Oatmeal", kcal: 310 },
    { name: "Protein Shake", kcal: 250 },
  ]);

  const toggleExercise = (index: number) => {
    setExercises((prev) =>
      prev.map((ex, i) => (i === index ? { ...ex, done: !ex.done } : ex))
    );
  };

  return (
    <View className="flex-1 bg-black">
      <StatusBar barStyle="light-content" />
      <ScrollView
        contentContainerStyle={{ paddingHorizontal: 20, paddingTop: 60, paddingBottom: 40 }}
        showsVerticalScrollIndicator={false}
      >
        <Header />
        <CalorieRing consumed={560} goal={1700} />
        <WorkoutCard
          title="Pull Day"
          exercises={exercises}
          onToggle={toggleExercise}
        />
        <FoodLogCard
          foodInput={foodInput}
          onChangeInput={setFoodInput}
          onAdd={() => setFoodInput("")}
          recentItems={foodLog}
        />
      </ScrollView>
    </View>
  );
}
