import { FlatList, Text, View, StyleSheet } from "react-native";
import { ScreenContainer } from "@/components/screen-container";
import { MonsterCard, EmptySlot } from "@/components/monster-card";
import { useGame } from "@/lib/game-store";
import { useColors } from "@/hooks/use-colors";

export default function CollectionScreen() {
  const { player, isLoaded } = useGame();
  const colors = useColors();

  if (!isLoaded) {
    return (
      <ScreenContainer className="flex-1 items-center justify-center">
        <Text className="text-lg text-muted">Indlæser...</Text>
      </ScreenContainer>
    );
  }

  const xpProgress = player.xpToNextLevel > 0
    ? Math.min((player.xp % player.xpToNextLevel) / player.xpToNextLevel, 1)
    : 0;

  // Show collected monsters + empty slots to fill grid
  const totalSlots = Math.max(player.collection.length + 4, 8);
  const emptyCount = totalSlots - player.collection.length;

  type GridItem =
    | { type: "monster"; data: (typeof player.collection)[0] }
    | { type: "empty"; index: number };

  const gridItems: GridItem[] = [
    ...player.collection.map((m) => ({ type: "monster" as const, data: m })),
    ...Array.from({ length: emptyCount }, (_, i) => ({ type: "empty" as const, index: i })),
  ];

  return (
    <ScreenContainer>
      <FlatList
        data={gridItems}
        keyExtractor={(item, index) =>
          item.type === "monster" ? item.data.id : `empty-${index}`
        }
        numColumns={2}
        contentContainerStyle={styles.listContent}
        ListHeaderComponent={
          <View style={styles.header}>
            <View style={styles.titleRow}>
              <Text style={[styles.greeting, { color: colors.foreground }]}>
                TrashMon Go
              </Text>
              <View style={[styles.levelBadge, { backgroundColor: colors.primary }]}>
                <Text style={styles.levelText}>Lvl {player.level}</Text>
              </View>
            </View>

            <Text style={[styles.subtitle, { color: colors.muted }]}>
              {player.collection.length === 0
                ? "Scan dit første stykke skrald for at fange et TrashMon!"
                : `${player.collection.length} TrashMon fanget`}
            </Text>

            {/* XP Bar */}
            <View style={[styles.xpBarOuter, { backgroundColor: colors.border }]}>
              <View
                style={[
                  styles.xpBarInner,
                  {
                    backgroundColor: colors.primary,
                    width: `${Math.max(xpProgress * 100, 2)}%`,
                  },
                ]}
              />
            </View>
            <Text style={[styles.xpText, { color: colors.muted }]}>
              {player.xp} XP
            </Text>

            {/* Stats Row */}
            <View style={styles.statsRow}>
              <View style={[styles.statCard, { backgroundColor: colors.surface, borderColor: colors.border }]}>
                <Text style={[styles.statNumber, { color: colors.primary }]}>
                  {player.totalTrashCollected}
                </Text>
                <Text style={[styles.statLabel, { color: colors.muted }]}>Skrald samlet</Text>
              </View>
              <View style={[styles.statCard, { backgroundColor: colors.surface, borderColor: colors.border }]}>
                <Text style={[styles.statNumber, { color: colors.primary }]}>
                  {player.collection.length}
                </Text>
                <Text style={[styles.statLabel, { color: colors.muted }]}>TrashMons</Text>
              </View>
              <View style={[styles.statCard, { backgroundColor: colors.surface, borderColor: colors.border }]}>
                <Text style={[styles.statNumber, { color: colors.primary }]}>
                  {player.badges.length}
                </Text>
                <Text style={[styles.statLabel, { color: colors.muted }]}>Badges</Text>
              </View>
            </View>

            <Text style={[styles.sectionTitle, { color: colors.foreground }]}>
              Din Samling
            </Text>
          </View>
        }
        renderItem={({ item }) => {
          if (item.type === "monster") {
            return <MonsterCard monster={item.data} />;
          }
          return <EmptySlot index={item.index} />;
        }}
      />
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  listContent: {
    paddingHorizontal: 10,
    paddingBottom: 100,
  },
  header: {
    paddingHorizontal: 10,
    paddingTop: 8,
    paddingBottom: 8,
  },
  titleRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 4,
  },
  greeting: {
    fontSize: 28,
    fontWeight: "800",
  },
  levelBadge: {
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 12,
  },
  levelText: {
    color: "#FFFFFF",
    fontWeight: "700",
    fontSize: 14,
  },
  subtitle: {
    fontSize: 14,
    marginBottom: 12,
  },
  xpBarOuter: {
    height: 8,
    borderRadius: 4,
    overflow: "hidden",
  },
  xpBarInner: {
    height: "100%",
    borderRadius: 4,
  },
  xpText: {
    fontSize: 12,
    marginTop: 4,
    marginBottom: 16,
  },
  statsRow: {
    flexDirection: "row",
    gap: 8,
    marginBottom: 20,
  },
  statCard: {
    flex: 1,
    alignItems: "center",
    paddingVertical: 12,
    borderRadius: 12,
    borderWidth: 1,
  },
  statNumber: {
    fontSize: 22,
    fontWeight: "800",
  },
  statLabel: {
    fontSize: 11,
    marginTop: 2,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: "700",
    marginBottom: 4,
  },
});
