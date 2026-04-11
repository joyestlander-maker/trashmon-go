import { useState, useRef, useEffect } from "react";
import { View, Text, Pressable, StyleSheet, Animated, Platform } from "react-native";
import { useRouter } from "expo-router";
import { ScreenContainer } from "@/components/screen-container";
import { useGame } from "@/lib/game-store";
import { useColors } from "@/hooks/use-colors";
import * as Haptics from "expo-haptics";

type ScanState = "ready" | "scanning" | "done";

export default function ScanScreen() {
  const router = useRouter();
  const { catchMonster } = useGame();
  const colors = useColors();
  const [scanState, setScanState] = useState<ScanState>("ready");
  const pulseAnim = useRef(new Animated.Value(1)).current;
  const scanLineAnim = useRef(new Animated.Value(0)).current;
  const rotateAnim = useRef(new Animated.Value(0)).current;

  // Pulse animation for the scan button
  useEffect(() => {
    if (scanState === "ready") {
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
  }, [scanState, pulseAnim]);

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
      const rotate = Animated.loop(
        Animated.timing(rotateAnim, {
          toValue: 1,
          duration: 2000,
          useNativeDriver: true,
        })
      );
      scanLine.start();
      rotate.start();
      return () => {
        scanLine.stop();
        rotate.stop();
      };
    }
  }, [scanState, scanLineAnim, rotateAnim]);

  const handleScan = async () => {
    if (scanState !== "ready") return;

    if (Platform.OS !== "web") {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    }

    setScanState("scanning");

    // Simulate scanning delay
    setTimeout(async () => {
      try {
        const monster = await catchMonster();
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
        setTimeout(() => setScanState("ready"), 500);
      } catch (e) {
        console.error("Failed to catch monster:", e);
        setScanState("ready");
      }
    }, 2500);
  };

  const scanLineTranslate = scanLineAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [0, 240],
  });

  const rotateInterpolate = rotateAnim.interpolate({
    inputRange: [0, 1],
    outputRange: ["0deg", "360deg"],
  });

  return (
    <ScreenContainer>
      <View style={styles.container}>
        {/* Viewfinder area */}
        <View style={styles.viewfinderArea}>
          <View style={[styles.viewfinder, { borderColor: colors.primary }]}>
            {/* Corner brackets */}
            <View style={[styles.corner, styles.topLeft, { borderColor: colors.primary }]} />
            <View style={[styles.corner, styles.topRight, { borderColor: colors.primary }]} />
            <View style={[styles.corner, styles.bottomLeft, { borderColor: colors.primary }]} />
            <View style={[styles.corner, styles.bottomRight, { borderColor: colors.primary }]} />

            {/* Simulated camera background */}
            <View style={[styles.cameraSimulation, { backgroundColor: colors.surface }]}>
              {scanState === "ready" && (
                <View style={styles.readyContent}>
                  <Text style={{ fontSize: 48 }}>📷</Text>
                  <Text style={[styles.readyText, { color: colors.muted }]}>
                    Peg kameraet mod et stykke skrald
                  </Text>
                </View>
              )}

              {scanState === "scanning" && (
                <View style={styles.scanningContent}>
                  <Animated.View
                    style={[
                      styles.scanLine,
                      {
                        backgroundColor: colors.primary,
                        transform: [{ translateY: scanLineTranslate }],
                      },
                    ]}
                  />
                  <Animated.Text
                    style={[
                      styles.scanIcon,
                      { transform: [{ rotate: rotateInterpolate }] },
                    ]}
                  >
                    ♻️
                  </Animated.Text>
                  <Text style={[styles.scanningText, { color: colors.primary }]}>
                    Scanner skrald...
                  </Text>
                </View>
              )}
            </View>
          </View>
        </View>

        {/* Bottom area */}
        <View style={styles.bottomArea}>
          <Text style={[styles.instruction, { color: colors.foreground }]}>
            {scanState === "ready"
              ? "Find noget skrald og tryk på knappen!"
              : scanState === "scanning"
              ? "Analyserer... Vent venligst!"
              : "Fanget!"}
          </Text>

          {/* Scan button */}
          <Animated.View style={{ transform: [{ scale: scanState === "ready" ? pulseAnim : 1 }] }}>
            <Pressable
              onPress={handleScan}
              style={({ pressed }) => [
                styles.scanButton,
                {
                  backgroundColor: scanState === "scanning" ? colors.muted : colors.primary,
                },
                pressed && scanState === "ready" && { transform: [{ scale: 0.95 }] },
              ]}
              disabled={scanState !== "ready"}
            >
              <Text style={styles.scanButtonText}>
                {scanState === "ready" ? "SCAN SKRALD" : scanState === "scanning" ? "SCANNER..." : "FANGET!"}
              </Text>
            </Pressable>
          </Animated.View>

          <Text style={[styles.hint, { color: colors.muted }]}>
            Tryk for at fange et TrashMon!
          </Text>
        </View>
      </View>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: "space-between",
  },
  viewfinderArea: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    padding: 24,
  },
  viewfinder: {
    width: 280,
    height: 280,
    borderRadius: 20,
    position: "relative",
    overflow: "hidden",
  },
  corner: {
    position: "absolute",
    width: 30,
    height: 30,
    borderWidth: 3,
    zIndex: 10,
  },
  topLeft: {
    top: 0,
    left: 0,
    borderRightWidth: 0,
    borderBottomWidth: 0,
    borderTopLeftRadius: 20,
  },
  topRight: {
    top: 0,
    right: 0,
    borderLeftWidth: 0,
    borderBottomWidth: 0,
    borderTopRightRadius: 20,
  },
  bottomLeft: {
    bottom: 0,
    left: 0,
    borderRightWidth: 0,
    borderTopWidth: 0,
    borderBottomLeftRadius: 20,
  },
  bottomRight: {
    bottom: 0,
    right: 0,
    borderLeftWidth: 0,
    borderTopWidth: 0,
    borderBottomRightRadius: 20,
  },
  cameraSimulation: {
    flex: 1,
    borderRadius: 16,
    margin: 4,
    alignItems: "center",
    justifyContent: "center",
    overflow: "hidden",
  },
  readyContent: {
    alignItems: "center",
    gap: 12,
  },
  readyText: {
    fontSize: 14,
    textAlign: "center",
    paddingHorizontal: 20,
  },
  scanningContent: {
    flex: 1,
    width: "100%",
    alignItems: "center",
    justifyContent: "center",
  },
  scanLine: {
    position: "absolute",
    left: 0,
    right: 0,
    height: 3,
    opacity: 0.6,
  },
  scanIcon: {
    fontSize: 48,
  },
  scanningText: {
    fontSize: 16,
    fontWeight: "600",
    marginTop: 12,
  },
  bottomArea: {
    alignItems: "center",
    paddingBottom: 32,
    paddingHorizontal: 24,
    gap: 12,
  },
  instruction: {
    fontSize: 16,
    fontWeight: "600",
    textAlign: "center",
  },
  scanButton: {
    width: 200,
    height: 56,
    borderRadius: 28,
    alignItems: "center",
    justifyContent: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 6,
  },
  scanButtonText: {
    color: "#FFFFFF",
    fontSize: 18,
    fontWeight: "800",
    letterSpacing: 1,
  },
  hint: {
    fontSize: 12,
  },
});
