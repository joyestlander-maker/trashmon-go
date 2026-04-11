import { useEffect, useState } from "react";
import { useRouter } from "expo-router";
import { View, ActivityIndicator } from "react-native";
import { loadGameState } from "@/lib/game-store";
import { useColors } from "@/hooks/use-colors";

/**
 * Gatekeeper route that decides whether to show welcome or tabs
 * based on whether the user has seen the welcome screen before.
 */
export default function IndexScreen() {
  const router = useRouter();
  const colors = useColors();
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const checkAndRoute = async () => {
      try {
        const player = await loadGameState();
        if (!player.hasSeenWelcome) {
          router.replace("/welcome");
        } else {
          router.replace("/(tabs)");
        }
      } catch (error) {
        // If there's an error loading, show welcome
        router.replace("/welcome");
      } finally {
        setIsLoading(false);
      }
    };

    checkAndRoute();
  }, [router]);

  // Show loading screen while determining route
  return (
    <View style={{ flex: 1, justifyContent: "center", alignItems: "center", backgroundColor: colors.background }}>
      <ActivityIndicator size="large" color={colors.primary} />
    </View>
  );
}
