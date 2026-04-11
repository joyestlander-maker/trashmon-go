import { FlatList, Text, View } from "react-native";
import { ScreenContainer } from "@/components/screen-container";
import { useGame } from "@/lib/game-store";
import { MonsterCard } from "@/components/monster-card";

export default function CollectionScreen() {
  const { player } = useGame();

  return (
    <ScreenContainer className="p-4">
      <View className="mb-4">
        <Text className="text-2xl font-bold text-foreground">Min Samling</Text>
        <Text className="text-sm text-muted">
          {player.collection.length} monstre fanget
        </Text>
      </View>

      {player.collection.length === 0 ? (
        <View className="flex-1 items-center justify-center gap-4">
          <Text className="text-5xl">🔍</Text>
          <Text className="text-base text-muted text-center">
            Du har ikke fanget nogen TrashMons endnu. Gå til Scan-skærmen og start jagten!
          </Text>
        </View>
      ) : (
        <FlatList
          data={player.collection}
          renderItem={({ item }) => <MonsterCard monster={item} />}
          keyExtractor={(item) => item.id}
          numColumns={2}
          columnWrapperStyle={{ gap: 12, marginBottom: 12 }}
          scrollEnabled={false}
        />
      )}
    </ScreenContainer>
  );
}
