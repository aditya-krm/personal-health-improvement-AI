import { ScrollView, StatusBar, View } from "react-native";
import { CalorieRing } from "../src/components/CalorieRing";
import { FoodLogCard } from "../src/components/FoodLogCard";
import { Header } from "../src/components/Header";
import { WorkoutCard } from "../src/components/WorkoutCard";

export default function Index() {
  return (
    <View className="flex-1 bg-black">
      <StatusBar barStyle="light-content" />
      <ScrollView
        contentContainerStyle={{ paddingHorizontal: 20, paddingTop: 60, paddingBottom: 40 }}
        showsVerticalScrollIndicator={false}
      >
        <Header />
        <CalorieRing />
        <WorkoutCard />
        <FoodLogCard />
      </ScrollView>
    </View>
  );
}
