import React, { useMemo, useState } from "react";
import { ScrollView, Text, View, Pressable, Alert } from "react-native";
import { ScreenContainer } from "@/components/screen-container";
import { useGame } from "@/lib/game-store";
import { getTradeableMonsters, calculateTradeInReward } from "@/lib/game-store";
import { MONSTER_IMAGES } from "@/lib/monster-images";
import { Image } from "expo-image";
import * as Haptics from "expo-haptics";
import { Platform } from "react-native";

export default function TradeScreen() {
  const { player, tradeInMonster } = useGame();
  const [selectedMonster, setSelectedMonster] = useState<string | null>(null);
  const [isTrading, setIsTrading] = useState(false);

  const tradeableMonsters = useMemo(() => {
    return getTradeableMonsters(player.collection);
  }, [player.collection]);

  const selectedMonsterData = useMemo(() => {
    if (!selectedMonster) return null;
    return player.collection.find((m) => m.id === selectedMonster);
  }, [selectedMonster, player.collection]);

  const reward = useMemo(() => {
    if (!selectedMonsterData) return null;
    return calculateTradeInReward(selectedMonsterData);
  }, [selectedMonsterData]);

  const handleTrade = async () => {
    if (!selectedMonster) return;

    setIsTrading(true);
    try {
      await tradeInMonster(selectedMonster);

      if (Platform.OS !== "web") {
        await Haptics.notificationAsync(
          Haptics.NotificationFeedbackType.Success
        );
      }

      Alert.alert("Byttet!", reward?.description || "Monster byttet!");
      setSelectedMonster(null);
    } catch (error) {
      Alert.alert("Fejl", "Kunne ikke bytte monsteret. Prøv igen.");
    } finally {
      setIsTrading(false);
    }
  };

  return (
    <ScreenContainer className="bg-background">
      <ScrollView contentContainerStyle={{ flexGrow: 1 }}>
        <View className="flex-1 gap-6 p-6">
          {/* Header */}
          <View className="items-center gap-2">
            <Text className="text-3xl font-bold text-foreground">♻️ Bytte</Text>
            <Text className="text-sm text-muted text-center">
              Bytt dine dubletter til korrekt affaldssortering og få belønninger!
            </Text>
          </View>

          {tradeableMonsters.length === 0 ? (
            <View className="flex-1 items-center justify-center gap-4">
              <Text className="text-5xl">📦</Text>
              <Text className="text-lg font-semibold text-foreground">
                Ingen dubletter
              </Text>
              <Text className="text-sm text-muted text-center">
                Fang flere monstre for at få dubletter at bytte!
              </Text>
            </View>
          ) : (
            <>
              {/* Tradeable Monsters Grid */}
              <View className="gap-4">
                <Text className="text-sm font-semibold text-foreground">
                  Vælg et monster at bytte:
                </Text>
                <View className="gap-3">
                  {tradeableMonsters.map((monster) => {
                    const isSelected = selectedMonster === monster.id;
                    const imageKey = monster.imageKey as keyof typeof MONSTER_IMAGES;
                    const imageSource = MONSTER_IMAGES[imageKey];

                    return (
                      <Pressable
                        key={monster.id}
                        onPress={() => setSelectedMonster(monster.id)}
                        style={({ pressed }) => [
                          {
                            opacity: pressed ? 0.7 : 1,
                            transform: [{ scale: pressed ? 0.98 : 1 }],
                          },
                        ]}
                      >
                        <View
                          className={`flex-row items-center gap-4 p-4 rounded-xl border-2 ${
                            isSelected
                              ? "bg-primary border-primary"
                              : "bg-surface border-border"
                          }`}
                        >
                          <Image
                            source={imageSource}
                            style={{ width: 60, height: 60, borderRadius: 8 }}
                          />
                          <View className="flex-1">
                            <Text
                              className={`text-lg font-bold ${
                                isSelected
                                  ? "text-background"
                                  : "text-foreground"
                              }`}
                            >
                              {monster.name}
                            </Text>
                            <Text
                              className={`text-xs ${
                                isSelected
                                  ? "text-background opacity-80"
                                  : "text-muted"
                              }`}
                            >
                              {monster.rarity} • {monster.type}
                            </Text>
                          </View>
                          {isSelected && (
                            <Text className="text-2xl">✓</Text>
                          )}
                        </View>
                      </Pressable>
                    );
                  })}
                </View>
              </View>

              {/* Reward Preview */}
              {selectedMonsterData && reward && (
                <View className="gap-4 bg-surface rounded-xl p-4 border border-border">
                  <Text className="text-sm font-semibold text-foreground">
                    Belønning:
                  </Text>
                  <View className="gap-3">
                    <View className="flex-row items-center justify-between">
                      <Text className="text-sm text-muted">XP:</Text>
                      <Text className="text-lg font-bold text-primary">
                        +{reward.xpGain}
                      </Text>
                    </View>
                    <View className="flex-row items-center justify-between">
                      <Text className="text-sm text-muted">Mønter:</Text>
                      <Text className="text-lg font-bold text-warning">
                        +{reward.coinsGain} 🪙
                      </Text>
                    </View>
                  </View>
                  <Text className="text-xs text-muted italic mt-2">
                    {reward.description}
                  </Text>
                </View>
              )}

              {/* Trade Button */}
              <Pressable
                onPress={handleTrade}
                disabled={!selectedMonster || isTrading}
                style={({ pressed }) => [
                  {
                    opacity:
                      !selectedMonster || isTrading
                        ? 0.5
                        : pressed
                          ? 0.9
                          : 1,
                    transform: [
                      {
                        scale:
                          !selectedMonster || isTrading
                            ? 1
                            : pressed
                              ? 0.97
                              : 1,
                      },
                    ],
                  },
                ]}
              >
                <View className="bg-primary rounded-xl p-4 items-center">
                  <Text className="text-lg font-bold text-background">
                    {isTrading ? "Bytter..." : "Bytt nu"}
                  </Text>
                </View>
              </Pressable>
            </>
          )}
        </View>
      </ScrollView>
    </ScreenContainer>
  );
}
