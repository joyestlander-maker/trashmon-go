import { useState, useEffect, useCallback } from "react";
import {
  GameContext,
  type PlayerProfile,
  type TrashMon,
  type TrashType,
  type TradeInReward,
  getDefaultPlayer,
  loadGameState,
  saveGameState,
  rollRandomMonster,
  getMonsterByTrashType,
  calculateLevel,
  checkBadges,
  calculateTradeInReward,
  MILESTONES,
} from "./game-store";

export function GameProvider({ children }: { children: React.ReactNode }) {
  // Initialize with loaded state to prevent race conditions
  const [player, setPlayer] = useState<PlayerProfile>(() => {
    // Load immediately on mount to avoid blank state
    return loadGameState();
  });
  const [isLoaded, setIsLoaded] = useState(true);

  // Verify data is still there on mount (safety check for deep links)
  useEffect(() => {
    const savedPlayer = loadGameState();
    // Only update if the loaded data is different from current state
    if (JSON.stringify(savedPlayer) !== JSON.stringify(player)) {
      setPlayer(savedPlayer);
    }
    setIsLoaded(true);
  }, []);

  // Auto-save whenever player state changes
  useEffect(() => {
    if (isLoaded) {
      saveGameState(player);
    }
  }, [player, isLoaded]);

  const refreshPlayer = useCallback(() => {
    const p = loadGameState();
    setPlayer(p);
  }, []);

  const markWelcomeAsSeen = useCallback(async () => {
    const updatedPlayer = { ...player, hasSeenWelcome: true };
    setPlayer(updatedPlayer);
    // Auto-save effect will handle persistence
  }, [player]);

  const catchMonster = useCallback(async (trashType?: TrashType): Promise<TrashMon> => {
    const template = trashType ? getMonsterByTrashType(trashType) : rollRandomMonster();
    const newMonster: TrashMon = {
      ...template,
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
      caughtAt: new Date().toISOString(),
    };

    const updatedPlayer = { ...player };
    updatedPlayer.collection = [...updatedPlayer.collection, newMonster];
    updatedPlayer.totalTrashCollected += 1;
    updatedPlayer.xp += newMonster.xpValue;

    const levelInfo = calculateLevel(updatedPlayer.xp);
    updatedPlayer.level = levelInfo.level;
    updatedPlayer.xpToNextLevel = levelInfo.xpToNextLevel;

    const newBadges = checkBadges(updatedPlayer);
    updatedPlayer.badges = [...updatedPlayer.badges, ...newBadges];

    // Check for trash collection milestones and award coins
    for (const milestone of MILESTONES) {
      if (
        updatedPlayer.totalTrashCollected >= milestone.threshold &&
        !updatedPlayer.milestonesClaimed.includes(milestone.threshold)
      ) {
        updatedPlayer.coins += milestone.reward;
        updatedPlayer.milestonesClaimed.push(milestone.threshold);
      }
    }

    setPlayer(updatedPlayer);
    // Auto-save effect will handle persistence

    return newMonster;
  }, [player]);

  const tradeInMonsters = useCallback(async (monsterIds: string[]): Promise<TradeInReward> => {
    const monstersToTrade = player.collection.filter((m) => monsterIds.includes(m.id));
    if (monstersToTrade.length === 0) {
      throw new Error("No monsters selected for trade");
    }

    const reward = calculateTradeInReward(monstersToTrade);

    const updatedPlayer = { ...player };
    updatedPlayer.collection = updatedPlayer.collection.filter((m) => !monsterIds.includes(m.id));
    updatedPlayer.xp += reward.xpGain;
    updatedPlayer.coins += reward.coinsGain;

    const levelInfo = calculateLevel(updatedPlayer.xp);
    updatedPlayer.level = levelInfo.level;
    updatedPlayer.xpToNextLevel = levelInfo.xpToNextLevel;

    setPlayer(updatedPlayer);
    // Auto-save effect will handle persistence

    return reward;
  }, [player]);


  return (
    <GameContext.Provider
      value={{
        player,
        catchMonster,
        tradeInMonsters,
      }}
    >
      {children}
    </GameContext.Provider>
  );
}
