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
  const [player, setPlayer] = useState<PlayerProfile>(getDefaultPlayer());
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    loadGameState().then((p) => {
      setPlayer(p);
      setIsLoaded(true);
    });
  }, []);

  const refreshPlayer = useCallback(async () => {
    const p = await loadGameState();
    setPlayer(p);
  }, []);

  const markWelcomeAsSeen = useCallback(async () => {
    const updatedPlayer = { ...player, hasSeenWelcome: true };
    await saveGameState(updatedPlayer);
    setPlayer(updatedPlayer);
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

    // Check for UGC unlock
    const ugcMilestones = [10, 50, 100, 250, 500];
    for (const milestone of ugcMilestones) {
      if (updatedPlayer.totalTrashCollected === milestone && !updatedPlayer.ugcUnlocked) {
        updatedPlayer.ugcUnlocked = true;
        updatedPlayer.ugcMilestoneReached = milestone;
        break;
      }
    }

    await saveGameState(updatedPlayer);
    setPlayer(updatedPlayer);

    return newMonster;
  }, [player]);

  const tradeInMonster = useCallback(async (monsterId: string): Promise<TradeInReward> => {
    const monsterToTrade = player.collection.find((m) => m.id === monsterId);
    if (!monsterToTrade) {
      throw new Error("Monster not found");
    }

    const reward = calculateTradeInReward(monsterToTrade);

    const updatedPlayer = { ...player };
    updatedPlayer.collection = updatedPlayer.collection.filter((m) => m.id !== monsterId);
    updatedPlayer.xp += reward.xpGain;
    updatedPlayer.coins += reward.coinsGain;

    const levelInfo = calculateLevel(updatedPlayer.xp);
    updatedPlayer.level = levelInfo.level;
    updatedPlayer.xpToNextLevel = levelInfo.xpToNextLevel;

    await saveGameState(updatedPlayer);
    setPlayer(updatedPlayer);

    return reward;
  }, [player]);

  const checkUGCUnlock = useCallback(async (): Promise<boolean> => {
    return player.ugcUnlocked;
  }, [player]);

  const uploadCustomMonster = useCallback(async (monsterData: Omit<TrashMon, "id" | "caughtAt">, imageUri?: string): Promise<TrashMon> => {
    if (!player.ugcUnlocked) {
      throw new Error("UGC not unlocked yet");
    }

    let imageData = "";
    if (imageUri) {
      try {
        const response = await fetch(imageUri);
        const blob = await response.blob();
        const reader = new FileReader();
        imageData = await new Promise<string>((resolve, reject) => {
          reader.onloadend = () => resolve(reader.result as string);
          reader.onerror = reject;
          reader.readAsDataURL(blob);
        });
      } catch (error) {
        console.error("Failed to convert image to base64", error);
      }
    }

    const newMonster: TrashMon = {
      ...monsterData,
      id: `ugc-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
      caughtAt: new Date().toISOString(),
      imageData,
    };

    const updatedPlayer = { ...player };
    updatedPlayer.userGeneratedMonsters = [...updatedPlayer.userGeneratedMonsters, newMonster];

    await saveGameState(updatedPlayer);
    setPlayer(updatedPlayer);

    return newMonster;
  }, [player]);

  return (
    <GameContext.Provider
      value={{
        player,
        isLoaded,
        catchMonster,
        tradeInMonster,
        refreshPlayer,
        markWelcomeAsSeen,
        uploadCustomMonster,
        checkUGCUnlock,
      }}
    >
      {children}
    </GameContext.Provider>
  );
}
