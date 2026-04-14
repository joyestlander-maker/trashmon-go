import { ScrollView, Text, View, StyleSheet } from "react-native";
import { ScreenContainer } from "@/components/screen-container";
import { useGame, calculateLevel, MILESTONES, RARITY_MILESTONES, LEVEL_MILESTONES, BADGE_MILESTONES } from "@/lib/game-store";
import { useColors } from "@/hooks/use-colors";
import { Image } from "expo-image";

export default function ProfileScreen() {
  const { player } = useGame();
  const colors = useColors();

  const levelInfo = calculateLevel(player.xp);
  const xpProgress = levelInfo.xpToNextLevel > 0
    ? (player.xpToNextLevel - levelInfo.xpToNextLevel) / player.xpToNextLevel
    : 0;

  // Fun environmental impact calculations
  const trashPiecesCollected = player.totalTrashCollected;
  const fishSaved = Math.floor(player.totalTrashCollected * 0.3);
  const treesHelped = (player.totalTrashCollected * 0.01).toFixed(2);

  return (
    <ScreenContainer>
      <ScrollView contentContainerStyle={styles.scrollContent}>
        {/* Avatar & Name */}
        <View style={styles.avatarSection}>
          <View style={[styles.avatarCircle, { backgroundColor: colors.primary }]}>
            <Text style={styles.avatarEmoji}>🦸</Text>
          </View>
          <Text style={[styles.playerName, { color: colors.foreground }]}>
            {player.name}
          </Text>
          <View style={[styles.levelPill, { backgroundColor: colors.primary + "20" }]}>
            <Text style={[styles.levelPillText, { color: colors.primary }]}>
              Level {player.level} Øko-Kriger
            </Text>
          </View>
        </View>

        {/* XP Progress */}
        <View style={[styles.card, { backgroundColor: colors.surface, borderColor: colors.border }]}>
          <Text style={[styles.cardTitle, { color: colors.foreground }]}>Erfaring</Text>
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
          <Text style={[styles.xpDetail, { color: colors.muted }]}>
{player.xp} / {player.xpToNextLevel} XP til næste level
          </Text>
        </View>

        {/* Stats */}
        <View style={[styles.card, { backgroundColor: colors.surface, borderColor: colors.border }]}>
          <Text style={[styles.cardTitle, { color: colors.foreground }]}>Statistik</Text>
          <View style={styles.statsGrid}>
            <View style={styles.statItem}>
              <Text style={[styles.statValue, { color: colors.primary }]}>
                {player.totalTrashCollected}
              </Text>
              <Text style={[styles.statLabel, { color: colors.muted }]}>Skrald samlet</Text>
            </View>
            <View style={styles.statItem}>
              <Text style={[styles.statValue, { color: colors.primary }]}>
                {player.collection.length}
              </Text>
              <Text style={[styles.statLabel, { color: colors.muted }]}>TrashMons</Text>
            </View>
            <View style={styles.statItem}>
              <Text style={[styles.statValue, { color: colors.primary }]}>
                {player.xp}
              </Text>
              <Text style={[styles.statLabel, { color: colors.muted }]}>Total XP</Text>
            </View>
            <View style={styles.statItem}>
              <Text style={[styles.statValue, { color: colors.primary }]}>
                {player.badges.length}
              </Text>
              <Text style={[styles.statLabel, { color: colors.muted }]}>Badges</Text>
            </View>
          </View>
        </View>

        {/* Skrald-milepæle */}
        <View style={[styles.card, { backgroundColor: colors.surface, borderColor: colors.border }]}>
          <Text style={[styles.cardTitle, { color: colors.foreground }]}>🎯 Skrald-milepæle</Text>
          <View style={styles.milestonesContainer}>
            {MILESTONES.map((milestone) => {
              const isUnlocked = player.totalTrashCollected >= milestone.threshold;
              const progress = Math.min(player.totalTrashCollected / milestone.threshold, 1);
              return (
                <View key={milestone.threshold} style={styles.milestoneItem}>
                  <View style={styles.milestoneHeader}>
                    <Text style={[styles.milestoneLabel, { color: colors.foreground }]}>
                      {milestone.label}
                    </Text>
                    <Text style={[styles.milestoneReward, { color: isUnlocked ? colors.primary : colors.muted }]}>
                      +{milestone.reward} 🪙
                    </Text>
                  </View>
                  <View style={[styles.progressBarOuter, { backgroundColor: colors.border }]}>
                    <View
                      style={[
                        styles.progressBarInner,
                        {
                          backgroundColor: isUnlocked ? colors.primary : colors.primary + "60",
                          width: `${Math.max(progress * 100, 2)}%`,
                        },
                      ]}
                    />
                  </View>
                  <Text style={[styles.progressText, { color: colors.muted }]}>
                    {player.totalTrashCollected} / {milestone.threshold}
                  </Text>
                </View>
              );
            })}
          </View>
        </View>

        {/* Sjældenhed-milepæle */}
        <View style={[styles.card, { backgroundColor: colors.surface, borderColor: colors.border }]}>
          <Text style={[styles.cardTitle, { color: colors.foreground }]}>💎 Sjældenhed-milepæle</Text>
          <View style={styles.milestonesContainer}>
            {RARITY_MILESTONES.map((milestone, idx) => {
              const rareCount = player.collection.filter((m) => m.rarity === milestone.rarity).length;
              const isUnlocked = rareCount >= milestone.threshold;
              const progress = Math.min(rareCount / milestone.threshold, 1);
              return (
                <View key={`${milestone.rarity}-${idx}`} style={styles.milestoneItem}>
                  <View style={styles.milestoneHeader}>
                    <Text style={[styles.milestoneLabel, { color: colors.foreground }]}>
                      {milestone.label}
                    </Text>
                    <Text style={[styles.milestoneReward, { color: isUnlocked ? colors.primary : colors.muted }]}>
                      +{milestone.reward} 🪙
                    </Text>
                  </View>
                  <View style={[styles.progressBarOuter, { backgroundColor: colors.border }]}>
                    <View
                      style={[
                        styles.progressBarInner,
                        {
                          backgroundColor: isUnlocked ? colors.primary : colors.primary + "60",
                          width: `${Math.max(progress * 100, 2)}%`,
                        },
                      ]}
                    />
                  </View>
                  <Text style={[styles.progressText, { color: colors.muted }]}>
                    {rareCount} / {milestone.threshold}
                  </Text>
                </View>
              );
            })}
          </View>
        </View>

        {/* Level-milepæle */}
        <View style={[styles.card, { backgroundColor: colors.surface, borderColor: colors.border }]}>
          <Text style={[styles.cardTitle, { color: colors.foreground }]}>⭐ Level-milepæle</Text>
          <View style={styles.milestonesContainer}>
            {LEVEL_MILESTONES.map((milestone) => {
              const isUnlocked = player.level >= milestone.threshold;
              const progress = Math.min(player.level / milestone.threshold, 1);
              return (
                <View key={milestone.threshold} style={styles.milestoneItem}>
                  <View style={styles.milestoneHeader}>
                    <Text style={[styles.milestoneLabel, { color: colors.foreground }]}>
                      {milestone.label}
                    </Text>
                    <Text style={[styles.milestoneReward, { color: isUnlocked ? colors.primary : colors.muted }]}>
                      +{milestone.reward} 🪙
                    </Text>
                  </View>
                  <View style={[styles.progressBarOuter, { backgroundColor: colors.border }]}>
                    <View
                      style={[
                        styles.progressBarInner,
                        {
                          backgroundColor: isUnlocked ? colors.primary : colors.primary + "60",
                          width: `${Math.max(progress * 100, 2)}%`,
                        },
                      ]}
                    />
                  </View>
                  <Text style={[styles.progressText, { color: colors.muted }]}>
                    Level {player.level} / {milestone.threshold}
                  </Text>
                </View>
              );
            })}
          </View>
        </View>

        {/* Badge-milepæle */}
        <View style={[styles.card, { backgroundColor: colors.surface, borderColor: colors.border }]}>
          <Text style={[styles.cardTitle, { color: colors.foreground }]}>🏆 Badge-milepæle</Text>
          <View style={styles.milestonesContainer}>
            {BADGE_MILESTONES.map((milestone) => {
              const isUnlocked = player.badges.length >= milestone.threshold;
              const progress = Math.min(player.badges.length / milestone.threshold, 1);
              return (
                <View key={milestone.threshold} style={styles.milestoneItem}>
                  <View style={styles.milestoneHeader}>
                    <Text style={[styles.milestoneLabel, { color: colors.foreground }]}>
                      {milestone.label}
                    </Text>
                    <Text style={[styles.milestoneReward, { color: isUnlocked ? colors.primary : colors.muted }]}>
                      +{milestone.reward} 🪙
                    </Text>
                  </View>
                  <View style={[styles.progressBarOuter, { backgroundColor: colors.border }]}>
                    <View
                      style={[
                        styles.progressBarInner,
                        {
                          backgroundColor: isUnlocked ? colors.primary : colors.primary + "60",
                          width: `${Math.max(progress * 100, 2)}%`,
                        },
                      ]}
                    />
                  </View>
                  <Text style={[styles.progressText, { color: colors.muted }]}>
                    {player.badges.length} / {milestone.threshold}
                  </Text>
                </View>
              );
            })}
          </View>
        </View>

        {/* Achievements/Badges */}
        <View style={[styles.card, { backgroundColor: colors.surface, borderColor: colors.border }]}>
          <Text style={[styles.cardTitle, { color: colors.foreground }]}>Achievements</Text>
          {player.badges.length === 0 ? (
            <Text style={[styles.impactDesc, { color: colors.muted }]}>
              Fang monstre og nå milepæle for at låse achievements!
            </Text>
          ) : (
            player.badges.map((badge) => (
              <View key={badge} style={styles.badgeRow}>
                <Text style={styles.badgeIcon}>🏆</Text>
                <View style={styles.badgeTextCol}>
                  <Text style={[styles.badgeName, { color: colors.foreground }]}>
                    {badge}
                  </Text>
                </View>
              </View>
            ))
          )}
        </View>

        {/* Environmental Impact */}
        <View style={[styles.card, { backgroundColor: colors.surface, borderColor: colors.border }]}>
          <Text style={[styles.cardTitle, { color: colors.foreground }]}>
            Din Miljøpåvirkning
          </Text>
          <View style={styles.impactList}>
            <View style={styles.impactRow}>
              <Text style={styles.impactIcon}>⚖️</Text>
              <View style={styles.impactTextCol}>
                <Text style={[styles.impactValue, { color: colors.foreground }]}>
                  {trashPiecesCollected} stk skrald fjernet
                </Text>
                <Text style={[styles.impactDesc, { color: colors.muted }]}>
                  Det er som at rydde en hel legeplads!
                </Text>
              </View>
            </View>
            <View style={styles.impactRow}>
              <Text style={styles.impactIcon}>🐟</Text>
              <View style={styles.impactTextCol}>
                <Text style={[styles.impactValue, { color: colors.foreground }]}>
                  {fishSaved} fisk beskyttet
                </Text>
                <Text style={[styles.impactDesc, { color: colors.muted }]}>
                  Mindre skrald i havet = glade fisk!
                </Text>
              </View>
            </View>
            <View style={styles.impactRow}>
              <Text style={styles.impactIcon}>🌳</Text>
              <View style={styles.impactTextCol}>
                <Text style={[styles.impactValue, { color: colors.foreground }]}>
                  {treesHelped} træer hjulpet
                </Text>
                <Text style={[styles.impactDesc, { color: colors.muted }]}>
                  Ren natur hjælper træer med at vokse!
                </Text>
              </View>
            </View>
          </View>
        </View>


      </ScrollView>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  scrollContent: {
    paddingHorizontal: 20,
    paddingBottom: 100,
  },
  avatarSection: {
    alignItems: "center",
    paddingVertical: 24,
  },
  avatarCircle: {
    width: 80,
    height: 80,
    borderRadius: 40,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 12,
    shadowColor: "#9C27B0",
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.3,
    shadowRadius: 10,
    elevation: 6,
  },
  avatarEmoji: {
    fontSize: 40,
  },
  playerName: {
    fontSize: 24,
    fontWeight: "800",
    marginBottom: 6,
  },
  levelPill: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    shadowColor: "#9C27B0",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
    elevation: 2,
  },
  levelPillText: {
    fontSize: 14,
    fontWeight: "600",
  },
  card: {
    borderRadius: 20,
    padding: 16,
    marginBottom: 16,
    borderWidth: 0,
    shadowColor: "#9C27B0",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.12,
    shadowRadius: 8,
    elevation: 3,
  },
  cardTitle: {
    fontSize: 18,
    fontWeight: "700",
    marginBottom: 12,
  },
  xpBarOuter: {
    height: 10,
    borderRadius: 5,
    overflow: "hidden",
    marginBottom: 6,
  },
  xpBarInner: {
    height: "100%",
    borderRadius: 5,
  },
  xpDetail: {
    fontSize: 12,
  },
  statsGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 12,
  },
  statItem: {
    width: "46%",
    alignItems: "center",
    paddingVertical: 8,
  },
  statValue: {
    fontSize: 28,
    fontWeight: "800",
  },
  statLabel: {
    fontSize: 12,
    marginTop: 2,
  },
  impactList: {
    gap: 16,
  },
  impactRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  impactIcon: {
    fontSize: 28,
  },
  impactTextCol: {
    flex: 1,
  },
  impactValue: {
    fontSize: 15,
    fontWeight: "600",
  },
  impactDesc: {
    fontSize: 12,
    marginTop: 2,
  },
  badgeRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    paddingVertical: 8,
  },
  badgeRowLocked: {
    opacity: 0.4,
  },
  badgeIcon: {
    fontSize: 28,
  },
  badgeIconLocked: {
    opacity: 0.5,
  },
  badgeTextCol: {
    flex: 1,
  },
  badgeName: {
    fontSize: 15,
    fontWeight: "600",
  },
  badgeDesc: {
    fontSize: 12,
    marginTop: 2,
  },
  milestonesContainer: {
    gap: 16,
  },
  milestoneItem: {
    gap: 8,
  },
  milestoneHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  milestoneLabel: {
    fontSize: 14,
    fontWeight: "600",
  },
  milestoneReward: {
    fontSize: 13,
    fontWeight: "600",
  },
  progressBarOuter: {
    height: 8,
    borderRadius: 4,
    overflow: "hidden",
  },
  progressBarInner: {
    height: "100%",
    borderRadius: 4,
  },
  progressText: {
    fontSize: 11,
  },
});
