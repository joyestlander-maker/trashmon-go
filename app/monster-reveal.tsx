import { useEffect, useRef, useState } from "react";
import { View, Text, Pressable, StyleSheet, Animated, Dimensions } from "react-native";
import { useLocalSearchParams, useRouter } from "expo-router";
import { Image } from "expo-image";
import { ScreenContainer } from "@/components/screen-container";
import { useGame, RARITY_CONFIG, TYPE_CONFIG } from "@/lib/game-store";
import { getMonsterImage, getMonsterPlaceholderColor } from "@/lib/monster-images";
import { useColors } from "@/hooks/use-colors";

const { width: SCREEN_WIDTH } = Dimensions.get("window");

// Enhanced confetti particle with more variety
function ConfettiParticle({ delay, color }: { delay: number; color: string }) {
  const translateY = useRef(new Animated.Value(-30)).current;
  const translateX = useRef(new Animated.Value(Math.random() * SCREEN_WIDTH)).current;
  const opacity = useRef(new Animated.Value(0)).current;
  const rotate = useRef(new Animated.Value(0)).current;
  const scaleAnim = useRef(new Animated.Value(0)).current;
  const swayX = useRef(new Animated.Value(0)).current;

  // Random size for variety
  const size = 8 + Math.random() * 14;
  const duration = 2500 + Math.random() * 1500;
  const swayAmount = 30 + Math.random() * 60;

  useEffect(() => {
    const startX = Math.random() * SCREEN_WIDTH;
    translateX.setValue(startX);

    Animated.sequence([
      Animated.delay(delay),
      Animated.parallel([
        // Fade in quickly
        Animated.timing(opacity, { toValue: 1, duration: 150, useNativeDriver: true }),
        // Scale up for pop effect
        Animated.timing(scaleAnim, { toValue: 1, duration: 200, useNativeDriver: true }),
        // Fall down
        Animated.timing(translateY, {
          toValue: 700,
          duration: duration,
          useNativeDriver: true,
        }),
        // Spin multiple times
        Animated.timing(rotate, {
          toValue: 2 + Math.random() * 4,
          duration: duration,
          useNativeDriver: true,
        }),
        // Sway side to side
        Animated.loop(
          Animated.sequence([
            Animated.timing(swayX, {
              toValue: swayAmount,
              duration: 1000,
              useNativeDriver: true,
            }),
            Animated.timing(swayX, {
              toValue: -swayAmount,
              duration: 1000,
              useNativeDriver: true,
            }),
          ])
        ),
      ]),
      // Fade out at the end
      Animated.timing(opacity, { toValue: 0, duration: 300, useNativeDriver: true }),
    ]).start();
  }, [delay, translateX, translateY, opacity, rotate, scaleAnim, swayX]);

  const rotateInterpolate = rotate.interpolate({
    inputRange: [0, 6],
    outputRange: ["0deg", "2160deg"],
  });

  // Alternate between circle and square shapes
  const isSquare = Math.random() > 0.5;

  return (
    <Animated.View
      style={{
        position: "absolute",
        top: 0,
        left: 0,
        width: size,
        height: size,
        borderRadius: isSquare ? 2 : size / 2,
        backgroundColor: color,
        opacity,
        transform: [
          { translateX: swayX },
          { translateY },
          { rotate: rotateInterpolate },
          { scale: scaleAnim },
        ],
      }}
    />
  );
}

export default function MonsterRevealScreen() {
  const { monsterId } = useLocalSearchParams<{ monsterId: string }>();
  const router = useRouter();
  const { player } = useGame();
  const colors = useColors();

  const scaleAnim = useRef(new Animated.Value(0)).current;
  const fadeAnim = useRef(new Animated.Value(0)).current;

  const monster = player.collection.find((m) => m.id === monsterId);

  useEffect(() => {
    Animated.sequence([
      Animated.delay(300),
      Animated.spring(scaleAnim, {
        toValue: 1,
        tension: 50,
        friction: 7,
        useNativeDriver: true,
      }),
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 400,
        useNativeDriver: true,
      }),
    ]).start();
  }, [scaleAnim, fadeAnim]);

  if (!monster) {
    return (
      <ScreenContainer className="flex-1 items-center justify-center">
        <Text className="text-lg text-muted">Monster ikke fundet</Text>
        <Pressable
          onPress={() => router.back()}
          style={({ pressed }) => [pressed && { opacity: 0.7 }]}
        >
          <Text className="text-primary mt-4 text-base font-semibold">Gå tilbage</Text>
        </Pressable>
      </ScreenContainer>
    );
  }

  const image = getMonsterImage(monster.imageKey);
  const placeholderColor = getMonsterPlaceholderColor(monster.imageKey);
  const rarityConfig = RARITY_CONFIG[monster.rarity];
  const typeConfig = TYPE_CONFIG[monster.type];

  const confettiColors = [
    "#FF8C42", // Orange
    "#4CAF50", // Green
    "#2196F3", // Blue
    "#FFD700", // Gold
    "#E53935", // Red
    "#9C27B0", // Purple
    "#FF1493", // Deep Pink
    "#00BCD4", // Cyan
    "#FFC107", // Amber
    "#00E676", // Bright Green
    "#FF6E40", // Deep Orange
    "#7C4DFF", // Deep Purple
  ];

  return (
    <ScreenContainer edges={["top", "bottom", "left", "right"]}>
      <View style={styles.container}>
        {/* Festive Confetti - More particles, more fun! */}
        {Array.from({ length: 80 }).map((_, i) => (
          <ConfettiParticle
            key={i}
            delay={i * 40 + Math.random() * 100}
            color={confettiColors[Math.floor(Math.random() * confettiColors.length)]}
          />
        ))}

        {/* Title */}
        <Text style={[styles.title, { color: colors.primary }]}>
          FANGET!
        </Text>

        {/* Monster Image */}
        <Animated.View
          style={[
            styles.monsterContainer,
            {
              transform: [{ scale: scaleAnim }],
              borderColor: rarityConfig.color,
            },
          ]}
        >
          {image ? (
            <Image source={image} style={styles.monsterImage} contentFit="cover" />
          ) : (
            <View style={[styles.monsterPlaceholder, { backgroundColor: placeholderColor + "30" }]}>
              <Text style={[styles.monsterPlaceholderText, { color: placeholderColor }]}>
                {monster.name[0]}
              </Text>
            </View>
          )}
        </Animated.View>

        {/* Monster Info */}
        <Animated.View style={[styles.infoSection, { opacity: fadeAnim }]}>
          <Text style={[styles.monsterName, { color: colors.foreground }]}>
            {monster.name}
          </Text>

          {/* Type Badge */}
          <View style={[styles.typeBadge, { backgroundColor: typeConfig.color + "20" }]}>
            <Text style={{ fontSize: 14 }}>{typeConfig.emoji}</Text>
            <Text style={[styles.typeText, { color: typeConfig.color }]}>
              {typeConfig.label}
            </Text>
          </View>

          {/* Rarity Stars */}
          <View style={styles.rarityRow}>
            {Array.from({ length: rarityConfig.stars }).map((_, i) => (
              <Text key={i} style={{ color: rarityConfig.color, fontSize: 24 }}>
                ★
              </Text>
            ))}
            <Text style={[styles.rarityLabel, { color: rarityConfig.color }]}>
              {monster.rarity === "common"
                ? "Almindelig"
                : monster.rarity === "uncommon"
                ? "Ualmindelig"
                : monster.rarity === "rare"
                ? "Sjælden"
                : "Legendarisk"}
            </Text>
          </View>

          {/* XP Earned */}
          <View style={[styles.xpBadge, { backgroundColor: colors.success + "20" }]}>
            <Text style={[styles.xpText, { color: colors.success }]}>
              +{monster.xpValue} XP
            </Text>
          </View>
        </Animated.View>

        {/* Buttons */}
        <Animated.View style={[styles.buttonSection, { opacity: fadeAnim }]}>
          <Pressable
            onPress={() => router.back()}
            style={({ pressed }) => [
              styles.primaryButton,
              { backgroundColor: colors.primary },
              pressed && { transform: [{ scale: 0.97 }], opacity: 0.9 },
            ]}
          >
            <Text style={styles.primaryButtonText}>Tilføj til Samling</Text>
          </Pressable>
        </Animated.View>
      </View>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 24,
  },
  title: {
    fontSize: 36,
    fontWeight: "900",
    letterSpacing: 4,
    marginBottom: 24,
  },
  monsterContainer: {
    width: 200,
    height: 200,
    borderRadius: 24,
    overflow: "hidden",
    borderWidth: 3,
    marginBottom: 24,
  },
  monsterImage: {
    width: "100%",
    height: "100%",
  },
  monsterPlaceholder: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  monsterPlaceholderText: {
    fontSize: 64,
    fontWeight: "bold",
  },
  infoSection: {
    alignItems: "center",
    gap: 8,
  },
  monsterName: {
    fontSize: 28,
    fontWeight: "800",
  },
  typeBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: 12,
  },
  typeText: {
    fontSize: 14,
    fontWeight: "600",
  },
  rarityRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  rarityLabel: {
    fontSize: 14,
    fontWeight: "600",
    marginLeft: 4,
  },
  xpBadge: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 12,
    marginTop: 4,
  },
  xpText: {
    fontSize: 18,
    fontWeight: "800",
  },
  buttonSection: {
    marginTop: 32,
    width: "100%",
    alignItems: "center",
    gap: 12,
  },
  primaryButton: {
    width: "80%",
    paddingVertical: 16,
    borderRadius: 28,
    alignItems: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 6,
  },
  primaryButtonText: {
    color: "#FFFFFF",
    fontSize: 18,
    fontWeight: "700",
  },
});
