import { ScrollView, Text, View, Pressable, Alert } from "react-native";
import { useState, useMemo } from "react";
import { Image } from "expo-image";
import { ScreenContainer } from "@/components/screen-container";
import { MonsterCard } from "@/components/monster-card";
import { useGame } from "@/lib/game-store";
import { useColors } from "@/hooks/use-colors";
import * as Haptics from "expo-haptics";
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
      <ScreenContainer className="p-6 justify-center items-center">
        <Text className="text-lg text-muted text-center">
          Du har ingen dubletter endnu. Fang flere monstre for at kunne aflevere!
        </Text>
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

          {/* Tradeable Monsters List */}
          <View className="gap-3">
            <Text className="text-sm font-semibold text-foreground">Dubletter:</Text>
            <View className="gap-2">
              {tradeableMonsters.map((monster) => (
                <Pressable
                  key={monster.id}
                  onPress={() => toggleSelection(monster.id)}
                  style={({ pressed }) => [
                    { opacity: pressed ? 0.7 : 1 },
                  ]}
                >
                  <View
                    className={`flex-row items-center rounded-lg p-3 border-2 gap-3 ${
                      selectedIds.has(monster.id)
                        ? "border-primary bg-primary/10"
                        : "border-border bg-surface"
                    }`}
                  >
                    {/* Monster Thumbnail */}
                    <View className="w-12 h-12 bg-muted/20 rounded overflow-hidden flex-shrink-0">
                      <Image
                        source={monster.imageData ? { uri: monster.imageData } : getMonsterImage(monster.imageKey)}
                        style={{
                          width: "100%",
                          height: "100%",
                        }}
                        contentFit="cover"
                      />
                    </View>

                    {/* Monster Info */}
                    <View className="flex-1">
                      <Text className="text-sm font-bold text-foreground">
                        {monster.name}
                      </Text>
                      <Text className="text-xs text-muted mt-1">
                        {monster.type}
                      </Text>
                    </View>

                    {/* Selection Indicator */}
                    {selectedIds.has(monster.id) && (
                      <Text className="text-lg text-primary">✓</Text>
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
                paddingVertical: 18,
                borderRadius: 32,
                marginTop: 16,
                opacity: selectedIds.size === 0 || isTrading ? 0.5 : pressed ? 0.8 : 1,
                shadowColor: "#9C27B0",
                shadowOffset: { width: 0, height: 6 },
                shadowOpacity: selectedIds.size === 0 || isTrading ? 0 : 0.3,
                shadowRadius: 12,
                elevation: selectedIds.size === 0 || isTrading ? 0 : 6,
              },
            ]}
          >
            <Text className="text-center text-white font-semibold">
              {isTrading ? "Aflever..." : `Aflever (${selectedIds.size})`}
            </Text>
          </Pressable>

          {/* Clear Selection */}
          {selectedIds.size > 0 && (
            <Pressable onPress={() => setSelectedIds(new Set())}>
              <Text className="text-center text-muted text-sm">Ryd valg</Text>
            </Pressable>
          )}
        </View>
      </ScrollView>
    </ScreenContainer>
  );
}
