import React, { useEffect, useState } from "react";
import { View, Text, StyleSheet, Pressable } from "react-native";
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
  const [isLoading, setIsLoading] = useState(true);
  const [isCompleted, setIsCompleted] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const getTodayChallenge = trpc.challenges.getTodayChallenge.useQuery(
    { deviceId },
    { enabled: !!deviceId }
  );

  const generateChallengeMutation = trpc.challenges.generateDailyChallenge.useMutation();
  const updateProgressMutation = trpc.challenges.updateProgress.useMutation();
  const completeChallengeMutation = trpc.challenges.completeChallenge.useMutation();

  // Load device ID on mount
  useEffect(() => {
    try {
      const id = getDeviceId();
      setDeviceId(id);
    } catch (err) {
      console.error("Failed to get device ID:", err);
      setError("Kunne ikke indlæse enhed");
    } finally {
      setIsLoading(false);
    }
  }, []);

  // Generate or fetch today's challenge when query returns data
  useEffect(() => {
    if (!deviceId || isLoading) return;

    const initChallenge = async () => {
      try {
        // If query returned data, use it
        if (getTodayChallenge.data) {
          setChallenge(getTodayChallenge.data as Challenge);
          setIsCompleted(getTodayChallenge.data.isCompleted === 1);
          return;
        }

        // If query is done but no data, generate new challenge
        if (getTodayChallenge.isFetched && !getTodayChallenge.data) {
          const generated = await generateChallengeMutation.mutateAsync({ deviceId });
          if (generated) {
            setChallenge(generated as Challenge);
          } else {
            setError("Kunne ikke generere udfordring");
          }
        }
      } catch (error) {
        console.error("Failed to initialize challenge:", error);
        setError("Fejl ved indlæsning af udfordring");
      }
    };

    initChallenge();
  }, [deviceId, isLoading, getTodayChallenge.data, getTodayChallenge.isFetched]);

  // Monitor player progress and update challenge
  useEffect(() => {
    if (!challenge || isCompleted || challenge.isCompleted === 1) return;

    const updateProgress = async () => {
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

      // Update progress if changed
      if (newProgress !== challenge.currentValue) {
        const updated = await updateProgressMutation.mutateAsync({
          challengeId: challenge.id,
          currentValue: newProgress,
        });

        if (updated) {
          setChallenge(updated as Challenge);

          // Check if challenge is completed
          if (newProgress >= challenge.targetValue && challenge.isCompleted === 0) {
            const completed = await completeChallengeMutation.mutateAsync({
              challengeId: challenge.id,
            });

            if (completed) {
              setChallenge(completed as Challenge);
              setIsCompleted(true);
              // Award bonus XP by updating player profile
              const currentPlayer = loadGameState();
              currentPlayer.xp += challenge.bonusXp;
              saveGameState(currentPlayer);
            }
          }
        }
      }
    };

    updateProgress();
  }, [player.collection, challenge, isCompleted]);

  if (isLoading) {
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
        <Text style={[styles.title, { color: colors.foreground }]}>🎯 Indlæser udfordring...</Text>
      </View>
    );
  }

  if (error) {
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
        <Text style={[styles.description, { color: colors.muted }]}>{error}</Text>
      </View>
    );
  }

  if (!challenge) {
    return null;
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
