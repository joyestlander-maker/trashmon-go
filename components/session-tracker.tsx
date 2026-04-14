import { useEffect, useRef } from "react";
import { Platform } from "react-native";
import { trpc } from "@/lib/trpc";
import { getDeviceId, getDeviceColor } from "@/lib/device-id";

// Track if a session has already been started in this browser tab
let sessionStarted = false;

/**
 * SessionTracker component - must be rendered inside tRPC provider
 * Automatically tracks play sessions when app is open
 * Uses periodic heartbeat to update endTime and duration every 10 seconds
 * This ensures sessions are properly recorded even if browser closes unexpectedly
 */
export function SessionTracker({ children }: { children: React.ReactNode }) {
  const sessionIdRef = useRef<number | null>(null);
  const startTimeRef = useRef<number>(Date.now());
  const heartbeatIntervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const startSessionMutation = trpc.sessions.startSession.useMutation();
  const endSessionMutation = trpc.sessions.endSession.useMutation();

  // Start session when component mounts (only once per page load)
  useEffect(() => {
    // Only track web sessions
    if (Platform.OS !== "web") {
      return;
    }

    // Skip if session already started in this tab
    if (sessionStarted) {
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
          sessionStarted = true;

          // Start periodic heartbeat to update session
          startHeartbeat();
        }
      } catch (error) {
        console.error("Failed to start session tracking:", error);
      }
    };

    const startHeartbeat = () => {
      // Update session every 10 seconds
      heartbeatIntervalRef.current = setInterval(() => {
        if (sessionIdRef.current && mounted) {
          const duration = Math.round((Date.now() - startTimeRef.current) / 1000);
          endSessionMutation.mutate(
            {
              sessionId: sessionIdRef.current,
              duration,
              deviceId: getDeviceId(),
            },
            {
              onError: (error) => {
                console.error("Failed to update session heartbeat:", error);
              },
            }
          );
        }
      }, 10000); // Update every 10 seconds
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
      if (heartbeatIntervalRef.current) {
        clearInterval(heartbeatIntervalRef.current);
      }
      if (typeof window !== "undefined") {
        window.removeEventListener("beforeunload", handleBeforeUnload);
      }
      handleBeforeUnload();
    };
  }, []); // Empty dependency array - only run once on mount

  return <>{children}</>;
}
