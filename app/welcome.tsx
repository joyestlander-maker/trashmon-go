import { View, Text, Pressable, ScrollView, StyleSheet, Animated } from "react-native";
import { Image } from "expo-image";
import { useRouter } from "expo-router";
import { ScreenContainer } from "@/components/screen-container";
import { useColors } from "@/hooks/use-colors";
import { useGame } from "@/lib/game-store";
import { useRef, useEffect, useState } from "react";
import * as Haptics from "expo-haptics";
import * as Speech from "expo-speech";
import { Platform } from "react-native";

export default function WelcomeScreen() {
  const router = useRouter();
  const colors = useColors();
  const { markWelcomeAsSeen } = useGame();
  const scaleAnim = useRef(new Animated.Value(0.8)).current;
  const opacityAnim = useRef(new Animated.Value(0)).current;
  const [isSpeaking, setIsSpeaking] = useState(false);

  const welcomeText = "Velkommen, TrashMon Trainer! Verden er fuld af skrald, men det er ikke noget dårligt – det er fuldt af magiske monstre, der venter på at blive fanget! Din mission: Scan stykker skrald i den virkelige verden, fang TrashMons, og hjælp med at gøre planeten renere.";

  // Entrance animation
  useEffect(() => {
    Animated.parallel([
      Animated.timing(scaleAnim, {
        toValue: 1,
        duration: 600,
        useNativeDriver: true,
      }),
      Animated.timing(opacityAnim, {
        toValue: 1,
        duration: 600,
        useNativeDriver: true,
      }),
    ]).start();
  }, [scaleAnim, opacityAnim]);

  const handleStart = async () => {
    if (Platform.OS !== "web") {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    }
    await markWelcomeAsSeen();
    router.replace("/(tabs)");
  };

  const handleSpeakWelcome = async () => {
    if (isSpeaking) {
      await Speech.stop();
      setIsSpeaking(false);
    } else {
      setIsSpeaking(true);
      try {
        await Speech.speak(welcomeText, {
          language: "da",
          pitch: 1.0,
          rate: 0.9,
          onDone: () => setIsSpeaking(false),
          onError: () => setIsSpeaking(false),
        });
      } catch (error) {
        setIsSpeaking(false);
      }
    }
  };

  return (
    <ScreenContainer edges={["top", "bottom", "left", "right"]} className="flex-1">
      <ScrollView contentContainerStyle={styles.scrollContent}>
        <View style={styles.container}>
          {/* Logo Animation */}
          <Animated.View
            style={[
              styles.logoContainer,
              {
                transform: [{ scale: scaleAnim }],
                opacity: opacityAnim,
              },
            ]}
          >
            <Image
              source={require("@/assets/images/icon.png")}
              style={styles.logo}
              contentFit="contain"
            />
          </Animated.View>

          {/* Title */}
          <Text style={[styles.title, { color: colors.foreground }]}>
            TrashMon Go
          </Text>

          {/* Subtitle */}
          <Text style={[styles.subtitle, { color: colors.muted }]}>
            Fang skraldets hemmeligheder!
          </Text>

          {/* Welcome Message */}
          <Pressable
            onPress={handleSpeakWelcome}
            style={({ pressed }) => [
              {
                opacity: pressed ? 0.8 : 1,
              },
            ]}
          >
            <View style={[styles.messageCard, { backgroundColor: colors.surface, borderColor: colors.border }]}>
              <Text style={[styles.messageTitle, { color: colors.foreground }]}>
                Velkommen, TrashMon Trainer! 🎮
              </Text>
              <Text style={[styles.messageText, { color: colors.foreground }]}>
                Verden er fuld af skrald, men det er ikke noget dårligt – det er fuldt af magiske monstre, der venter på at blive fanget!
              </Text>
              <Text style={[styles.messageText, { color: colors.foreground }]}>
                Din mission: Scan stykker skrald i den virkelige verden, fang TrashMons, og hjælp med at gøre planeten renere. 🌍♻️
              </Text>
              <Text style={[styles.speakHint, { color: colors.primary }]}>
                {isSpeaking ? "🔊 Lytter..." : "🔊 Tryk for at høre"}
              </Text>
            </View>
          </Pressable>

          {/* Features */}
          <View style={styles.featuresContainer}>
            <FeatureItem
              emoji="📷"
              title="Scan & Fang"
              description="Find skrald og fang unikke TrashMons"
              colors={colors}
            />
            <FeatureItem
              emoji="⭐"
              title="Saml & Opgrader"
              description="Byg din egen samling af monstre"
              colors={colors}
            />
            <FeatureItem
              emoji="🌍"
              title="Miljøhelt"
              description="Spor hvor meget skrald du har reddet"
              colors={colors}
            />
          </View>

          {/* Start Button */}
          <Pressable
            onPress={handleStart}
            style={({ pressed }) => [
              styles.startButton,
              {
                backgroundColor: colors.primary,
              },
              pressed && { transform: [{ scale: 0.95 }], opacity: 0.9 },
            ]}
          >
            <Text style={styles.startButtonText}>Start Eventyr 🚀</Text>
          </Pressable>

          {/* Fun Fact */}
          <Text style={[styles.funFact, { color: colors.muted }]}>
            💡 Tip: Hver TrashMon du fanger giver dig XP og bringer dig tættere på at blive en Miljøkæmpe!
          </Text>
        </View>
      </ScrollView>
    </ScreenContainer>
  );
}

interface FeatureItemProps {
  emoji: string;
  title: string;
  description: string;
  colors: any;
}

function FeatureItem({ emoji, title, description, colors }: FeatureItemProps) {
  return (
    <View style={[styles.featureItem, { backgroundColor: colors.surface, borderColor: colors.border }]}>
      <Text style={styles.featureEmoji}>{emoji}</Text>
      <Text style={[styles.featureTitle, { color: colors.foreground }]}>{title}</Text>
      <Text style={[styles.featureDescription, { color: colors.muted }]}>
        {description}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  scrollContent: {
    flexGrow: 1,
    paddingHorizontal: 20,
    paddingVertical: 24,
  },
  container: {
    flex: 1,
    justifyContent: "space-between",
    alignItems: "center",
  },
  logoContainer: {
    marginBottom: 24,
    marginTop: 20,
  },
  logo: {
    width: 140,
    height: 140,
    borderRadius: 28,
  },
  title: {
    fontSize: 42,
    fontWeight: "900",
    textAlign: "center",
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 16,
    textAlign: "center",
    marginBottom: 24,
    fontStyle: "italic",
  },
  messageCard: {
    borderRadius: 20,
    padding: 20,
    marginBottom: 24,
    borderWidth: 1,
    gap: 12,
  },
  messageTitle: {
    fontSize: 20,
    fontWeight: "800",
    marginBottom: 8,
  },
  messageText: {
    fontSize: 15,
    lineHeight: 22,
  },
  speakHint: {
    fontSize: 12,
    fontWeight: "600",
    marginTop: 8,
    textAlign: "center",
  },
  featuresContainer: {
    width: "100%",
    gap: 12,
    marginBottom: 24,
  },
  featureItem: {
    borderRadius: 16,
    padding: 16,
    alignItems: "center",
    borderWidth: 1,
  },
  featureEmoji: {
    fontSize: 36,
    marginBottom: 8,
  },
  featureTitle: {
    fontSize: 16,
    fontWeight: "700",
    marginBottom: 4,
    textAlign: "center",
  },
  featureDescription: {
    fontSize: 13,
    textAlign: "center",
    lineHeight: 18,
  },
  startButton: {
    width: "100%",
    paddingVertical: 16,
    borderRadius: 28,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 16,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 6,
  },
  startButtonText: {
    color: "#FFFFFF",
    fontSize: 18,
    fontWeight: "800",
    letterSpacing: 0.5,
  },
  funFact: {
    fontSize: 13,
    textAlign: "center",
    lineHeight: 18,
    paddingHorizontal: 12,
  },
});
