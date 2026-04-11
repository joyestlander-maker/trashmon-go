import { View, Text, Pressable, StyleSheet, Animated, Platform, ScrollView } from "react-native";
import { useRouter } from "expo-router";
import { useState, useRef, useEffect } from "react";
import { ScreenContainer } from "@/components/screen-container";
import { useGame } from "@/lib/game-store";
import { useColors } from "@/hooks/use-colors";
import { TYPE_CONFIG, type TrashType } from "@/lib/game-store";
import * as Haptics from "expo-haptics";

type ScanState = "select" | "scanning" | "done";

export default function ScanScreen() {
  const router = useRouter();
  const { catchMonster } = useGame();
  const colors = useColors();
  const [scanState, setScanState] = useState<ScanState>("select");
  const [selectedType, setSelectedType] = useState<TrashType | null>(null);
  const pulseAnim = useRef(new Animated.Value(1)).current;
  const scanLineAnim = useRef(new Animated.Value(0)).current;

  // Pulse animation for the scan button
  useEffect(() => {
    if (scanState === "select" && selectedType) {
      const pulse = Animated.loop(
        Animated.sequence([
          Animated.timing(pulseAnim, {
            toValue: 1.08,
            duration: 1000,
            useNativeDriver: true,
          }),
          Animated.timing(pulseAnim, {
            toValue: 1,
            duration: 1000,
            useNativeDriver: true,
          }),
        ])
      );
      pulse.start();
      return () => pulse.stop();
    }
  }, [scanState, selectedType, pulseAnim]);

  // Scanning animation
  useEffect(() => {
    if (scanState === "scanning") {
      const scanLine = Animated.loop(
        Animated.sequence([
          Animated.timing(scanLineAnim, {
            toValue: 1,
            duration: 1500,
            useNativeDriver: true,
          }),
          Animated.timing(scanLineAnim, {
            toValue: 0,
            duration: 1500,
            useNativeDriver: true,
          }),
        ])
      );
      scanLine.start();
      return () => scanLine.stop();
    }
  }, [scanState, scanLineAnim]);

  const handleScan = async () => {
    if (scanState !== "select" || !selectedType) return;

    if (Platform.OS !== "web") {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    }

    setScanState("scanning");

    // Simulate scanning delay
    setTimeout(async () => {
      try {
        const monster = await catchMonster(selectedType);
        setScanState("done");

        if (Platform.OS !== "web") {
          Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
        }

        // Navigate to reveal screen
        router.push({
          pathname: "/monster-reveal",
          params: { monsterId: monster.id },
        } as any);

        // Reset after navigation
        setTimeout(() => {
          setScanState("select");
          setSelectedType(null);
        }, 500);
      } catch (e) {
        console.error("Failed to catch monster:", e);
        setScanState("select");
      }
    }, 2500);
  };

  const scanLineTranslate = scanLineAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [0, 240],
  });

  const trashTypes: TrashType[] = ["metal", "glass", "paper", "plastic", "electronic", "organic", "medical"];

  return (
    <ScreenContainer>
      <ScrollView contentContainerStyle={styles.container}>
        {scanState === "select" && (
          <>
            <View style={styles.header}>
              <Text style={[styles.title, { color: colors.foreground }]}>Hvad har du fundet?</Text>
              <Text style={[styles.subtitle, { color: colors.muted }]}>
                Vælg skraldtypen, så finder vi det rigtige TrashMon! 🎯
              </Text>
            </View>

            <View style={styles.typeGrid}>
              {trashTypes.map((type) => {
                const config = TYPE_CONFIG[type];
                const isSelected = selectedType === type;
                return (
                  <Pressable
                    key={type}
                    onPress={() => setSelectedType(type)}
                    style={({ pressed }) => [
                      styles.typeButton,
                      {
                        backgroundColor: isSelected ? config.color : colors.surface,
                        borderColor: config.color,
                        borderWidth: 2,
                        opacity: pressed ? 0.7 : 1,
                      },
                    ]}
                  >
                    <Text style={styles.typeEmoji}>{config.emoji}</Text>
                    <Text
                      style={[
                        styles.typeLabel,
                        {
                          color: isSelected ? "#FFF" : colors.foreground,
                          fontWeight: isSelected ? "bold" : "normal",
                        },
                      ]}
                    >
                      {config.label}
                    </Text>
                  </Pressable>
                );
              })}
            </View>

            {selectedType && (
              <Animated.View
                style={[
                  styles.scanButtonContainer,
                  {
                    transform: [{ scale: pulseAnim }],
                  },
                ]}
              >
                <Pressable
                  onPress={handleScan}
                  style={({ pressed }) => [
                    styles.scanButton,
                    {
                      backgroundColor: colors.primary,
                      opacity: pressed ? 0.8 : 1,
                    },
                  ]}
                >
                  <Text style={styles.scanButtonEmoji}>📸</Text>
                  <Text style={styles.scanButtonText}>Scan & Fang!</Text>
                </Pressable>
              </Animated.View>
            )}
          </>
        )}

        {scanState === "scanning" && (
          <>
            <View style={styles.scanningHeader}>
              <Text style={[styles.scanningTitle, { color: colors.foreground }]}>Skanner...</Text>
            </View>

            <View style={styles.viewfinderArea}>
              <View style={[styles.viewfinder, { borderColor: colors.primary }]}>
                {/* Corner brackets */}
                <View style={[styles.corner, styles.topLeft, { borderColor: colors.primary }]} />
                <View style={[styles.corner, styles.topRight, { borderColor: colors.primary }]} />
                <View style={[styles.corner, styles.bottomLeft, { borderColor: colors.primary }]} />
                <View style={[styles.corner, styles.bottomRight, { borderColor: colors.primary }]} />

                {/* Scan line animation */}
                <Animated.View
                  style={[
                    styles.scanLine,
                    {
                      backgroundColor: colors.primary,
                      transform: [{ translateY: scanLineTranslate }],
                    },
                  ]}
                />
              </View>
            </View>

            <Text style={[styles.scanningText, { color: colors.muted }]}>
              Finder det perfekte TrashMon...
            </Text>
          </>
        )}
      </ScrollView>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  container: {
    flexGrow: 1,
    paddingHorizontal: 16,
    paddingVertical: 20,
    gap: 24,
  },
  header: {
    alignItems: "center",
    gap: 8,
  },
  title: {
    fontSize: 28,
    fontWeight: "bold",
  },
  subtitle: {
    fontSize: 14,
    textAlign: "center",
  },
  typeGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "center",
    gap: 12,
  },
  typeButton: {
    width: "30%",
    minHeight: 100,
    borderRadius: 12,
    padding: 12,
    justifyContent: "center",
    alignItems: "center",
    gap: 8,
  },
  typeEmoji: {
    fontSize: 32,
  },
  typeLabel: {
    fontSize: 12,
    textAlign: "center",
  },
  scanButtonContainer: {
    alignItems: "center",
    marginTop: 20,
  },
  scanButton: {
    paddingHorizontal: 32,
    paddingVertical: 16,
    borderRadius: 50,
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8,
  },
  scanButtonEmoji: {
    fontSize: 24,
  },
  scanButtonText: {
    color: "#FFF",
    fontSize: 16,
    fontWeight: "bold",
  },
  scanningHeader: {
    alignItems: "center",
    marginTop: 20,
  },
  scanningTitle: {
    fontSize: 24,
    fontWeight: "bold",
  },
  viewfinderArea: {
    alignItems: "center",
    justifyContent: "center",
    marginVertical: 20,
  },
  viewfinder: {
    width: 280,
    height: 280,
    borderWidth: 3,
    borderRadius: 12,
    position: "relative",
    overflow: "hidden",
  },
  corner: {
    position: "absolute",
    width: 30,
    height: 30,
    borderWidth: 3,
  },
  topLeft: {
    top: -3,
    left: -3,
    borderRightWidth: 0,
    borderBottomWidth: 0,
  },
  topRight: {
    top: -3,
    right: -3,
    borderLeftWidth: 0,
    borderBottomWidth: 0,
  },
  bottomLeft: {
    bottom: -3,
    left: -3,
    borderRightWidth: 0,
    borderTopWidth: 0,
  },
  bottomRight: {
    bottom: -3,
    right: -3,
    borderLeftWidth: 0,
    borderTopWidth: 0,
  },
  scanLine: {
    position: "absolute",
    width: "100%",
    height: 3,
    top: 0,
  },
  scanningText: {
    textAlign: "center",
    fontSize: 14,
    marginTop: 20,
  },
});
