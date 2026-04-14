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

  // Group sessions by device color for summary
  const deviceSummary = sessions.reduce((acc: any, session: any) => {
    if (session.deviceColor) {
      if (!acc[session.deviceColor]) {
        acc[session.deviceColor] = { count: 0, totalTime: 0 };
      }
      acc[session.deviceColor].count += 1;
      acc[session.deviceColor].totalTime += session.duration || 0;
    }
    return acc;
  }, {});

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
              <Text className="text-xs font-semibold text-muted">Samlede sessioner</Text>
              <Text className="text-2xl font-bold text-primary">{sessions.length}</Text>
            </View>

            {/* Total Play Time */}
            <View
              className="p-4 rounded-2xl gap-2"
              style={{ backgroundColor: colors.surface }}
            >
              <Text className="text-xs font-semibold text-muted">Samlet spilletid</Text>
              <Text className="text-2xl font-bold text-primary">{formatDuration(totalPlayTime)}</Text>
            </View>

            {/* Average Duration */}
            <View
              className="p-4 rounded-2xl gap-2"
              style={{ backgroundColor: colors.surface }}
            >
              <Text className="text-xs font-semibold text-muted">Gennemsnitlig session</Text>
              <Text className="text-2xl font-bold text-primary">{formatDuration(averageDuration)}</Text>
            </View>
          </View>

          {/* Device Summary */}
          {Object.keys(deviceSummary).length > 0 && (
            <View className="gap-3">
              <Text className="text-lg font-semibold text-foreground">Enhedsoversigt</Text>
              {Object.entries(deviceSummary).map(([color, data]: any) => (
                <View
                  key={color}
                  className="p-4 rounded-2xl gap-2 flex-row items-center justify-between"
                  style={{ backgroundColor: colors.surface }}
                >
                  <View className="flex-row items-center gap-3 flex-1">
                    <View
                      className="w-4 h-4 rounded-full"
                      style={{ backgroundColor: color }}
                    />
                    <View className="flex-1">
                      <Text className="text-sm font-semibold text-foreground">
                        Enhed {color.toUpperCase()}
                      </Text>
                      <Text className="text-xs text-muted">
                        {data.count} sessioner
                      </Text>
                    </View>
                  </View>
                  <Text className="text-sm font-semibold text-primary">
                    {formatDuration(data.totalTime)}
                  </Text>
                </View>
              ))}
            </View>
          )}

          {/* Recent Sessions */}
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
                  className="p-4 rounded-2xl gap-2 border flex-row items-start"
                  style={{
                    backgroundColor: colors.surface,
                    borderColor: colors.border,
                  }}
                >
                  {/* Device color indicator */}
                  {session.deviceColor && (
                    <View
                      className="w-3 h-3 rounded-full mt-1 flex-shrink-0"
                      style={{ backgroundColor: session.deviceColor }}
                    />
                  )}
                  <View className="flex-1 gap-1">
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
                </View>
              ))
            ) as any}
          </View>
        </View>
      </ScrollView>
    </ScreenContainer>
  );
}
