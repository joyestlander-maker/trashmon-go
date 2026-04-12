import { describe, expect, it } from "vitest";
import { calculateTradeInReward, MONSTER_DATABASE } from "../lib/game-store";

describe("Trade/Submit Functionality", () => {
  describe("Trade Reward Calculation", () => {
    it("should calculate correct XP reward for common monster", () => {
      const commonMonster = MONSTER_DATABASE.find((m) => m.rarity === "common");
      expect(commonMonster).toBeDefined();
      if (commonMonster) {
        const reward = calculateTradeInReward([commonMonster as any]);
        expect(reward.xpGain).toBe(commonMonster.xpValue * 2);
      }
    });

    it("should calculate correct coin reward for common monster", () => {
      const commonMonster = MONSTER_DATABASE.find((m) => m.rarity === "common");
      expect(commonMonster).toBeDefined();
      if (commonMonster) {
        const reward = calculateTradeInReward([commonMonster as any]);
        expect(reward.coinsGain).toBe(10 + 5); // 10 base + 5 for common
      }
    });

    it("should calculate correct coin reward for rare monster", () => {
      const rareMonster = MONSTER_DATABASE.find((m) => m.rarity === "rare");
      expect(rareMonster).toBeDefined();
      if (rareMonster) {
        const reward = calculateTradeInReward([rareMonster as any]);
        expect(reward.coinsGain).toBe(10 + 25); // 10 base + 25 for rare
      }
    });

    it("should calculate correct coin reward for legendary monster", () => {
      const legendaryMonster = MONSTER_DATABASE.find((m) => m.rarity === "legendary");
      expect(legendaryMonster).toBeDefined();
      if (legendaryMonster) {
        const reward = calculateTradeInReward([legendaryMonster as any]);
        expect(reward.coinsGain).toBe(10 + 50); // 10 base + 50 for legendary
      }
    });

    it("should calculate rewards for multiple monsters", () => {
      const monsters = MONSTER_DATABASE.slice(0, 3) as any[];
      const reward = calculateTradeInReward(monsters);

      const expectedXp = monsters.reduce((sum, m) => sum + m.xpValue * 2, 0);
      const expectedCoins = monsters.reduce((sum, m) => {
        const baseCoins = 10;
        const rarityBonus =
          m.rarity === "legendary" ? 50 : m.rarity === "rare" ? 25 : m.rarity === "uncommon" ? 15 : 5;
        return sum + baseCoins + rarityBonus;
      }, 0);

      expect(reward.xpGain).toBe(expectedXp);
      expect(reward.coinsGain).toBe(expectedCoins);
    });

    it("should return positive rewards", () => {
      const monster = MONSTER_DATABASE[0] as any;
      const reward = calculateTradeInReward([monster]);
      expect(reward.xpGain).toBeGreaterThan(0);
      expect(reward.coinsGain).toBeGreaterThan(0);
    });

    it("should handle empty array", () => {
      const reward = calculateTradeInReward([]);
      expect(reward.xpGain).toBe(0);
      expect(reward.coinsGain).toBe(0);
    });
  });

  describe("Trade Reward Structure", () => {
    it("should return object with xpGain and coinsGain properties", () => {
      const monster = MONSTER_DATABASE[0] as any;
      const reward = calculateTradeInReward([monster]);
      expect(reward).toHaveProperty("xpGain");
      expect(reward).toHaveProperty("coinsGain");
    });

    it("should have numeric values for rewards", () => {
      const monster = MONSTER_DATABASE[0] as any;
      const reward = calculateTradeInReward([monster]);
      expect(typeof reward.xpGain).toBe("number");
      expect(typeof reward.coinsGain).toBe("number");
    });

    it("should not have NaN values", () => {
      const monster = MONSTER_DATABASE[0] as any;
      const reward = calculateTradeInReward([monster]);
      expect(isNaN(reward.xpGain)).toBe(false);
      expect(isNaN(reward.coinsGain)).toBe(false);
    });
  });

  describe("Rarity-based Rewards", () => {
    it("should give more coins for rarer monsters", () => {
      const commonMonster = MONSTER_DATABASE.find((m) => m.rarity === "common") as any;
      const rareMonster = MONSTER_DATABASE.find((m) => m.rarity === "rare") as any;
      const legendaryMonster = MONSTER_DATABASE.find((m) => m.rarity === "legendary") as any;

      const commonReward = calculateTradeInReward([commonMonster]);
      const rareReward = calculateTradeInReward([rareMonster]);
      const legendaryReward = calculateTradeInReward([legendaryMonster]);

      expect(rareReward.coinsGain).toBeGreaterThan(commonReward.coinsGain);
      expect(legendaryReward.coinsGain).toBeGreaterThan(rareReward.coinsGain);
    });

    it("should give more XP for rarer monsters", () => {
      const commonMonster = MONSTER_DATABASE.find((m) => m.rarity === "common") as any;
      const rareMonster = MONSTER_DATABASE.find((m) => m.rarity === "rare") as any;

      const commonReward = calculateTradeInReward([commonMonster]);
      const rareReward = calculateTradeInReward([rareMonster]);

      expect(rareReward.xpGain).toBeGreaterThan(commonReward.xpGain);
    });
  });
});
