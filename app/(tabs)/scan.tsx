import { View, Text, Pressable, StyleSheet, Animated, Platform, ActivityIndicator } from "react-native";
import { useRouter } from "expo-router";
import { useState, useRef, useEffect, useCallback } from "react";
import { CameraView, useCameraPermissions } from "expo-camera";
import { ScreenContainer } from "@/components/screen-container";
import { useGame } from "@/lib/game-store";
import { useColors } from "@/hooks/use-colors";
import { type TrashType } from "@/lib/game-store";
import { trpc } from "@/lib/trpc";
import * as Haptics from "expo-haptics";

type ScanState = "idle" | "scanning" | "detected" | "catching";

interface DetectionResult {
  trashType: TrashType;
  confidence: number;
}

export default function ScanScreen() {
  const router = useRouter();
  const { catchMonster } = useGame();
  const colors = useColors();
  const [scanState, setScanState] = useState<ScanState>("idle");
  const [permission, requestPermission] = useCameraPermissions();
  const [permissionError, setPermissionError] = useState<string | null>(null);
  const [detection, setDetection] = useState<DetectionResult | null>(null);
  const cameraRef = useRef<CameraView>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const scanLineAnim = useRef(new Animated.Value(0)).current;
  const detectionIntervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const lastDetectionTimeRef = useRef<number>(0);
  
  // Trash detection mutation
  const detectTrashMutation = trpc.trash.detectType.useMutation();

  // Initialize camera on mount
  useEffect(() => {
    const initCamera = async () => {
      if (!permission) return;
      
      // On web, initialize webcam
      if (Platform.OS === "web") {
        try {
          const stream = await navigator.mediaDevices.getUserMedia({
            video: { facingMode: "environment" },
          });
          if (videoRef.current) {
            videoRef.current.srcObject = stream;
            setScanState("scanning");
          }
        } catch (error) {
          console.error("Webcam error:", error);
          setPermissionError("Webcam-tilladelse påkrævet");
        }
        return;
      }

      // On native, request permission
      if (!permission.granted) {
        const result = await requestPermission();
        if (result.granted) {
          setScanState("scanning");
        } else {
          setPermissionError("Kamera-tilladelse påkrævet");
        }
      } else {
        setScanState("scanning");
      }
    };

    initCamera();

    return () => {
      // Cleanup webcam stream on unmount
      if (videoRef.current && videoRef.current.srcObject) {
        const stream = videoRef.current.srcObject as MediaStream;
        stream.getTracks().forEach(track => track.stop());
      }
    };
  }, [permission, requestPermission]);

  // Scanning animation
  useEffect(() => {
    if (scanState === "scanning" || scanState === "detected") {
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

  // Real-time frame analysis
  useEffect(() => {
    if (scanState !== "scanning") return;

    const analyzeFrame = async () => {
      try {
        // Only analyze every 2 seconds to avoid overloading
        const now = Date.now();
        if (now - lastDetectionTimeRef.current < 2000) return;
        lastDetectionTimeRef.current = now;

        let imageUri: string | null = null;

        if (Platform.OS === "web") {
          // On web, capture from video element
          if (!videoRef.current || !canvasRef.current) return;
          
          const ctx = canvasRef.current.getContext("2d");
          if (!ctx) return;

          canvasRef.current.width = videoRef.current.videoWidth;
          canvasRef.current.height = videoRef.current.videoHeight;
          ctx.drawImage(videoRef.current, 0, 0);
          imageUri = canvasRef.current.toDataURL("image/jpeg", 0.5);
        } else {
          // On native, capture from camera
          if (!cameraRef.current) return;
          const photo = await cameraRef.current.takePictureAsync({
            quality: 0.5,
            base64: false,
            skipProcessing: true,
          });
          imageUri = photo.uri;
        }

        if (!imageUri) return;

        // Analyze frame
        const result = await detectTrashMutation.mutateAsync({
          imageUrl: imageUri,
        });

        // If detection is confident (>70%), show result
        if (result.confidence && result.confidence > 0.7) {
          setDetection({
            trashType: result.trashType as TrashType,
            confidence: result.confidence,
          });
          setScanState("detected");
          
          if (Platform.OS !== "web") {
            Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
          }
        }
      } catch (error) {
        // Silently ignore analysis errors and continue scanning
        console.error("Frame analysis error:", error);
      }
    };

    // Set up interval for continuous frame analysis
    detectionIntervalRef.current = setInterval(analyzeFrame, 2500);

    return () => {
      if (detectionIntervalRef.current) {
        clearInterval(detectionIntervalRef.current);
      }
    };
  }, [scanState, detectTrashMutation]);

  const handleCatch = async () => {
    if (!detection) return;

    if (Platform.OS !== "web") {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    }

    setScanState("catching");

    try {
      // Catch monster
      const monster = await catchMonster(detection.trashType);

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
        setScanState("scanning");
        setDetection(null);
      }, 500);
    } catch (error) {
      console.error("Failed to catch:", error);
      if (Platform.OS !== "web") {
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
      }
      setScanState("scanning");
      setDetection(null);
    }
  };

  const handleRescan = () => {
    setDetection(null);
    setScanState("scanning");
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
          <Text style={[styles.title, { color: colors.foreground }]}>Indlæser kamera...</Text>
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
              if (Platform.OS === "web") {
                try {
                  const stream = await navigator.mediaDevices.getUserMedia({
                    video: { facingMode: "environment" },
                  });
                  if (videoRef.current) {
                    videoRef.current.srcObject = stream;
                    setPermissionError(null);
                    setScanState("scanning");
                  }
                } catch (error) {
                  console.error("Webcam error:", error);
                }
              } else {
                const result = await requestPermission();
                if (result.granted) {
                  setPermissionError(null);
                  setScanState("scanning");
                }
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

  // Web mode - show webcam feed
  if (Platform.OS === "web") {
    return (
      <ScreenContainer edges={["top", "bottom", "left", "right"]}>
        <View style={styles.webCameraContainer}>
          <video
            ref={videoRef}
            autoPlay
            playsInline
            style={styles.webVideo}
          />
          <canvas ref={canvasRef} style={{ display: "none" }} />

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

            {/* Status and detection display */}
            <View style={styles.statusContainer}>
              {scanState === "scanning" && !detection && (
                <Text style={[styles.statusText, { color: colors.foreground }]}>
                  Rettud på skraldet...
                </Text>
              )}

              {detection && (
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
                  <ActivityIndicator size="large" color={colors.primary} />
                  <Text style={[styles.statusText, { color: colors.foreground }]}>
                    Fanger TrashMon...
                  </Text>
                </>
              )}
            </View>

            {/* Catch button (only show when detected) */}
            {detection && scanState !== "catching" && (
              <View style={styles.captureButtonContainer}>
                <Pressable
                  onPress={handleCatch}
                  style={({ pressed }) => [
                    styles.captureButton,
                    { opacity: pressed ? 0.8 : 1 },
                  ]}
                >
                  <View style={styles.captureButtonInner} />
                </Pressable>
              </View>
            )}

            {/* Rescan button */}
            {detection && scanState !== "catching" && (
              <Pressable
                onPress={handleRescan}
                style={({ pressed }) => [
                  styles.rescanLink,
                  { opacity: pressed ? 0.6 : 1 },
                ]}
              >
                <Text style={styles.rescanLinkText}>Genscan</Text>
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

          {/* Status and detection display */}
          <View style={styles.statusContainer}>
            {scanState === "scanning" && !detection && (
              <Text style={[styles.statusText, { color: colors.foreground }]}>
                Rettud på skraldet...
              </Text>
            )}

            {detection && (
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
                <ActivityIndicator size="large" color={colors.primary} />
                <Text style={[styles.statusText, { color: colors.foreground }]}>
                  Fanger TrashMon...
                </Text>
              </>
            )}
          </View>

          {/* Catch button (only show when detected) */}
          {detection && scanState !== "catching" && (
            <View style={styles.captureButtonContainer}>
              <Pressable
                onPress={handleCatch}
                style={({ pressed }) => [
                  styles.captureButton,
                  { opacity: pressed ? 0.8 : 1 },
                ]}
              >
                <View style={styles.captureButtonInner} />
              </Pressable>
            </View>
          )}

          {/* Rescan button */}
          {detection && scanState !== "catching" && (
            <Pressable
              onPress={handleRescan}
              style={({ pressed }) => [
                styles.rescanLink,
                { opacity: pressed ? 0.6 : 1 },
              ]}
            >
              <Text style={styles.rescanLinkText}>Genscan</Text>
            </Pressable>
          )}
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
  webCameraContainer: {
    flex: 1,
    position: "relative",
    backgroundColor: "#000",
  },
  webVideo: {
    width: "100%",
    height: "100%",
    objectFit: "cover",
  } as any,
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
  statusText: {
    fontSize: 14,
    fontWeight: "500",
    textAlign: "center",
  },
  detectionBadge: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 12,
    marginBottom: 8,
  },
  detectionBadgeLabel: {
    color: "#FFF",
    fontSize: 12,
    fontWeight: "bold",
  },
  detectionName: {
    fontSize: 20,
    fontWeight: "bold",
  },
  confidenceText: {
    fontSize: 12,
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
  rescanLink: {
    paddingVertical: 8,
    paddingHorizontal: 16,
  },
  rescanLinkText: {
    color: "#FFF",
    fontSize: 14,
    fontWeight: "500",
    textDecorationLine: "underline",
  },
});
