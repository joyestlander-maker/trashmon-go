import { View, Text, Pressable, StyleSheet, Animated, Platform, ActivityIndicator, Image } from "react-native";
import { useRouter } from "expo-router";
import { useState, useRef, useEffect } from "react";
import { CameraView, useCameraPermissions } from "expo-camera";
import { ScreenContainer } from "@/components/screen-container";
import { useGame } from "@/lib/game-store";
import { useColors } from "@/hooks/use-colors";
import { type TrashType } from "@/lib/game-store";
import { trpc } from "@/lib/trpc";
import * as Haptics from "expo-haptics";

type ScanState = "idle" | "camera" | "detecting" | "catching" | "upload";

export default function ScanScreen() {
  const router = useRouter();
  const { catchMonster } = useGame();
  const colors = useColors();
  const [scanState, setScanState] = useState<ScanState>("idle");
  const [permission, requestPermission] = useCameraPermissions();
  const [permissionError, setPermissionError] = useState<string | null>(null);
  const [detectedType, setDetectedType] = useState<TrashType | null>(null);
  const [uploadedImage, setUploadedImage] = useState<string | null>(null);
  const cameraRef = useRef<CameraView>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const scanLineAnim = useRef(new Animated.Value(0)).current;
  
  // Trash detection mutation
  const detectTrashMutation = trpc.trash.detectType.useMutation();

  // Initialize camera on mount
  useEffect(() => {
    const initCamera = async () => {
      if (!permission) return;
      
      // On web, skip camera initialization and go to upload mode
      if (Platform.OS === "web") {
        setScanState("upload");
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
    if (!cameraRef.current) return;

    if (Platform.OS !== "web") {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    }

    setScanState("detecting");

    try {
      // Take photo
      const photo = await cameraRef.current.takePictureAsync({
        quality: 0.8,
        base64: false,
        skipProcessing: false,
      });

      await processImage(photo.uri);
    } catch (error) {
      console.error("Failed to capture:", error);
      if (Platform.OS !== "web") {
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
      }
      setScanState("camera");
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
        setScanState(Platform.OS === "web" ? "upload" : "camera");
        setDetectedType(null);
        setUploadedImage(null);
      }, 500);
    } catch (error) {
      console.error("Failed to detect or catch:", error);
      if (Platform.OS !== "web") {
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
      }
      setScanState(Platform.OS === "web" ? "upload" : "camera");
    }
  };

  const handleFileUpload = async (event: any) => {
    const file = event.target.files?.[0];
    if (!file) return;

    if (Platform.OS !== "web") {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    }

    // Create a data URL from the file
    const reader = new FileReader();
    reader.onload = async (e) => {
      const dataUrl = e.target?.result as string;
      setUploadedImage(dataUrl);
      setScanState("detecting");
      await processImage(dataUrl);
    };
    reader.readAsDataURL(file);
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

  // Permission error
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

  // Web upload mode
  if (scanState === "upload" || (Platform.OS === "web" && (scanState as any) !== "detecting" && (scanState as any) !== "catching")) {
    return (
      <ScreenContainer edges={["top", "bottom", "left", "right"]}>
        <View style={styles.uploadContainer}>
          <View style={styles.uploadContent}>
            <Text style={[styles.uploadTitle, { color: colors.foreground }]}>📸 Upload skrald billede</Text>
            <Text style={[styles.uploadSubtitle, { color: colors.muted }]}>
              Tag et billede af skraldet eller upload fra galleriet
            </Text>

            {uploadedImage && (
              <View style={styles.previewContainer}>
                <Image
                  source={{ uri: uploadedImage }}
                  style={styles.previewImage}
                />
              </View>
            )}

            <Pressable
              onPress={() => fileInputRef.current?.click()}
              disabled={scanState === "detecting" || scanState === "catching"}
              style={({ pressed }) => [
                styles.uploadButton,
                {
                  backgroundColor: colors.primary,
                  opacity: scanState === "detecting" || scanState === "catching" ? 0.5 : pressed ? 0.8 : 1,
                },
              ]}
            >
              <Text style={styles.uploadButtonText}>
                {scanState === "detecting" ? "Analyserer..." : scanState === "catching" ? "Fanger..." : "Vælg billede"}
              </Text>
            </Pressable>

            {scanState === "detecting" && (
              <>
                <ActivityIndicator size="large" color={colors.primary} style={{ marginTop: 16 }} />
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
                <ActivityIndicator size="large" color={colors.primary} style={{ marginTop: 16 }} />
                <Text style={[styles.statusText, { color: colors.foreground }]}>
                  Fanger TrashMon...
                </Text>
              </>
            )}
          </View>

          {/* Hidden file input */}
          {Platform.OS === "web" && (
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              onChange={handleFileUpload}
              style={{ display: "none" }}
            />
          )}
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
  uploadContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: 16,
  },
  uploadContent: {
    width: "100%",
    maxWidth: 400,
    alignItems: "center",
    gap: 20,
  },
  uploadTitle: {
    fontSize: 24,
    fontWeight: "bold",
    textAlign: "center",
  },
  uploadSubtitle: {
    fontSize: 14,
    textAlign: "center",
  },
  previewContainer: {
    width: "100%",
    height: 300,
    borderRadius: 12,
    overflow: "hidden",
    backgroundColor: "#f0f0f0",
  },
  previewImage: {
    width: "100%",
    height: "100%",
    resizeMode: "cover",
  },
  uploadButton: {
    width: "100%",
    paddingVertical: 14,
    borderRadius: 24,
    alignItems: "center",
    marginTop: 8,
  },
  uploadButtonText: {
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
