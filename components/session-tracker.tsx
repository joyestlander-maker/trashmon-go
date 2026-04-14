import { useEffect, useRef } from "react";
import { Platform } from "react-native";
import { trpc } from "@/lib/trpc";
import { getDeviceId, getDeviceColor } from "@/lib/device-id";

/**
 * SessionTracker component - must be rendered inside tRPC provider
 * Automatically tracks play sessions when app is open
 */
export function SessionTracker({ children }: { children: React.ReactNode }) {
  const sessionIdRef = useRef<number | null>(null);
  const startTimeRef = useRef<number>(Date.now());
  const startSessionMutation = trpc.sessions.startSession.useMutation();
  const endSessionMutation = trpc.sessions.endSession.useMutation();

  // Start session when component mounts
  useEffect(() => {
    // Only track web sessions
    if (Platform.OS !== "web") {
      return;
    }

    let mounted = true;

    const startSession = async () => {
      try {
        const deviceId = getDeviceId();
        const deviceColor = getDeviceColor();

        const result = await startSessionMutation.mutateAsync({
          platform: "web",
          deviceId,
          deviceColor,
        });
        if (mounted && result && result.sessionId) {
          sessionIdRef.current = result.sessionId;
          startTimeRef.current = Date.now();
        }
      } catch (error) {
        console.error("Failed to start session tracking:", error);
      }
    };

    startSession();

    // End session when user leaves or closes the app
    const handleBeforeUnload = async () => {
      if (sessionIdRef.current) {
        const duration = Math.round((Date.now() - startTimeRef.current) / 1000);
        try {
          await endSessionMutation.mutateAsync({
            sessionId: sessionIdRef.current,
            duration,
            deviceId: getDeviceId(),
          });
        } catch (error) {
          console.error("Failed to end session tracking:", error);
        }
      }
    };

    if (typeof window !== "undefined") {
      window.addEventListener("beforeunload", handleBeforeUnload);
    }

    return () => {
      mounted = false;
      if (typeof window !== "undefined") {
        window.removeEventListener("beforeunload", handleBeforeUnload);
      }
      handleBeforeUnload();
    };
  }, []); // Empty dependency array - only run once on mount

  return <>{children}</>;
}
