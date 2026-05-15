import { Stack } from "expo-router";
import "../global.css";
import { StatusToast } from "../src/components/StatusToast";
import { AppProvider, ErrorProvider } from "../src/context";

export default function RootLayout() {
  return (
    <ErrorProvider>
      <AppProvider>
        <Stack
          screenOptions={{
            headerShown: false,
            animation: "fade",
          }}
        />
        <StatusToast />
      </AppProvider>
    </ErrorProvider>
  );
}
