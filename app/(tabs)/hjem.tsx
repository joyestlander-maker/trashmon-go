import { ScrollView, View, Text, Pressable, Animated } from "react-native";
import { Image } from "expo-image";
import { ScreenContainer } from "@/components/screen-container";
import { useColors } from "@/hooks/use-colors";
import { useAudioPlayer } from "expo-audio";
import { useRef, useState, useEffect } from "react";
import * as Haptics from "expo-haptics";
import { Platform, StyleSheet } from "react-native";

export default function HjemScreen() {
  const colors = useColors();
  const player = useAudioPlayer(require("@/assets/audio/welcome.mp3"));
  const [isPlaying, setIsPlaying] = useState(false);
  const scaleAnim = useRef(new Animated.Value(0.8)).current;
  const opacityAnim = useRef(new Animated.Value(0)).current;

  const welcomeText = "Velkommen, TrashMon Trainer! Verden er fuld af skrald, men det er ikke nødvendigvis noget dårligt. Den er også fuld af magiske monstre, der venter på at blive fanget. Din mission? Scan de stykker skrald, som du finder i naturen, fang TrashMons og hjælp med at gøre planeten renere.";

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

  const handlePlayAudio = () => {
    if (Platform.OS !== "web") {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    }
    if (isPlaying) {
      player.pause();
      setIsPlaying(false);
    } else {
      player.play();
      setIsPlaying(true);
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

          {/* Welcome Message with Audio */}
          <Pressable
            onPress={handlePlayAudio}
            style={[styles.messageCard, { backgroundColor: colors.surface, borderColor: colors.border }]}
          >
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
              <Text style={[styles.messageTitle, { color: colors.foreground }]}>
                Velkommen, TrashMon Trainer! 🎮
              </Text>
              <Text style={{ fontSize: 20 }}>{isPlaying ? '⏸️' : '🔊'}</Text>
            </View>
            <Text style={[styles.messageText, { color: colors.foreground }]}>
              Verden er fuld af skrald, men det er ikke nødvendigvis noget dårligt. Den er også fuld af magiske monstre, der venter på at blive fanget.
            </Text>
            <Text style={[styles.messageText, { color: colors.foreground }]}>
              Din mission? Scan de stykker skrald, som du finder i naturen, fang TrashMons og hjælp med at gøre planeten renere. 🌍♻️
            </Text>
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
              title="Gør Planeten Renere"
              description="Hver monster = mindre skrald i naturen"
              colors={colors}
            />
          </View>
        </View>
      </ScrollView>
    </ScreenContainer>
  );
}

function FeatureItem({ emoji, title, description, colors }: any) {
  return (
    <View style={[styles.featureItem, { backgroundColor: colors.surface, borderColor: colors.border }]}>
      <Text style={styles.featureEmoji}>{emoji}</Text>
      <Text style={[styles.featureTitle, { color: colors.foreground }]}>{title}</Text>
      <Text style={[styles.featureDescription, { color: colors.muted }]}>{description}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  scrollContent: {
    flexGrow: 1,
    paddingVertical: 20,
    paddingHorizontal: 16,
  },
  container: {
    flex: 1,
    gap: 24,
  },
  logoContainer: {
    alignItems: "center",
    marginBottom: 16,
  },
  logo: {
    width: 120,
    height: 120,
  },
  title: {
    fontSize: 32,
    fontWeight: "bold",
    textAlign: "center",
  },
  subtitle: {
    fontSize: 14,
    textAlign: "center",
    marginBottom: 8,
  },
  messageCard: {
    borderWidth: 1,
    borderRadius: 16,
    padding: 16,
    gap: 12,
  },
  messageTitle: {
    fontSize: 18,
    fontWeight: "600",
  },
  messageText: {
    fontSize: 14,
    lineHeight: 20,
  },
  featuresContainer: {
    gap: 12,
  },
  featureItem: {
    borderWidth: 1,
    borderRadius: 12,
    padding: 16,
    alignItems: "center",
    gap: 8,
  },
  featureEmoji: {
    fontSize: 32,
  },
  featureTitle: {
    fontSize: 16,
    fontWeight: "600",
  },
  featureDescription: {
    fontSize: 12,
    textAlign: "center",
  },
});
