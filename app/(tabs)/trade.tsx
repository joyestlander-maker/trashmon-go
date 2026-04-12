import { ScrollView, Text, View, Pressable, Alert } from "react-native";
import { useState, useMemo } from "react";
import { ScreenContainer } from "@/components/screen-container";
import { MonsterCard } from "@/components/monster-card";
import { useGame } from "@/lib/game-store";
import { useColors } from "@/hooks/use-colors";
import * as Haptics from "expo-haptics";
import { Image } from "react-native";
import { getMonsterImage } from "@/lib/monster-images";

export default function TradeScreen() {
  const { player, tradeInMonsters } = useGame();
  const colors = useColors();
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [isTrading, setIsTrading] = useState(false);

  // Find monsters that have duplicates (same type)
  const typeCount: Record<string, number> = {};
  player.collection.forEach((m) => {
    typeCount[m.type] = (typeCount[m.type] || 0) + 1;
  });

  const tradeableMonsters = useMemo(
    () => player.collection.filter((m) => typeCount[m.type] > 1),
    [player.collection, typeCount]
  );

  const selectedMonsters = useMemo(
    () => player.collection.filter((m) => selectedIds.has(m.id)),
    [player.collection, selectedIds]
  );

  const toggleSelection = (id: string) => {
    const newSelected = new Set(selectedIds);
    if (newSelected.has(id)) {
      newSelected.delete(id);
    } else {
      newSelected.add(id);
    }
    setSelectedIds(newSelected);
  };

  const handleTrade = async () => {
    if (selectedIds.size === 0) {
      Alert.alert("Vælg monstre", "Vælg mindst ét monster at aflevere");
      return;
    }

    setIsTrading(true);
    try {
      const reward = await tradeInMonsters(Array.from(selectedIds));
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      Alert.alert(
        "Afleveringen var succesfuld!",
        `Du fik ${reward.xpGain} XP og ${reward.coinsGain} mønter!`
      );
      setSelectedIds(new Set());
    } catch (error) {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
      Alert.alert("Fejl", "Afleveringen mislykkedes. Prøv igen.");
    } finally {
      setIsTrading(false);
    }
  };

  if (tradeableMonsters.length === 0) {
    return (
      <ScreenContainer className="p-6">
        <ScrollView contentContainerStyle={{ flexGrow: 1 }}>
          <View className="flex-1 items-center justify-center gap-4">
            <Text className="text-2xl font-bold text-foreground">Aflever Skrald</Text>
            <Text className="text-base text-muted text-center">
              Du har ingen dubletter at aflevere. Fang flere monstre af samme type!
            </Text>
          </View>
        </ScrollView>
      </ScreenContainer>
    );
  }

  return (
    <ScreenContainer className="p-6">
      <ScrollView contentContainerStyle={{ flexGrow: 1 }}>
        <View className="gap-4">
          <View>
            <Text className="text-2xl font-bold text-foreground mb-2">Aflever Skrald</Text>
            <Text className="text-sm text-muted">
              Vælg dubletter at aflevere for XP og mønter. Du kan vælge flere ad gangen.
            </Text>
          </View>

          {/* Selected Summary */}
          {selectedMonsters.length > 0 && (
            <View className="bg-surface rounded-lg p-4 border border-border">
              <Text className="text-sm font-semibold text-foreground mb-2">
                Valgt: {selectedMonsters.length} monster(e)
              </Text>
              <Text className="text-xs text-muted">
                Tryk "Aflever" for at bekræfte
              </Text>
            </View>
          )}

          {/* Tradeable Monsters Grid */}
          <View className="gap-3">
            <Text className="text-sm font-semibold text-foreground">Dubletter:</Text>
            <View className="flex-row flex-wrap gap-2">
              {tradeableMonsters.map((monster) => (
                <Pressable
                  key={monster.id}
                  onPress={() => toggleSelection(monster.id)}
                  style={({ pressed }) => [
                    { opacity: pressed ? 0.7 : 1 },
                  ]}
                  className="flex-1 min-w-[30%]"
                >
                  <View
                    className={`rounded-lg p-3 border-2 ${
                      selectedIds.has(monster.id)
                        ? "border-primary bg-primary/10"
                        : "border-border bg-surface"
                    }`}
                  >
                    {/* Monster Image */}
                    <View className="w-full h-16 bg-muted/20 rounded mb-2 justify-center items-center overflow-hidden">
                      {monster.imageData ? (
                        <Image
                          source={{ uri: monster.imageData }}
                          className="w-full h-full"
                          resizeMode="cover"
                        />
                      ) : (
                        <Image
                          source={getMonsterImage(monster.imageKey) || require("@/assets/images/icon.png")}
                          className="w-full h-full"
                          resizeMode="cover"
                        />
                      )}
                    </View>
                    <Text className="text-xs font-bold text-foreground text-center">
                      {monster.name}
                    </Text>
                    <Text className="text-xs text-muted text-center mt-1">
                      {monster.type}
                    </Text>
                    {selectedIds.has(monster.id) && (
                      <Text className="text-lg text-primary text-center mt-2">✓</Text>
                    )}
                  </View>
                </Pressable>
              ))}
            </View>
          </View>

          {/* Trade Button */}
          <Pressable
            onPress={handleTrade}
            disabled={selectedIds.size === 0 || isTrading}
            style={({ pressed }) => [
              {
                backgroundColor: colors.primary,
                paddingVertical: 16,
                borderRadius: 9999,
                marginTop: 16,
                opacity: selectedIds.size === 0 || isTrading ? 0.5 : pressed ? 0.8 : 1,
              },
            ]}
          >
            <Text style={{ color: colors.background, fontWeight: "bold", fontSize: 18, textAlign: "center" }}>
              {isTrading ? "Aflever..." : `Aflever (${selectedIds.size})`}
            </Text>
          </Pressable>

          {selectedIds.size > 0 && (
            <Pressable
              onPress={() => setSelectedIds(new Set())}
              className="py-3"
            >
              <Text className="text-center text-primary text-sm font-semibold">
                Ryd valg
              </Text>
            </Pressable>
          )}
        </View>
      </ScrollView>
    </ScreenContainer>
  );
}
