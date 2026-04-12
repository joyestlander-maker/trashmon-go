import { describe, expect, it, beforeEach, afterEach, vi } from "vitest";
import {
  loadGameState,
  saveGameState,
  getDefaultPlayer,
  type PlayerProfile,
} from "../lib/game-store";

// Mock localStorage for Node.js environment
const localStorageMock = (() => {
  let store: Record<string, string> = {};

  return {
    getItem: (key: string) => store[key] || null,
    setItem: (key: string, value: string) => {
      store[key] = value.toString();
    },
    removeItem: (key: string) => {
      delete store[key];
    },
    clear: () => {
      store = {};
    },
  };
})();

// Set up global localStorage mock before importing game-store
if (typeof global !== "undefined" && !global.localStorage) {
  (global as any).localStorage = localStorageMock;
}

describe("Profile Persistence", () => {
  beforeEach(() => {
    localStorageMock.clear();
  });

  afterEach(() => {
    localStorageMock.clear();
  });

  it("should save and load player profile from localStorage", () => {
    const player = getDefaultPlayer();
    player.name = "Test Player";
    player.level = 5;
    player.xp = 500;
    player.coins = 100;

    // Save the player
    saveGameState(player);

    // Load the player
    const loaded = loadGameState();

    expect(loaded.name).toBe("Test Player");
    expect(loaded.level).toBe(5);
    expect(loaded.xp).toBe(500);
    expect(loaded.coins).toBe(100);
  });

  it("should return default player if no saved state exists", () => {
    const loaded = loadGameState();
    const defaultPlayer = getDefaultPlayer();

    expect(loaded.name).toBe(defaultPlayer.name);
    expect(loaded.level).toBe(defaultPlayer.level);
    expect(loaded.xp).toBe(defaultPlayer.xp);
  });

  it("should persist collection of caught monsters", () => {
    const player = getDefaultPlayer();
    player.collection = [
      {
        id: "mon-1",
        name: "Titanox",
        type: "metal",
        rarity: "legendary",
        description: "Metal king",
        imageKey: "titanox",
        caughtAt: new Date().toISOString(),
        xpValue: 100,
      },
      {
        id: "mon-2",
        name: "Mr. Green",
        type: "food",
        rarity: "uncommon",
        description: "Food waste monster",
        imageKey: "mrgreen",
        caughtAt: new Date().toISOString(),
        xpValue: 35,
      },
    ];
    player.totalTrashCollected = 2;

    saveGameState(player);
    const loaded = loadGameState();

    expect(loaded.collection).toHaveLength(2);
    expect(loaded.collection[0]?.name).toBe("Titanox");
    expect(loaded.collection[1]?.name).toBe("Mr. Green");
    expect(loaded.totalTrashCollected).toBe(2);
  });

  it("should persist milestones claimed", () => {
    const player = getDefaultPlayer();
    player.milestonesClaimed = [100, 250, 500];
    player.coins = 300;

    saveGameState(player);
    const loaded = loadGameState();

    expect(loaded.milestonesClaimed).toEqual([100, 250, 500]);
    expect(loaded.coins).toBe(300);
  });

  it("should persist badges earned", () => {
    const player = getDefaultPlayer();
    player.badges = ["master-collector", "level-10"];

    saveGameState(player);
    const loaded = loadGameState();

    expect(loaded.badges).toEqual(["master-collector", "level-10"]);
  });

  it("should persist UGC unlock status", () => {
    const player = getDefaultPlayer();
    player.ugcUnlocked = true;
    player.ugcMilestoneReached = 10;

    saveGameState(player);
    const loaded = loadGameState();

    expect(loaded.ugcUnlocked).toBe(true);
    expect(loaded.ugcMilestoneReached).toBe(10);
  });

  it("should persist user-generated monsters", () => {
    const player = getDefaultPlayer();
    player.userGeneratedMonsters = [
      {
        id: "ugc-1",
        name: "Custom Monster",
        type: "plastic",
        rarity: "rare",
        description: "My custom monster",
        imageKey: "custom",
        caughtAt: new Date().toISOString(),
        xpValue: 50,
        imageData: "data:image/png;base64,iVBORw0KGgo=",
      },
    ];

    saveGameState(player);
    const loaded = loadGameState();

    expect(loaded.userGeneratedMonsters).toHaveLength(1);
    expect(loaded.userGeneratedMonsters[0]?.name).toBe("Custom Monster");
    expect(loaded.userGeneratedMonsters[0]?.imageData).toContain("data:image");
  });

  it("should rebuild collectedTypes from collection on load", () => {
    const player = getDefaultPlayer();
    player.collection = [
      {
        id: "mon-1",
        name: "Titanox",
        type: "metal",
        rarity: "legendary",
        description: "Metal king",
        imageKey: "titanox",
        caughtAt: new Date().toISOString(),
        xpValue: 100,
      },
      {
        id: "mon-2",
        name: "Mr. Green",
        type: "food",
        rarity: "uncommon",
        description: "Food waste monster",
        imageKey: "mrgreen",
        caughtAt: new Date().toISOString(),
        xpValue: 35,
      },
    ];

    saveGameState(player);
    const loaded = loadGameState();

    expect(loaded.collectedTypes.size).toBe(2);
    expect(loaded.collectedTypes.has("metal")).toBe(true);
    expect(loaded.collectedTypes.has("food")).toBe(true);
  });

  it("should handle multiple save/load cycles without data loss", () => {
    const player = getDefaultPlayer();
    player.name = "Persistent Player";
    player.level = 10;
    player.coins = 500;
    player.collection = [
      {
        id: "mon-1",
        name: "Titanox",
        type: "metal",
        rarity: "legendary",
        description: "Metal king",
        imageKey: "titanox",
        caughtAt: new Date().toISOString(),
        xpValue: 100,
      },
    ];

    // First save/load cycle
    saveGameState(player);
    let loaded = loadGameState();
    expect(loaded.name).toBe("Persistent Player");
    expect(loaded.level).toBe(10);

    // Modify and save again
    loaded.coins = 750;
    loaded.level = 15;
    saveGameState(loaded);

    // Second load
    loaded = loadGameState();
    expect(loaded.name).toBe("Persistent Player");
    expect(loaded.level).toBe(15);
    expect(loaded.coins).toBe(750);
    expect(loaded.collection).toHaveLength(1);
  });

  it("should preserve hasSeenWelcome flag", () => {
    const player = getDefaultPlayer();
    player.hasSeenWelcome = true;

    saveGameState(player);
    const loaded = loadGameState();

    expect(loaded.hasSeenWelcome).toBe(true);
  });
});
