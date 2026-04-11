import { View, Text, Pressable, ScrollView, StyleSheet } from "react-native";
import { useLocalSearchParams, useRouter } from "expo-router";
import { Image } from "expo-image";
import { ScreenContainer } from "@/components/screen-container";
import { useGame, RARITY_CONFIG, TYPE_CONFIG } from "@/lib/game-store";
import { getMonsterImage, getMonsterPlaceholderColor } from "@/lib/monster-images";
import { useColors } from "@/hooks/use-colors";
import { IconSymbol } from "@/components/ui/icon-symbol";

export default function MonsterDetailScreen() {
  const { monsterId } = useLocalSearchParams<{ monsterId: string }>();
  const router = useRouter();
  const { player } = useGame();
  const colors = useColors();

  const monster = player.collection.find((m) => m.id === monsterId);

  if (!monster) {
    return (
      <ScreenContainer edges={["top", "bottom", "left", "right"]} className="flex-1 items-center justify-center">
        <Text className="text-lg text-muted">Monster ikke fundet</Text>
        <Pressable
          onPress={() => router.back()}
          style={({ pressed }) => [pressed && { opacity: 0.7 }]}
        >
          <Text className="text-primary mt-4 text-base font-semibold">Gå tilbage</Text>
        </Pressable>
      </ScreenContainer>
    );
  }

  const image = getMonsterImage(monster.imageKey);
  const placeholderColor = getMonsterPlaceholderColor(monster.imageKey);
  const rarityConfig = RARITY_CONFIG[monster.rarity];
  const typeConfig = TYPE_CONFIG[monster.type];
  const caughtDate = new Date(monster.caughtAt).toLocaleDateString("da-DK", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });

  return (
    <ScreenContainer edges={["top", "bottom", "left", "right"]}>
      <ScrollView contentContainerStyle={styles.scrollContent}>
        {/* Back button */}
        <Pressable
          onPress={() => router.back()}
          style={({ pressed }) => [
            styles.backButton,
            pressed && { opacity: 0.7 },
          ]}
        >
          <IconSymbol name="arrow.left" size={24} color={colors.foreground} />
          <Text style={[styles.backText, { color: colors.foreground }]}>Tilbage</Text>
        </Pressable>

        {/* Monster Image */}
        <View style={[styles.imageContainer, { borderColor: rarityConfig.color }]}>
          {image ? (
            <Image source={image} style={styles.image} contentFit="cover" />
          ) : (
            <View style={[styles.placeholder, { backgroundColor: placeholderColor + "30" }]}>
              <Text style={[styles.placeholderText, { color: placeholderColor }]}>
                {monster.name[0]}
              </Text>
            </View>
          )}
        </View>

        {/* Name & Type */}
        <Text style={[styles.name, { color: colors.foreground }]}>{monster.name}</Text>

        <View style={styles.badgeRow}>
          <View style={[styles.typeBadge, { backgroundColor: typeConfig.color + "20" }]}>
            <Text style={{ fontSize: 14 }}>{typeConfig.emoji}</Text>
            <Text style={[styles.typeText, { color: typeConfig.color }]}>{typeConfig.label}</Text>
          </View>

          <View style={styles.rarityBadge}>
            {Array.from({ length: rarityConfig.stars }).map((_, i) => (
              <Text key={i} style={{ color: rarityConfig.color, fontSize: 18 }}>★</Text>
            ))}
          </View>
        </View>

        {/* Description Card */}
        <View style={[styles.card, { backgroundColor: colors.surface, borderColor: colors.border }]}>
          <Text style={[styles.cardTitle, { color: colors.foreground }]}>Om {monster.name}</Text>
          <Text style={[styles.description, { color: colors.muted }]}>
            {monster.description}
          </Text>
        </View>

        {/* Stats Card */}
        <View style={[styles.card, { backgroundColor: colors.surface, borderColor: colors.border }]}>
          <Text style={[styles.cardTitle, { color: colors.foreground }]}>Detaljer</Text>
          <View style={styles.detailRow}>
            <Text style={[styles.detailLabel, { color: colors.muted }]}>Type</Text>
            <Text style={[styles.detailValue, { color: colors.foreground }]}>
              {typeConfig.emoji} {typeConfig.label}
            </Text>
          </View>
          <View style={styles.detailRow}>
            <Text style={[styles.detailLabel, { color: colors.muted }]}>Sjældenhed</Text>
            <Text style={[styles.detailValue, { color: rarityConfig.color }]}>
              {monster.rarity === "common"
                ? "Almindelig"
                : monster.rarity === "uncommon"
                ? "Ualmindelig"
                : monster.rarity === "rare"
                ? "Sjælden"
                : "Legendarisk"}
            </Text>
          </View>
          <View style={styles.detailRow}>
            <Text style={[styles.detailLabel, { color: colors.muted }]}>XP Værdi</Text>
            <Text style={[styles.detailValue, { color: colors.success }]}>
              +{monster.xpValue} XP
            </Text>
          </View>
          <View style={styles.detailRow}>
            <Text style={[styles.detailLabel, { color: colors.muted }]}>Fanget</Text>
            <Text style={[styles.detailValue, { color: colors.foreground }]}>
              {caughtDate}
            </Text>
          </View>
        </View>
      </ScrollView>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  scrollContent: {
    paddingHorizontal: 20,
    paddingBottom: 40,
  },
  backButton: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingVertical: 12,
  },
  backText: {
    fontSize: 16,
    fontWeight: "600",
  },
  imageContainer: {
    width: "100%",
    aspectRatio: 1,
    borderRadius: 24,
    overflow: "hidden",
    borderWidth: 3,
    marginBottom: 20,
    alignSelf: "center",
    maxWidth: 300,
  },
  image: {
    width: "100%",
    height: "100%",
  },
  placeholder: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  placeholderText: {
    fontSize: 80,
    fontWeight: "bold",
  },
  name: {
    fontSize: 32,
    fontWeight: "900",
    textAlign: "center",
    marginBottom: 8,
  },
  badgeRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 12,
    marginBottom: 20,
  },
  typeBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: 12,
  },
  typeText: {
    fontSize: 14,
    fontWeight: "600",
  },
  rarityBadge: {
    flexDirection: "row",
    gap: 2,
  },
  card: {
    borderRadius: 16,
    padding: 16,
    marginBottom: 16,
    borderWidth: 1,
  },
  cardTitle: {
    fontSize: 18,
    fontWeight: "700",
    marginBottom: 10,
  },
  description: {
    fontSize: 15,
    lineHeight: 22,
  },
  detailRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingVertical: 8,
    borderBottomWidth: 0.5,
    borderBottomColor: "rgba(0,0,0,0.05)",
  },
  detailLabel: {
    fontSize: 14,
  },
  detailValue: {
    fontSize: 14,
    fontWeight: "600",
  },
});
