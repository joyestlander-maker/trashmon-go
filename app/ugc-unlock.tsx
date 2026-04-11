import { useEffect, useState } from "react";
import { Text, View, Pressable } from "react-native";
import { useLocalSearchParams, useRouter } from "expo-router";
import { ScreenContainer } from "@/components/screen-container";
import { useColors } from "@/hooks/use-colors";

export default function UGCUnlockScreen() {
  const router = useRouter();
  const params = useLocalSearchParams();
  const colors = useColors();
  const milestone = params.milestone as string || "10";
  const [scale, setScale] = useState(0.8);

  useEffect(() => {
    // Animate in
    const timer = setTimeout(() => setScale(1), 100);
    return () => clearTimeout(timer);
  }, []);

  return (
    <ScreenContainer className="justify-center items-center p-6">
      <View
        style={{
          transform: [{ scale }],
          opacity: scale === 1 ? 1 : 0.5,
        }}
        className="items-center gap-6"
      >
        <Text className="text-7xl">🎉</Text>

        <View className="items-center gap-2">
          <Text className="text-3xl font-bold text-foreground text-center">
            Tillykke!
          </Text>
          <Text className="text-lg text-muted text-center">
            Du har samlet {milestone} stykker skrald!
          </Text>
        </View>

        <View
          className="w-full rounded-2xl p-6 items-center gap-3"
          style={{ backgroundColor: colors.surface }}
        >
          <Text className="text-5xl">🎨</Text>
          <Text className="text-xl font-bold text-foreground text-center">
            Upload-evne låst op!
          </Text>
          <Text className="text-sm text-muted text-center leading-relaxed">
            Du kan nu uploade dine egne TrashMons og dele dem med verden!
          </Text>
        </View>

        <Pressable
          onPress={() => router.push("/(tabs)/ugc")}
          style={({ pressed }) => [
            {
              backgroundColor: colors.primary,
              borderRadius: 12,
              paddingVertical: 14,
              paddingHorizontal: 32,
              opacity: pressed ? 0.8 : 1,
            },
          ]}
        >
          <Text className="text-base font-bold text-background text-center">
            Gå til Upload 🚀
          </Text>
        </Pressable>

        <Pressable
          onPress={() => router.back()}
          style={({ pressed }) => [
            {
              opacity: pressed ? 0.6 : 1,
            },
          ]}
        >
          <Text className="text-base text-primary font-semibold">
            Fortsæt spillet
          </Text>
        </Pressable>
      </View>
    </ScreenContainer>
  );
}
