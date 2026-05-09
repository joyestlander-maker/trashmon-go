import { View, Text, Pressable, StyleSheet, Animated, ActivityIndicator, Platform } from "react-native";
import { useRouter } from "expo-router";
import { useState, useRef, useEffect } from "react";
import { Image } from "expo-image";
import * as ImagePicker from "expo-image-picker";
import { ScreenContainer } from "@/components/screen-container";
import { useGame } from "@/lib/game-store";
import { useColors } from "@/hooks/use-colors";
import { type TrashType } from "@/lib/game-store";
import { trpc } from "@/lib/trpc";

type ScanState = "idle" | "analyzing" | "detected" | "catching";

interface DetectionResult {
  trashType: TrashType;
  confidence: number;
}

export default function ScanScreen() {
  const router = useRouter();
  const { catchMonster } = useGame();
  const colors = useColors();
  const [scanState, setScanState] = useState<ScanState>("idle");
  const [imageUri, setImageUri] = useState<string | null>(null);
  const [detection, setDetection] = useState<DetectionResult | null>(null);
  const scanLineAnim = useRef(new Animated.Value(0)).current;
  const audioRef1 = useRef<HTMLAudioElement | null>(null);
  const audioRef2 = useRef<HTMLAudioElement | null>(null);
  const soundIndexRef = useRef(0);

  const detectTrashMutation = trpc.trash.detectType.useMutation();

  // Initialize audio on mount (web only)
  useEffect(() => {
    if (Platform.OS === "web") {
      audioRef1.current = new Audio(require("@/assets/sounds/Stemme260422_182838.m4a"));
      audioRef2.current = new Audio(require("@/assets/sounds/Stemme260422_182856.m4a"));
      audioRef1.current.preload = "auto";
      audioRef2.current.preload = "auto";
    }
  }, []);

  // Play random scan sound
  const playScanSound = async () => {
    try {
      if (Platform.OS === "web") {
        const audios = [audioRef1.current, audioRef2.current];
        const currentIndex = soundIndexRef.current;
        const audio = audios[currentIndex];
        soundIndexRef.current = (currentIndex + 1) % audios.length;

        if (audio) {
          audio.currentTime = 0;
          audio.play().catch((error) => {
            console.warn("Failed to play audio:", error);
          });
        }
      }
    } catch (error) {
      console.warn("Failed to play scan sound:", error);
    }
  };

  // Scanner animation during analysis
  useEffect(() => {
    if (scanState === "analyzing") {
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

  const scanLineTranslate = scanLineAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [0, 240],
  });

  const pickImage = async () => {
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ["images"],
      quality: 0.5,
      base64: true,
    });

    if (!result.canceled && result.assets[0]) {
      const asset = result.assets[0];
      setImageUri(asset.uri);
      setScanState("analyzing");
      setDetection(null);

      try {
        const imageData = asset.base64
          ? `data:image/jpeg;base64,${asset.base64}`
          : asset.uri;

        const detectResult = await detectTrashMutation.mutateAsync({
          imageBase64: imageData,
        });

        if (detectResult.confidence && detectResult.confidence > 0.5) {
          let cleanType = (detectResult.trashType || "paper").trim().toLowerCase();
          // Normalize AI responses to valid trash types
          const typeMapping: Record<string, TrashType> = {
            "organic": "organic",
            "medical": "medical",
            "metal": "metal",
            "sharp": "sharp",
            "toy": "toy",
            "food": "food",
            "paper": "paper",
            "plastic": "plastic",
            "electronic": "electronic",
            "textile": "textile",
            "rubber": "rubber",
            "glass": "glass",
            "residual": "residual",
          };
          const normalizedType = typeMapping[cleanType] || "paper";
          cleanType = normalizedType as TrashType;
          setDetection({
            trashType: cleanType,
            confidence: detectResult.confidence,
          });
          setScanState("detected");
          // Play scan sound
          playScanSound();
        } else {
          setDetection(null);
          setScanState("idle");
        }
      } catch (error) {
        console.error("Detection error:", error);
        setScanState("idle");
      }
    }
  };

  const handleCatch = async () => {
    if (!detection) return;

    setScanState("catching");

    try {
      const monster = await catchMonster(detection.trashType);

      router.push({
        pathname: "/monster-reveal",
        params: { monsterId: monster.id },
      } as any);

      setTimeout(() => {
        setScanState("idle");
        setDetection(null);
        setImageUri(null);
      }, 500);
    } catch (error) {
      console.error("Failed to catch:", error);
      setScanState("idle");
      setDetection(null);
      setImageUri(null);
    }
  };

  const handleRescan = () => {
    setDetection(null);
    setImageUri(null);
    setScanState("idle");
  };

  // Idle state - show upload button
  if (scanState === "idle" && !imageUri) {
    return (
      <ScreenContainer>
        <View style={styles.container}>
          <Text style={[styles.emoji]}>📸</Text>
          <Text style={[styles.title, { color: colors.foreground }]}>Scan skrald</Text>
          <Text style={[styles.subtitle, { color: colors.muted }]}>
            Tag et billede af skraldet, så identificerer vi materialet
          </Text>

          <Pressable
            onPress={pickImage}
            style={({ pressed }) => [
              styles.uploadButton,
              {
                backgroundColor: colors.primary,
                opacity: pressed ? 0.8 : 1,
                transform: [{ scale: pressed ? 0.97 : 1 }],
              },
            ]}
          >
            <Text style={styles.uploadButtonText}>Vælg billede</Text>
          </Pressable>
        </View>
      </ScreenContainer>
    );
  }

  // Analyzing / Detected / Catching states
  return (
    <ScreenContainer>
      <View style={styles.container}>
        {/* Image preview with scanner overlay */}
        <View style={styles.imageContainer}>
          {imageUri && (
            <Image
              source={{ uri: imageUri }}
              style={styles.previewImage}
              contentFit="cover"
            />
          )}

          {/* Scanner overlay */}
          <View style={[styles.viewfinder, { borderColor: colors.primary }]}>
            <View style={[styles.corner, styles.topLeft, { borderColor: colors.primary }]} />
            <View style={[styles.corner, styles.topRight, { borderColor: colors.primary }]} />
            <View style={[styles.corner, styles.bottomLeft, { borderColor: colors.primary }]} />
            <View style={[styles.corner, styles.bottomRight, { borderColor: colors.primary }]} />

            {scanState === "analyzing" && (
              <Animated.View
                style={[
                  styles.scanLine,
                  {
                    backgroundColor: colors.primary,
                    transform: [{ translateY: scanLineTranslate }],
                  },
                ]}
              />
            )}
          </View>
        </View>

        {/* Status */}
        <View style={styles.statusContainer}>
          {scanState === "analyzing" && (
            <>
              <ActivityIndicator size="small" color={colors.primary} />
              <Text style={[styles.statusText, { color: colors.foreground }]}>
                Analyserer billede...
              </Text>
            </>
          )}

          {scanState === "detected" && detection && (
            <>
              <View style={[styles.detectionBadge, { backgroundColor: colors.primary }]}>
                <Text style={styles.detectionBadgeLabel}>FUNDET</Text>
              </View>
              <Text style={[styles.detectionName, { color: colors.foreground }]}>
                {detection.trashType}
              </Text>
              <Text style={[styles.confidenceText, { color: colors.muted }]}>
                {Math.round(detection.confidence * 100)}% sikkerhed
              </Text>
            </>
          )}

          {scanState === "catching" && (
            <>
              <ActivityIndicator size="small" color={colors.primary} />
              <Text style={[styles.statusText, { color: colors.foreground }]}>
                Fanger TrashMon...
              </Text>
            </>
          )}
        </View>

        {/* Action buttons */}
        {scanState === "detected" && detection && (
          <View style={styles.actionButtons}>
            <Pressable
              onPress={handleCatch}
              style={({ pressed }) => [
                styles.catchButton,
                {
                  backgroundColor: colors.primary,
                  opacity: pressed ? 0.8 : 1,
                  transform: [{ scale: pressed ? 0.97 : 1 }],
                },
              ]}
            >
              <Text style={styles.catchButtonText}>Fang!</Text>
            </Pressable>

            <Pressable
              onPress={handleRescan}
              style={({ pressed }) => [
                styles.rescanButton,
                {
                  borderColor: colors.border,
                  opacity: pressed ? 0.7 : 1,
                },
              ]}
            >
              <Text style={[styles.rescanButtonText, { color: colors.muted }]}>Genscan</Text>
            </Pressable>
          </View>
        )}
      </View>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingHorizontal: 20,
    paddingVertical: 20,
    justifyContent: "center",
    alignItems: "center",
    gap: 24,
  },
  emoji: {
    fontSize: 64,
  },
  title: {
    fontSize: 28,
    fontWeight: "bold",
    textAlign: "center",
  },
  subtitle: {
    fontSize: 14,
    textAlign: "center",
    lineHeight: 20,
  },
  uploadButton: {
    paddingHorizontal: 40,
    paddingVertical: 18,
    borderRadius: 32,
    marginTop: 8,
    shadowColor: "#9C27B0",
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.35,
    shadowRadius: 12,
    elevation: 8,
  },
  uploadButtonText: {
    color: "#FFF",
    fontSize: 18,
    fontWeight: "bold",
  },
  imageContainer: {
    width: 280,
    height: 280,
    borderRadius: 24,
    overflow: "hidden",
    position: "relative",
    shadowColor: "#9C27B0",
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.25,
    shadowRadius: 12,
    elevation: 6,
  },
  previewImage: {
    width: "100%",
    height: "100%",
  },
  viewfinder: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    borderWidth: 3,
    borderRadius: 24,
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
  statusContainer: {
    alignItems: "center",
    gap: 8,
    minHeight: 60,
  },
  statusText: {
    fontSize: 16,
    fontWeight: "500",
  },
  detectionBadge: {
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: 12,
  },
  detectionBadgeLabel: {
    color: "#FFF",
    fontSize: 12,
    fontWeight: "bold",
    letterSpacing: 1,
  },
  detectionName: {
    fontSize: 24,
    fontWeight: "bold",
  },
  confidenceText: {
    fontSize: 13,
  },
  actionButtons: {
    alignItems: "center",
    gap: 12,
    width: "100%",
  },
  catchButton: {
    paddingHorizontal: 48,
    paddingVertical: 16,
    borderRadius: 28,
    width: "100%",
    maxWidth: 280,
    alignItems: "center",
  },
  catchButtonText: {
    color: "#FFF",
    fontSize: 20,
    fontWeight: "bold",
  },
  rescanButton: {
    paddingHorizontal: 24,
    paddingVertical: 10,
    borderRadius: 20,
    borderWidth: 1,
  },
  rescanButtonText: {
    fontSize: 14,
    fontWeight: "500",
  },
});
