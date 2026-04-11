import { View, Text, Pressable, StyleSheet, Animated, Platform, ScrollView } from "react-native";
import { useRouter } from "expo-router";
import { useState, useRef, useEffect } from "react";
import { CameraView, useCameraPermissions } from "expo-camera";
import { ScreenContainer } from "@/components/screen-container";
import { useGame } from "@/lib/game-store";
import { useColors } from "@/hooks/use-colors";
import { TYPE_CONFIG, type TrashType } from "@/lib/game-store";
import * as Haptics from "expo-haptics";

type ScanState = "select" | "camera" | "catching";

export default function ScanScreen() {
  const router = useRouter();
  const { catchMonster } = useGame();
  const colors = useColors();
  const [scanState, setScanState] = useState<ScanState>("select");
  const [selectedType, setSelectedType] = useState<TrashType | null>(null);
  const [permission, requestPermission] = useCameraPermissions();
  const cameraRef = useRef<CameraView>(null);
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

  // Scanning animation in camera
  useEffect(() => {
    if (scanState === "camera") {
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

  const handleOpenCamera = async () => {
    if (Platform.OS !== "web") {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    }

    if (!permission?.granted) {
      const result = await requestPermission();
      if (!result.granted) {
        alert("Kamera-tilladelse er påkrævet for at scanne skrald");
        return;
      }
    }

    setScanState("camera");
  };

  const handleCapture = async () => {
    if (!cameraRef.current) return;

    if (Platform.OS !== "web") {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    }

    setScanState("catching");

    try {
      // Simulate catching delay (scanning animation runs during this time)
      await new Promise(resolve => setTimeout(resolve, 2500));

      const monster = await catchMonster(selectedType!);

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
      setScanState("camera");
    }
  };

  const scanLineTranslate = scanLineAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [0, 240],
  });

  const trashTypes: TrashType[] = ["metal", "glass", "paper", "plastic", "electronic", "organic", "medical"];

  // Camera permission not loaded yet
  if (!permission) {
    return (
      <ScreenContainer>
        <View style={styles.container}>
          <Text style={[styles.title, { color: colors.foreground }]}>Indlæser...</Text>
        </View>
      </ScreenContainer>
    );
  }

  return (
    <ScreenContainer edges={scanState !== "select" ? ["top", "bottom", "left", "right"] : ["top", "left", "right"]}>
      {scanState === "select" && (
        <ScrollView contentContainerStyle={styles.container}>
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
                onPress={handleOpenCamera}
                style={({ pressed }) => [
                  styles.scanButton,
                  {
                    backgroundColor: colors.primary,
                    opacity: pressed ? 0.8 : 1,
                  },
                ]}
              >
                <Text style={styles.scanButtonEmoji}>📷</Text>
                <Text style={styles.scanButtonText}>Åbn Kamera</Text>
              </Pressable>
            </Animated.View>
          )}
        </ScrollView>
      )}

      {(scanState === "camera" || scanState === "catching") && permission.granted && (
        <View style={styles.cameraContainer}>
          <CameraView
            ref={cameraRef}
            style={styles.camera}
            facing="back"
          />
          
          {/* Scanner overlay */}
          <View style={styles.scannerOverlay}>
            {/* Close button */}
            <Pressable
              onPress={() => setScanState("select")}
              style={({ pressed }) => [
                styles.closeButton,
                { opacity: pressed ? 0.6 : 1 },
              ]}
            >
              <Text style={styles.closeButtonText}>✕</Text>
            </Pressable>

            {/* Viewfinder with scanner animation */}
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

            {/* Status text */}
            <Text style={[styles.statusText, { color: colors.foreground }]}>
              {scanState === "catching" ? "Fanger TrashMon..." : "Rettud på skraldet"}
            </Text>

            {/* Capture button */}
            <View style={styles.captureButtonContainer}>
              <Pressable
                onPress={handleCapture}
                disabled={scanState === "catching"}
                style={({ pressed }) => [
                  styles.captureButton,
                  { opacity: scanState === "catching" ? 0.5 : pressed ? 0.8 : 1 },
                ]}
              >
                <View style={styles.captureButtonInner} />
              </Pressable>
            </View>
          </View>
        </View>
      )}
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
  cameraContainer: {
    flex: 1,
  },
  camera: {
    flex: 1,
  },
  scannerOverlay: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    justifyContent: "space-between",
    alignItems: "center",
    paddingVertical: 20,
    paddingHorizontal: 16,
  },
  closeButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: "rgba(0, 0, 0, 0.5)",
    justifyContent: "center",
    alignItems: "center",
    alignSelf: "flex-start",
  },
  closeButtonText: {
    fontSize: 24,
    color: "#FFF",
    fontWeight: "bold",
  },
  viewfinderArea: {
    alignItems: "center",
    justifyContent: "center",
    flex: 1,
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
  statusText: {
    fontSize: 14,
    fontWeight: "500",
    textAlign: "center",
  },
  captureButtonContainer: {
    alignItems: "center",
    paddingBottom: 20,
  },
  captureButton: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: "rgba(255, 255, 255, 0.3)",
    borderWidth: 4,
    borderColor: "#FFF",
    justifyContent: "center",
    alignItems: "center",
  },
  captureButtonInner: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: "#FFF",
  },
});
