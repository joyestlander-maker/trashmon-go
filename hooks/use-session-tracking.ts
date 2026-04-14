import { useEffect, useRef } from "react";
import { Platform } from "react-native";
import { trpc } from "@/lib/trpc";

export function useSessionTracking() {
  const sessionIdRef = useRef<number | null>(null);
  const startTimeRef = useRef<number>(Date.now());
  const startSessionMutation = trpc.sessions.startSession.useMutation();
  const endSessionMutation = trpc.sessions.endSession.useMutation();

  // Start session when app loads
  useEffect(() => {
    // Only track web sessions
    if (Platform.OS !== "web") return;

    const startSession = async () => {
      try {
        const result = await startSessionMutation.mutateAsync({
          platform: "web",
        });
        if (result && result.sessionId) {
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
          });
        } catch (error) {
          console.error("Failed to end session tracking:", error);
        }
      }
    };

    window.addEventListener("beforeunload", handleBeforeUnload);

    return () => {
      window.removeEventListener("beforeunload", handleBeforeUnload);
      handleBeforeUnload();
    };
  }, [startSessionMutation, endSessionMutation]);
}
