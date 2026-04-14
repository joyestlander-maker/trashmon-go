import { ScrollView, Text, View } from "react-native";
import { ScreenContainer } from "@/components/screen-container";
import { useColors } from "@/hooks/use-colors";
import { trpc } from "@/lib/trpc";
import { format, formatDistanceToNow } from "date-fns";
import { da } from "date-fns/locale";

export default function AnalyticsScreen() {
  const colors = useColors();
  const { data: sessions = [], isLoading } = trpc.sessions.getSessions.useQuery();

  const formatDuration = (seconds: number | null | undefined): string => {
    if (!seconds) return "I gang";
    const minutes = Math.floor(seconds / 60);
    const secs = seconds % 60;
    if (minutes === 0) return `${secs}s`;
    return `${minutes}m ${secs}s`;
  };

  const formatDate = (date: Date | string) => {
    const d = typeof date === "string" ? new Date(date) : date;
    return format(d, "d. MMM HH:mm", { locale: da });
  };

  const formatRelativeTime = (date: Date | string) => {
    const d = typeof date === "string" ? new Date(date) : date;
    return formatDistanceToNow(d, { addSuffix: true, locale: da });
  };

  const totalPlayTime = sessions.reduce((sum: number, s: any) => sum + (s.duration || 0), 0);
  const completedSessions = sessions.filter((s) => s.endTime).length;
  const averageDuration =
    completedSessions > 0 ? Math.round(totalPlayTime / completedSessions) : 0;

  return (
    <ScreenContainer className="p-4">
      <ScrollView contentContainerStyle={{ flexGrow: 1 }}>
        <View className="gap-6">
          {/* Header */}
          <View className="gap-2">
            <Text className="text-3xl font-bold text-foreground">Aktivitet</Text>
            <Text className="text-sm text-muted">Se hvor ofte spillet bliver brugt</Text>
          </View>

          {/* Stats Cards */}
          <View className="gap-3">
            {/* Total Sessions */}
            <View
              className="p-4 rounded-2xl gap-2"
              style={{ backgroundColor: colors.surface }}
            >
              <Text className="text-sm text-muted">Samlede sessioner</Text>
              <Text className="text-3xl font-bold text-foreground">{sessions.length}</Text>
            </View>

            {/* Total Play Time */}
            <View
              className="p-4 rounded-2xl gap-2"
              style={{ backgroundColor: colors.surface }}
            >
              <Text className="text-sm text-muted">Samlet spilletid</Text>
              <Text className="text-3xl font-bold text-foreground">
                {Math.floor(totalPlayTime / 60)}m
              </Text>
            </View>

            {/* Average Duration */}
            <View
              className="p-4 rounded-2xl gap-2"
              style={{ backgroundColor: colors.surface }}
            >
              <Text className="text-sm text-muted">Gennemsnitlig spilletid</Text>
              <Text className="text-3xl font-bold text-foreground">
                {formatDuration(averageDuration)}
              </Text>
            </View>
          </View>

          {/* Sessions List */}
          <View className="gap-3">
            <Text className="text-lg font-semibold text-foreground">Seneste sessioner</Text>

            {isLoading ? (
              <Text className="text-sm text-muted">Indlæser...</Text>
            ) : sessions.length === 0 ? (
              <Text className="text-sm text-muted">Ingen sessioner endnu</Text>
            ) : (
              sessions.map((session: any) => (
                <View
                  key={session.id}
                  className="p-4 rounded-2xl gap-2 border"
                  style={{
                    backgroundColor: colors.surface,
                    borderColor: colors.border,
                  }}
                >
                  <View className="flex-row justify-between items-start">
                    <View className="flex-1 gap-1">
                      <Text className="text-sm font-semibold text-foreground">
                        {formatDate(session.startTime)}
                      </Text>
                      <Text className="text-xs text-muted">
                        {formatRelativeTime(session.startTime)}
                      </Text>
                    </View>
                    <View className="items-end gap-1">
                      <Text className="text-sm font-semibold text-primary">
                        {formatDuration(session.duration)}
                      </Text>
                      <Text className="text-xs text-muted capitalize">{session.platform}</Text>
                    </View>
                  </View>
                </View>
              ))
            ) as any}
          </View>
        </View>
      </ScrollView>
    </ScreenContainer>
  );
}
