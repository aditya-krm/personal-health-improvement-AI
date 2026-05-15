import { Stack } from "expo-router";
import "../global.css";
import { AppProvider } from "../src/context";

export default function RootLayout() {
  return (
    <AppProvider>
      <Stack
        screenOptions={{
          headerShown: false,
        }}
      />
    </AppProvider>
  );
}
