import { describe, it, expect } from "vitest";
import {
  calculateLevel,
  rollRandomMonster,
  checkBadges,
  getDefaultPlayer,
  MONSTER_DATABASE,
  RARITY_CONFIG,
  TYPE_CONFIG,
  BADGE_INFO,
  type PlayerProfile,
  type TrashMon,
} from "../lib/game-store";

describe("calculateLevel", () => {
  it("returns level 1 for 0 XP", () => {
    const result = calculateLevel(0);
    expect(result.level).toBe(1);
    expect(result.xpInLevel).toBe(0);
    expect(result.xpToNextLevel).toBe(100);
  });

  it("returns level 1 for 99 XP", () => {
    const result = calculateLevel(99);
    expect(result.level).toBe(1);
    expect(result.xpInLevel).toBe(99);
  });

  it("returns level 2 for 100 XP", () => {
    const result = calculateLevel(100);
    expect(result.level).toBe(2);
    expect(result.xpInLevel).toBe(0);
  });

  it("increases XP needed per level", () => {
    const level2 = calculateLevel(100);
    const level3 = calculateLevel(100 + level2.xpToNextLevel);
    expect(level3.level).toBe(3);
    expect(level3.xpToNextLevel).toBeGreaterThan(level2.xpToNextLevel);
  });
});

describe("rollRandomMonster", () => {
  it("returns a valid monster from the database", () => {
    const monster = rollRandomMonster();
    expect(monster).toBeDefined();
    expect(monster.name).toBeTruthy();
    expect(monster.type).toBeTruthy();
    expect(monster.rarity).toBeTruthy();
    expect(monster.xpValue).toBeGreaterThan(0);
    expect(monster.imageKey).toBeTruthy();
  });

  it("returns monsters with valid rarity", () => {
    for (let i = 0; i < 50; i++) {
      const monster = rollRandomMonster();
      expect(Object.keys(RARITY_CONFIG)).toContain(monster.rarity);
    }
  });

  it("returns monsters with valid type", () => {
    for (let i = 0; i < 50; i++) {
      const monster = rollRandomMonster();
      expect(Object.keys(TYPE_CONFIG)).toContain(monster.type);
    }
  });
});

describe("checkBadges", () => {
  it("awards first_catch badge after 1 trash collected", () => {
    const player: PlayerProfile = {
      ...getDefaultPlayer(),
      totalTrashCollected: 1,
      collection: [],
      badges: [],
    };
    const newBadges = checkBadges(player);
    expect(newBadges).toContain("first_catch");
  });

  it("awards trash_hunter badge after 5 trash collected", () => {
    const player: PlayerProfile = {
      ...getDefaultPlayer(),
      totalTrashCollected: 5,
      collection: [],
      badges: ["first_catch"],
    };
    const newBadges = checkBadges(player);
    expect(newBadges).toContain("trash_hunter");
  });

  it("does not award duplicate badges", () => {
    const player: PlayerProfile = {
      ...getDefaultPlayer(),
      totalTrashCollected: 5,
      collection: [],
      badges: ["first_catch", "trash_hunter"],
    };
    const newBadges = checkBadges(player);
    expect(newBadges).not.toContain("first_catch");
    expect(newBadges).not.toContain("trash_hunter");
  });

  it("awards rare_collector badge when collection has a rare monster", () => {
    const rareMonster: TrashMon = {
      id: "test-1",
      name: "Rusty",
      type: "metal",
      rarity: "rare",
      description: "Test",
      imageKey: "rusty",
      caughtAt: new Date().toISOString(),
      xpValue: 50,
    };
    const player: PlayerProfile = {
      ...getDefaultPlayer(),
      totalTrashCollected: 1,
      collection: [rareMonster],
      badges: ["first_catch"],
    };
    const newBadges = checkBadges(player);
    expect(newBadges).toContain("rare_collector");
  });
});

describe("MONSTER_DATABASE", () => {
  it("has at least 5 monsters", () => {
    expect(MONSTER_DATABASE.length).toBeGreaterThanOrEqual(5);
  });

  it("each monster has required fields", () => {
    for (const monster of MONSTER_DATABASE) {
      expect(monster.name).toBeTruthy();
      expect(monster.type).toBeTruthy();
      expect(monster.rarity).toBeTruthy();
      expect(monster.description).toBeTruthy();
      expect(monster.imageKey).toBeTruthy();
      expect(monster.xpValue).toBeGreaterThan(0);
    }
  });

  it("rarity chances sum to 1.0", () => {
    const totalChance = Object.values(RARITY_CONFIG).reduce(
      (sum, config) => sum + config.chance,
      0
    );
    expect(totalChance).toBeCloseTo(1.0, 5);
  });
});

describe("getDefaultPlayer", () => {
  it("returns a valid default player", () => {
    const player = getDefaultPlayer();
    expect(player.name).toBe("TrashMon Trainer");
    expect(player.level).toBe(1);
    expect(player.xp).toBe(0);
    expect(player.totalTrashCollected).toBe(0);
    expect(player.collection).toEqual([]);
    expect(player.badges).toEqual([]);
  });
});
