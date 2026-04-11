import { View, Text, Pressable, StyleSheet, Animated, Platform, ActivityIndicator } from "react-native";
import { useRouter } from "expo-router";
import { useState, useRef, useEffect } from "react";
import { CameraView, useCameraPermissions } from "expo-camera";
import { ScreenContainer } from "@/components/screen-container";
import { useGame } from "@/lib/game-store";
import { useColors } from "@/hooks/use-colors";
import { type TrashType } from "@/lib/game-store";
import { trpc } from "@/lib/trpc";
import * as Haptics from "expo-haptics";
import * as ImagePicker from "expo-image-picker";

type ScanState = "idle" | "camera" | "detecting" | "catching";

export default function ScanScreen() {
  const router = useRouter();
  const { catchMonster } = useGame();
  const colors = useColors();
  const [scanState, setScanState] = useState<ScanState>("idle");
  const [permission, requestPermission] = useCameraPermissions();
  const [permissionError, setPermissionError] = useState<string | null>(null);
  const [detectedType, setDetectedType] = useState<TrashType | null>(null);
  const cameraRef = useRef<CameraView>(null);
  const scanLineAnim = useRef(new Animated.Value(0)).current;
  
  // Trash detection mutation
  const detectTrashMutation = trpc.trash.detectType.useMutation();

  // Initialize camera on mount
  useEffect(() => {
    const initCamera = async () => {
      if (!permission) return;
      
      // On web, skip camera initialization
      if (Platform.OS === "web") {
        setScanState("camera");
        return;
      }

      // On native, request permission
      if (!permission.granted) {
        const result = await requestPermission();
        if (result.granted) {
          setScanState("camera");
        } else {
          setPermissionError("Kamera-tilladelse påkrævet");
        }
      } else {
        setScanState("camera");
      }
    };

    initCamera();
  }, [permission, requestPermission]);

  // Scanning animation
  useEffect(() => {
    if (scanState === "camera" || scanState === "detecting") {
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

  const handleCapture = async () => {
    if (Platform.OS === "web") {
      // On web, use image picker
      await handleWebCapture();
    } else {
      // On native, use camera
      await handleNativeCapture();
    }
  };

  const handleNativeCapture = async () => {
    if (!cameraRef.current) return;

    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    setScanState("detecting");

    try {
      const photo = await cameraRef.current.takePictureAsync({
        quality: 0.8,
        base64: false,
        skipProcessing: false,
      });

      await processImage(photo.uri);
    } catch (error) {
      console.error("Failed to capture:", error);
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
      setScanState("camera");
    }
  };

  const handleWebCapture = async () => {
    try {
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsEditing: false,
        quality: 0.8,
      });

      if (!result.canceled && result.assets[0]) {
        setScanState("detecting");
        await processImage(result.assets[0].uri);
      }
    } catch (error) {
      console.error("Failed to pick image:", error);
    }
  };

  const processImage = async (imageUri: string) => {
    try {
      // Detect trash type using AI
      const detection = await detectTrashMutation.mutateAsync({
        imageUrl: imageUri,
      });

      // Map detected type to game trash type
      const trashType = detection.trashType as TrashType;
      setDetectedType(trashType);

      // Simulate catching delay
      await new Promise(resolve => setTimeout(resolve, 1500));

      setScanState("catching");

      // Catch monster
      const monster = await catchMonster(trashType);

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
        setScanState("camera");
        setDetectedType(null);
      }, 500);
    } catch (error) {
      console.error("Failed to detect or catch:", error);
      if (Platform.OS !== "web") {
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
      }
      setScanState("camera");
    }
  };

  const scanLineTranslate = scanLineAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [0, 240],
  });

  // Loading state
  if (!permission || scanState === "idle") {
    return (
      <ScreenContainer>
        <View style={styles.container}>
          <ActivityIndicator size="large" color={colors.primary} />
          <Text style={[styles.title, { color: colors.foreground }]}>Indlæser...</Text>
        </View>
      </ScreenContainer>
    );
  }

  // Permission error (native only)
  if (permissionError) {
    return (
      <ScreenContainer>
        <View style={styles.container}>
          <Text style={[styles.title, { color: colors.foreground }]}>Kamera-tilladelse påkrævet</Text>
          <Text style={[styles.subtitle, { color: colors.muted }]}>
            {permissionError}
          </Text>
          <Pressable
            onPress={async () => {
              const result = await requestPermission();
              if (result.granted) {
                setPermissionError(null);
                setScanState("camera");
              }
            }}
            style={({ pressed }) => [
              styles.permissionButton,
              {
                backgroundColor: colors.primary,
                opacity: pressed ? 0.8 : 1,
              },
            ]}
          >
            <Text style={styles.permissionButtonText}>Giv tilladelse</Text>
          </Pressable>
        </View>
      </ScreenContainer>
    );
  }

  // Web mode - show upload button
  if (Platform.OS === "web") {
    return (
      <ScreenContainer edges={["top", "bottom", "left", "right"]}>
        <View style={styles.webContainer}>
          <View style={styles.webContent}>
            <Text style={[styles.webTitle, { color: colors.foreground }]}>📸 Vælg skrald billede</Text>
            <Text style={[styles.webSubtitle, { color: colors.muted }]}>
              Upload et billede af skraldet fra din enhed
            </Text>

            {scanState === "detecting" && (
              <>
                <ActivityIndicator size="large" color={colors.primary} style={{ marginTop: 20 }} />
                <Text style={[styles.statusText, { color: colors.foreground }]}>
                  Analyserer skrald...
                </Text>
                {detectedType && (
                  <Text style={[styles.detectionText, { color: colors.muted }]}>
                    Fundet: {detectedType}
                  </Text>
                )}
              </>
            )}

            {scanState === "catching" && (
              <>
                <ActivityIndicator size="large" color={colors.primary} style={{ marginTop: 20 }} />
                <Text style={[styles.statusText, { color: colors.foreground }]}>
                  Fanger TrashMon...
                </Text>
              </>
            )}

            {scanState === "camera" && (
              <Pressable
                onPress={handleCapture}
                disabled={scanState !== "camera"}
                style={({ pressed }) => [
                  styles.webButton,
                  {
                    backgroundColor: colors.primary,
                    opacity: pressed ? 0.8 : 1,
                  },
                ]}
              >
                <Text style={styles.webButtonText}>Vælg billede</Text>
              </Pressable>
            )}
          </View>
        </View>
      </ScreenContainer>
    );
  }

  // Native camera mode
  return (
    <ScreenContainer edges={["top", "bottom", "left", "right"]}>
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
            onPress={() => router.back()}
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
          <View style={styles.statusContainer}>
            {scanState === "detecting" && (
              <>
                <ActivityIndicator size="large" color={colors.primary} />
                <Text style={[styles.statusText, { color: colors.foreground }]}>
                  Analyserer skrald...
                </Text>
                {detectedType && (
                  <Text style={[styles.detectionText, { color: colors.muted }]}>
                    Fundet: {detectedType}
                  </Text>
                )}
              </>
            )}
            {scanState === "catching" && (
              <>
                <ActivityIndicator size="large" color={colors.primary} />
                <Text style={[styles.statusText, { color: colors.foreground }]}>
                  Fanger TrashMon...
                </Text>
              </>
            )}
            {scanState === "camera" && (
              <Text style={[styles.statusText, { color: colors.foreground }]}>
                Rettud på skraldet
              </Text>
            )}
          </View>

          {/* Capture button */}
          <View style={styles.captureButtonContainer}>
            <Pressable
              onPress={handleCapture}
              disabled={scanState !== "camera"}
              style={({ pressed }) => [
                styles.captureButton,
                { opacity: scanState !== "camera" ? 0.5 : pressed ? 0.8 : 1 },
              ]}
            >
              <View style={styles.captureButtonInner} />
            </Pressable>
          </View>
        </View>
      </View>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingHorizontal: 16,
    paddingVertical: 20,
    justifyContent: "center",
    alignItems: "center",
    gap: 16,
  },
  title: {
    fontSize: 28,
    fontWeight: "bold",
    textAlign: "center",
  },
  subtitle: {
    fontSize: 14,
    textAlign: "center",
  },
  permissionButton: {
    paddingHorizontal: 32,
    paddingVertical: 12,
    borderRadius: 24,
    marginTop: 16,
  },
  permissionButtonText: {
    color: "#FFF",
    fontSize: 16,
    fontWeight: "bold",
  },
  webContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: 16,
  },
  webContent: {
    width: "100%",
    maxWidth: 400,
    alignItems: "center",
    gap: 20,
  },
  webTitle: {
    fontSize: 24,
    fontWeight: "bold",
    textAlign: "center",
  },
  webSubtitle: {
    fontSize: 14,
    textAlign: "center",
  },
  webButton: {
    width: "100%",
    paddingVertical: 14,
    borderRadius: 24,
    alignItems: "center",
    marginTop: 8,
  },
  webButtonText: {
    color: "#FFF",
    fontSize: 16,
    fontWeight: "bold",
  },
  statusText: {
    fontSize: 14,
    fontWeight: "500",
    textAlign: "center",
  },
  detectionText: {
    fontSize: 12,
    textAlign: "center",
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
  statusContainer: {
    alignItems: "center",
    gap: 8,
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
