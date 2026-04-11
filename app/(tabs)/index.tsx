import { useEffect } from "react";
import { useRouter } from "expo-router";
import { View, ActivityIndicator } from "react-native";
import { useColors } from "@/hooks/use-colors";

/**
 * Home tab that redirects to the welcome screen.
 * This allows users to always return to the welcome screen from the game tabs.
 */
export default function HomeScreen() {
  const router = useRouter();
  const colors = useColors();

  useEffect(() => {
    // Redirect to welcome screen
    router.replace("/welcome");
  }, [router]);

  return (
    <View style={{ flex: 1, justifyContent: "center", alignItems: "center", backgroundColor: colors.background }}>
      <ActivityIndicator size="large" color={colors.primary} />
    </View>
  );
}
