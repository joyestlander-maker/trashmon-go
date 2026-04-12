import { View, Text, Pressable, StyleSheet } from "react-native";
import { Image } from "expo-image";
import { useRouter } from "expo-router";
import { type TrashMon, RARITY_CONFIG } from "@/lib/game-store";
import { getMonsterImage, getMonsterPlaceholderColor } from "@/lib/monster-images";

interface MonsterCardProps {
  monster: TrashMon;
}

export function MonsterCard({ monster }: MonsterCardProps) {
  const router = useRouter();
  // For UGC monsters, use imageData (base64); otherwise use bundled image
  const image = monster.imageData ? { uri: monster.imageData } : getMonsterImage(monster.imageKey);
  const placeholderColor = getMonsterPlaceholderColor(monster.imageKey);
  const rarityConfig = RARITY_CONFIG[monster.rarity];

  return (
    <Pressable
      onPress={() => router.push({ pathname: "/monster-detail", params: { monsterId: monster.id } } as any)}
      style={({ pressed }) => [
        styles.card,
        pressed && { transform: [{ scale: 0.96 }], opacity: 0.9 },
      ]}
    >
      <View style={[styles.imageContainer, { backgroundColor: placeholderColor + "20" }]}>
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
      <View style={styles.info}>
        <Text className="text-sm font-bold text-foreground" numberOfLines={1}>
          {monster.name}
        </Text>
        <View style={styles.rarityRow}>
          {Array.from({ length: rarityConfig.stars }).map((_, i) => (
            <Text key={i} style={{ color: rarityConfig.color, fontSize: 10 }}>
              ★
            </Text>
          ))}
        </View>
      </View>
    </Pressable>
  );
}

interface EmptySlotProps {
  index: number;
}

export function EmptySlot({ index }: EmptySlotProps) {
  return (
    <View style={[styles.card, styles.emptyCard]}>
      <View style={styles.imageContainer}>
        <View style={styles.emptyPlaceholder}>
          <Text style={styles.questionMark}>?</Text>
        </View>
      </View>
      <View style={styles.info}>
        <Text className="text-sm text-muted">???</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    flex: 1,
    margin: 6,
    borderRadius: 16,
    overflow: "hidden",
    backgroundColor: "rgba(255, 240, 224, 0.6)",
    borderWidth: 1,
    borderColor: "rgba(232, 213, 192, 0.5)",
  },
  emptyCard: {
    opacity: 0.5,
  },
  imageContainer: {
    aspectRatio: 1,
    borderRadius: 12,
    margin: 8,
    overflow: "hidden",
  },
  image: {
    width: "100%",
    height: "100%",
  },
  placeholder: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 12,
  },
  placeholderText: {
    fontSize: 32,
    fontWeight: "bold",
  },
  emptyPlaceholder: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "rgba(139, 115, 85, 0.1)",
    borderRadius: 12,
  },
  questionMark: {
    fontSize: 36,
    fontWeight: "bold",
    color: "rgba(139, 115, 85, 0.3)",
  },
  info: {
    paddingHorizontal: 10,
    paddingBottom: 10,
    alignItems: "center",
  },
  rarityRow: {
    flexDirection: "row",
    gap: 2,
    marginTop: 2,
  },
});
