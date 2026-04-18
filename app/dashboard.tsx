import { useEffect, useState } from "react";
import { View, Text, ScrollView, ActivityIndicator } from "react-native";
import { ScreenContainer } from "@/components/screen-container";
import { trpc } from "@/lib/trpc";

export default function DashboardScreen() {
  const [deviceId, setDeviceId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const storedId = localStorage.getItem("trashmon_device_id");
    console.log("Dashboard: Found deviceId in localStorage:", storedId);
    if (storedId) {
      setDeviceId(storedId);
    } else {
      setError("Ingen enhed-ID fundet. Spil først spillet for at oprette en enhed.");
    }
  }, []);

  const { data: stats, isLoading: loading, error: queryError } = trpc.stats.getDeviceStats.useQuery(
    { deviceId: deviceId || "" },
    { enabled: !!deviceId }
  );

  console.log("Dashboard: Query state - loading:", loading, "stats:", stats, "error:", queryError);

  if (error) {
    return (
      <ScreenContainer className="items-center justify-center p-6">
        <Text className="text-lg text-error text-center">{error}</Text>
      </ScreenContainer>
    );
  }

  if (loading) {
    return (
      <ScreenContainer className="items-center justify-center">
        <ActivityIndicator size="large" color="#9333ea" />
        <Text className="mt-4 text-muted">Indlæser statistik...</Text>
      </ScreenContainer>
    );
  }

  if (queryError || !stats) {
    return (
      <ScreenContainer className="items-center justify-center p-6">
        <Text className="text-lg text-error text-center">
          Fejl ved indlæsning af statistik: {queryError?.message || "Ukendt fejl"}
        </Text>
        <Text className="text-sm text-muted mt-4">Device ID: {deviceId}</Text>
      </ScreenContainer>
    );
  }

  const formatDate = (date: any) => {
    if (!date) return "Aldrig";
    const d = new Date(date);
    return d.toLocaleDateString("da-DK", {
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  const calculateLevel = (xp: number) => {
    return Math.floor(xp / 500) + 1;
  };

  return (
    <ScreenContainer className="p-6">
      <ScrollView contentContainerStyle={{ flexGrow: 1 }}>
        <View className="gap-6">
          {/* Header */}
          <View className="items-center gap-2">
            <Text className="text-4xl font-bold text-foreground">
              📊 Spillerstatistik
            </Text>
            <Text className="text-sm text-muted">
              Device: {deviceId?.slice(0, 20)}...
            </Text>
          </View>

          {/* XP & Level */}
          <View className="rounded-2xl bg-surface p-6 gap-4">
            <Text className="text-xl font-bold text-foreground">⭐ Niveau & XP</Text>
            <View className="gap-2">
              <View className="flex-row items-center justify-between">
                <Text className="text-lg text-foreground font-semibold">
                  Niveau: {calculateLevel(stats.sessions?.totalXp || 0)}
                </Text>
                <Text className="text-2xl font-bold text-primary">
                  {stats.sessions?.totalXp || 0} XP
                </Text>
              </View>
              <View className="h-2 bg-border rounded-full overflow-hidden">
                <View
                  className="h-full bg-primary"
                  style={{
                    width: `${Math.min(
                      ((stats.sessions?.totalXp || 0) % 500) / 5,
                      100
                    )}%`,
                  }}
                />
              </View>
            </View>
          </View>

          {/* Sessions */}
          <View className="rounded-2xl bg-surface p-6 gap-4">
            <Text className="text-xl font-bold text-foreground">🎮 Spilletid</Text>
            <View className="gap-3">
              <View className="flex-row justify-between">
                <Text className="text-foreground">Samlede sessioner:</Text>
                <Text className="font-bold text-primary">
                  {stats.sessions?.totalSessions || 0}
                </Text>
              </View>
              <View className="flex-row justify-between">
                <Text className="text-foreground">Første gang spillet:</Text>
                <Text className="text-sm text-muted">
                  {formatDate(stats.sessions?.firstSession)}
                </Text>
              </View>
              <View className="flex-row justify-between">
                <Text className="text-foreground">Sidst spillet:</Text>
                <Text className="text-sm text-muted font-semibold">
                  {formatDate(stats.sessions?.lastSession)}
                </Text>
              </View>
            </View>
          </View>

          {/* Daily Challenges */}
          <View className="rounded-2xl bg-surface p-6 gap-4">
            <Text className="text-xl font-bold text-foreground">🎯 Daglige Udfordringer</Text>
            <View className="gap-3">
              <View className="flex-row justify-between">
                <Text className="text-foreground">Samlede udfordringer:</Text>
                <Text className="font-bold text-primary">
                  {stats.challenges?.totalChallenges || 0}
                </Text>
              </View>
              <View className="flex-row justify-between">
                <Text className="text-foreground">Gennemførte:</Text>
                <Text className="font-bold text-success">
                  {stats.challenges?.completed || 0}
                </Text>
              </View>
              <View className="flex-row justify-between">
                <Text className="text-foreground">Bonus XP tjent:</Text>
                <Text className="font-bold text-warning">
                  +{stats.challenges?.bonusXp || 0}
                </Text>
              </View>
              {stats.challenges?.totalChallenges > 0 && (
                <View className="mt-2 pt-2 border-t border-border">
                  <Text className="text-sm text-muted">
                    Gennemførelsesprocent:{" "}
                    {(
                      ((stats.challenges?.completed || 0) /
                        (stats.challenges?.totalChallenges || 1)) *
                      100
                    ).toFixed(0)}
                    %
                  </Text>
                </View>
              )}
            </View>
          </View>

          {/* Footer */}
          <View className="items-center pt-4">
            <Text className="text-xs text-muted">
              ✨ Godt arbejde! Fortsæt med at spille! ✨
            </Text>
          </View>
        </View>
      </ScrollView>
    </ScreenContainer>
  );
}
