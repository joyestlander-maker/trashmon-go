import { useEffect, useState } from "react";
import { useRouter } from "expo-router";
import { View, ActivityIndicator } from "react-native";
import { loadGameState } from "@/lib/game-store";
import { useColors } from "@/hooks/use-colors";

/**
 * Home screen that always shows the welcome screen.
 * The welcome screen provides navigation to the game tabs.
 */
export default function IndexScreen() {
  const colors = useColors();

  // Show loading screen - welcome will be shown by root layout
  return (
    <View style={{ flex: 1, justifyContent: "center", alignItems: "center", backgroundColor: colors.background }}>
      <ActivityIndicator size="large" color={colors.primary} />
    </View>
  );
}
