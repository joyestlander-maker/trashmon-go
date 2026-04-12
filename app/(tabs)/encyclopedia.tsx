import { ScrollView, Text, View, FlatList } from "react-native";
import { Image } from "expo-image";
import { ScreenContainer } from "@/components/screen-container";
import { useColors } from "@/hooks/use-colors";
import { MONSTER_DATABASE, TYPE_CONFIG } from "@/lib/game-store";
import { getMonsterImage } from "@/lib/monster-images";

export default function EncyclopediaScreen() {
  const colors = useColors();

  const renderMonsterCard = ({ item }: { item: (typeof MONSTER_DATABASE)[0] }) => {
    const image = getMonsterImage(item.imageKey.toLowerCase());
    const typeConfig = TYPE_CONFIG[item.type];

    return (
      <View className="flex-1 m-2 rounded-lg overflow-hidden border border-border bg-surface">
        {/* Monster Image */}
        {image ? (
          <Image
            source={image}
            style={{
              width: "100%",
              height: 140,
              backgroundColor: colors.background,
            }}
            contentFit="cover"
          />
        ) : (
          <View
            style={{
              width: "100%",
              height: 140,
              backgroundColor: colors.border,
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <Text style={{ color: colors.muted, fontSize: 12 }}>Intet billede</Text>
          </View>
        )}

        {/* Monster Info */}
        <View className="p-3">
          <Text
            style={{
              color: colors.foreground,
              fontSize: 14,
              fontWeight: "600",
              marginBottom: 4,
            }}
            numberOfLines={1}
          >
            {item.name}
          </Text>

          {/* Category Badge */}
          <View
            style={{
              backgroundColor: typeConfig?.color || colors.primary,
              paddingHorizontal: 8,
              paddingVertical: 4,
              borderRadius: 12,
              alignSelf: "flex-start",
            }}
          >
            <Text
              style={{
                color: "#FFFFFF",
                fontSize: 11,
                fontWeight: "600",
              }}
            >
              {typeConfig?.label || item.type}
            </Text>
          </View>

          {/* Rarity */}
          <Text
            style={{
              color: colors.muted,
              fontSize: 11,
              marginTop: 6,
            }}
          >
            Sjældenhed: {item.rarity}
          </Text>
        </View>
      </View>
    );
  };

  return (
    <ScreenContainer className="p-0">
      <View className="flex-1">
        {/* Header */}
        <View className="px-6 pt-4 pb-2">
          <Text className="text-2xl font-bold text-foreground mb-1">
            Monstersamling
          </Text>
          <Text className="text-sm text-muted">
            Alle {MONSTER_DATABASE.length} TrashMons
          </Text>
        </View>

        {/* Monster Grid */}
        <FlatList
          data={MONSTER_DATABASE}
          renderItem={renderMonsterCard}
          keyExtractor={(item) => item.name}
          numColumns={2}
          contentContainerStyle={{
            paddingHorizontal: 8,
            paddingBottom: 20,
          }}
          scrollEnabled={true}
        />
      </View>
    </ScreenContainer>
  );
}
