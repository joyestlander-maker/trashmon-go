import { View, Text, StyleSheet } from "react-native";
import { useState, useEffect, useRef } from "react";
import { useColors } from "@/hooks/use-colors";
import { trpc } from "@/lib/trpc";
import { useGame, loadGameState, saveGameState } from "@/lib/game-store";
import { getDeviceId } from "@/lib/device-id";

interface Challenge {
  id: number;
  deviceId: string;
  challengeType: string;
  challengeData: {
    type: string;
    title: string;
    description: string;
    target: number;
    trashType?: string;
  };
  targetValue: number;
  currentValue: number;
  isCompleted: number;
  bonusXp: number;
  dateAssigned: Date;
  dateCompleted?: Date;
}

export function DailyChallengeCard() {
  const colors = useColors();
  const { player } = useGame();
  const [challenge, setChallenge] = useState<Challenge | null>(null);
  const [deviceId, setDeviceId] = useState<string>("");

  // Get device ID on mount
  useEffect(() => {
    const id = getDeviceId();
    console.log("[DailyChallenge] Got device ID:", id);
    setDeviceId(id);
  }, []);

  // Fetch or generate challenge
  const getTodayChallenge = trpc.challenges.getTodayChallenge.useQuery(
    { deviceId },
    { enabled: !!deviceId }
  );

  const generateChallengeMutation = trpc.challenges.generateDailyChallenge.useMutation();
  const completeChallengeMutation = trpc.challenges.completeChallenge.useMutation();

  // When query returns data, set it
  useEffect(() => {
    if (getTodayChallenge.data) {
      console.log("[DailyChallenge] Got challenge from query:", getTodayChallenge.data);
      setChallenge(getTodayChallenge.data as Challenge);
    }
  }, [getTodayChallenge.data]);

  // If no challenge and query is done, generate one
  useEffect(() => {
    if (!deviceId || getTodayChallenge.isLoading) return;

    if (getTodayChallenge.isFetched && !getTodayChallenge.data && !challenge) {
      console.log("[DailyChallenge] No challenge found, generating new one...");
      generateChallengeMutation.mutate(
        { deviceId },
        {
          onSuccess: (data) => {
            console.log("[DailyChallenge] Generated challenge:", data);
            setChallenge(data as Challenge);
          },
          onError: (error) => {
            console.error("[DailyChallenge] Failed to generate challenge:", error);
          },
        }
      );
    }
  }, [deviceId, getTodayChallenge.isFetched, getTodayChallenge.data, challenge]);

  // Update progress as player catches monsters
  useEffect(() => {
    if (!challenge || challenge.isCompleted === 1) return;

    let newProgress = challenge.currentValue;

    if (challenge.challengeType === "catch_count") {
      // Count total catches today
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      const catchesToday = player.collection.filter((m) => {
        const catchDate = new Date(m.caughtAt || 0);
        return catchDate >= today;
      }).length;
      newProgress = catchesToday;
    } else if (challenge.challengeType === "find_trash_type") {
      // Count catches of specific trash type today
      const trashType = (challenge.challengeData as any).trashType;
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      const typeCatches = player.collection.filter((m) => {
        const catchDate = new Date(m.caughtAt || 0);
        return catchDate >= today && m.type === trashType;
      }).length;
      newProgress = typeCatches;
    }

    // If progress changed, update it
    if (newProgress !== challenge.currentValue) {
      console.log(
        `[DailyChallenge] Progress updated: ${newProgress}/${challenge.targetValue}`
      );

      // Check if completed
      if (newProgress >= challenge.targetValue && challenge.isCompleted === 0) {
        console.log("[DailyChallenge] Challenge completed!");
        // Award bonus XP
        const currentPlayer = loadGameState();
        currentPlayer.xp += challenge.bonusXp;
        saveGameState(currentPlayer);

        // Mark as completed in DB
        setChallenge({ ...challenge, isCompleted: 1, currentValue: newProgress });
        
        // Call API to save completion to database
        completeChallengeMutation.mutate(
          { challengeId: challenge.id },
          {
            onSuccess: (data) => {
              console.log("[DailyChallenge] Challenge marked as completed in DB:", data);
            },
            onError: (error) => {
              console.error("[DailyChallenge] Failed to mark challenge as completed:", error);
            },
          }
        );
      } else {
        // Just update progress
        setChallenge({ ...challenge, currentValue: newProgress });
      }
    }
  }, [player.collection, challenge]);

  if (!challenge) {
    return (
      <View
        style={[
          styles.container,
          {
            backgroundColor: colors.surface,
            borderColor: colors.border,
          },
        ]}
      >
        <Text style={[styles.title, { color: colors.foreground }]}>🎯 Dagens Udfordring</Text>
        <Text style={[styles.description, { color: colors.muted }]}>Indlæser...</Text>
      </View>
    );
  }

  const progress = Math.min(challenge.currentValue / challenge.targetValue, 1);
  const isCompletedChallenge = challenge.isCompleted === 1;

  return (
    <View
      style={[
        styles.container,
        {
          backgroundColor: colors.surface,
          borderColor: colors.border,
        },
      ]}
    >
      <View style={styles.header}>
        <Text style={[styles.title, { color: colors.foreground }]}>
          🎯 Dagens Udfordring
        </Text>
        {isCompletedChallenge && (
          <View style={[styles.completedBadge, { backgroundColor: colors.primary }]}>
            <Text style={styles.completedText}>✓ Færdig</Text>
          </View>
        )}
      </View>

      <Text style={[styles.challengeTitle, { color: colors.foreground }]}>
        {(challenge.challengeData as any).title}
      </Text>

      <Text style={[styles.description, { color: colors.muted }]}>
        {(challenge.challengeData as any).description}
      </Text>

      {/* Progress Bar */}
      <View style={styles.progressContainer}>
        <View
          style={[
            styles.progressBarOuter,
            { backgroundColor: colors.border },
          ]}
        >
          <View
            style={[
              styles.progressBarInner,
              {
                backgroundColor: isCompletedChallenge ? "#4CAF50" : colors.primary,
                width: `${Math.max(progress * 100, 5)}%`,
              },
            ]}
          />
        </View>
        <Text style={[styles.progressText, { color: colors.muted }]}>
          {challenge.currentValue} / {challenge.targetValue}
        </Text>
      </View>

      {/* Reward */}
      <View
        style={[
          styles.rewardBox,
          {
            backgroundColor: colors.background,
            borderColor: colors.primary,
          },
        ]}
      >
        <Text style={[styles.rewardLabel, { color: colors.muted }]}>Belønning:</Text>
        <Text style={[styles.rewardValue, { color: colors.primary }]}>
          +{challenge.bonusXp} XP
        </Text>
      </View>

      {isCompletedChallenge && (
        <Text style={[styles.completedMessage, { color: "#4CAF50" }]}>
          🎉 Tillykke! Du har gennemført dagens udfordring!
        </Text>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    borderRadius: 20,
    padding: 16,
    marginHorizontal: 10,
    marginBottom: 16,
    borderWidth: 1,
    shadowColor: "#9C27B0",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 8,
    elevation: 4,
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 12,
  },
  title: {
    fontSize: 16,
    fontWeight: "700",
  },
  completedBadge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
  },
  completedText: {
    color: "#FFFFFF",
    fontSize: 12,
    fontWeight: "600",
  },
  challengeTitle: {
    fontSize: 18,
    fontWeight: "800",
    marginBottom: 4,
  },
  description: {
    fontSize: 14,
    marginBottom: 12,
    lineHeight: 20,
  },
  progressContainer: {
    marginBottom: 12,
  },
  progressBarOuter: {
    height: 10,
    borderRadius: 6,
    overflow: "hidden",
    marginBottom: 6,
  },
  progressBarInner: {
    height: "100%",
    borderRadius: 6,
  },
  progressText: {
    fontSize: 12,
    textAlign: "center",
  },
  rewardBox: {
    borderRadius: 12,
    padding: 12,
    borderWidth: 2,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 12,
  },
  rewardLabel: {
    fontSize: 12,
    fontWeight: "600",
  },
  rewardValue: {
    fontSize: 16,
    fontWeight: "800",
  },
  completedMessage: {
    fontSize: 13,
    fontWeight: "600",
    textAlign: "center",
    marginTop: 8,
  },
});
