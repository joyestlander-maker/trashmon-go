import React, { useCallback, useEffect, useState } from "react";
import {
  GameContext,
  type PlayerProfile,
  type TrashMon,
  type TrashType,
  getDefaultPlayer,
  loadGameState,
  saveGameState,
  rollRandomMonster,
  getMonsterByTrashType,
  calculateLevel,
  checkBadges,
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

    await saveGameState(updatedPlayer);
    setPlayer(updatedPlayer);

    return newMonster;
  }, [player]);

  return (
    <GameContext.Provider value={{ player, isLoaded, catchMonster, refreshPlayer, markWelcomeAsSeen }}>
      {children}
    </GameContext.Provider>
  );
}
