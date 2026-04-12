import { describe, expect, it } from "vitest";
import { MILESTONES, RARITY_MILESTONES, LEVEL_MILESTONES, BADGE_MILESTONES } from "../lib/game-store";

describe("Diverse Milestone System", () => {
  describe("Collection Milestones", () => {
    it("should have 8 collection milestones", () => {
      expect(MILESTONES).toHaveLength(8);
    });

    it("should have thresholds from 1 to 1000", () => {
      const thresholds = MILESTONES.map((m) => m.threshold);
      expect(thresholds).toEqual([1, 10, 25, 50, 100, 250, 500, 1000]);
    });

    it("should have increasing rewards", () => {
      for (let i = 0; i < MILESTONES.length - 1; i++) {
        expect(MILESTONES[i]!.reward).toBeLessThan(MILESTONES[i + 1]!.reward);
      }
    });
  });

  describe("Rarity Milestones", () => {
    it("should have 5 rarity milestones", () => {
      expect(RARITY_MILESTONES).toHaveLength(5);
    });

    it("should track rare and legendary rarities", () => {
      const rarities = RARITY_MILESTONES.map((m) => m.rarity);
      expect(rarities).toContain("rare");
      expect(rarities).toContain("legendary");
    });

    it("should have rewards for rare milestones", () => {
      const rareMilestones = RARITY_MILESTONES.filter((m) => m.rarity === "rare");
      expect(rareMilestones.length).toBeGreaterThan(0);
      rareMilestones.forEach((m) => {
        expect(m.reward).toBeGreaterThan(0);
      });
    });

    it("should have rewards for legendary milestones", () => {
      const legendaryMilestones = RARITY_MILESTONES.filter((m) => m.rarity === "legendary");
      expect(legendaryMilestones.length).toBeGreaterThan(0);
      legendaryMilestones.forEach((m) => {
        expect(m.reward).toBeGreaterThan(0);
      });
    });

    it("should have higher rewards for legendary than rare", () => {
      const rareReward = RARITY_MILESTONES.find((m) => m.rarity === "rare" && m.threshold === 1)?.reward || 0;
      const legendaryReward = RARITY_MILESTONES.find((m) => m.rarity === "legendary" && m.threshold === 1)?.reward || 0;
      expect(legendaryReward).toBeGreaterThan(rareReward);
    });
  });

  describe("Level Milestones", () => {
    it("should have 4 level milestones", () => {
      expect(LEVEL_MILESTONES).toHaveLength(4);
    });

    it("should have thresholds 5, 10, 15, 20", () => {
      const thresholds = LEVEL_MILESTONES.map((m) => m.threshold);
      expect(thresholds).toEqual([5, 10, 15, 20]);
    });

    it("should have increasing rewards", () => {
      for (let i = 0; i < LEVEL_MILESTONES.length - 1; i++) {
        expect(LEVEL_MILESTONES[i]!.reward).toBeLessThan(LEVEL_MILESTONES[i + 1]!.reward);
      }
    });

    it("should mention level in labels", () => {
      LEVEL_MILESTONES.forEach((m) => {
        expect(m.label).toContain("Level");
      });
    });
  });

  describe("Badge Milestones", () => {
    it("should have 2 badge milestones", () => {
      expect(BADGE_MILESTONES).toHaveLength(2);
    });

    it("should have thresholds 1 and 3", () => {
      const thresholds = BADGE_MILESTONES.map((m) => m.threshold);
      expect(thresholds).toEqual([1, 3]);
    });

    it("should have rewards for each milestone", () => {
      BADGE_MILESTONES.forEach((m) => {
        expect(m.reward).toBeGreaterThan(0);
      });
    });

    it("should mention badge in labels", () => {
      BADGE_MILESTONES.forEach((m) => {
        expect(m.label).toContain("badge");
      });
    });
  });

  describe("Milestone Diversity", () => {
    it("should have multiple milestone types", () => {
      const types = [MILESTONES, RARITY_MILESTONES, LEVEL_MILESTONES, BADGE_MILESTONES];
      expect(types.length).toBe(4);
    });

    it("should have total of 19 milestones across all types", () => {
      const total = MILESTONES.length + RARITY_MILESTONES.length + LEVEL_MILESTONES.length + BADGE_MILESTONES.length;
      expect(total).toBe(19);
    });

    it("should have meaningful rewards for all milestones", () => {
      const allMilestones = [
        ...MILESTONES,
        ...RARITY_MILESTONES,
        ...LEVEL_MILESTONES,
        ...BADGE_MILESTONES,
      ];
      allMilestones.forEach((m) => {
        expect(m.reward).toBeGreaterThan(0);
        expect(m.label).toBeTruthy();
      });
    });

    it("should have unique labels within each type", () => {
      const checkUnique = (milestones: any[]) => {
        const labels = milestones.map((m) => m.label);
        const uniqueLabels = new Set(labels);
        expect(uniqueLabels.size).toBe(labels.length);
      };

      checkUnique(MILESTONES);
      checkUnique(RARITY_MILESTONES);
      checkUnique(LEVEL_MILESTONES);
      checkUnique(BADGE_MILESTONES);
    });
  });

  describe("Reward Progression", () => {
    it("should have reasonable reward scaling for collection milestones", () => {
      const firstReward = MILESTONES[0]!.reward;
      const lastReward = MILESTONES[MILESTONES.length - 1]!.reward;
      expect(lastReward).toBeGreaterThan(firstReward * 10);
    });

    it("should have meaningful rewards for rare milestones", () => {
      const rareRewards = RARITY_MILESTONES.filter((m) => m.rarity === "rare").map((m) => m.reward);
      expect(Math.max(...rareRewards)).toBeGreaterThan(100);
    });

    it("should have significant rewards for legendary milestones", () => {
      const legendaryRewards = RARITY_MILESTONES.filter((m) => m.rarity === "legendary").map((m) => m.reward);
      expect(Math.max(...legendaryRewards)).toBeGreaterThan(200);
    });

    it("should have substantial rewards for high level milestones", () => {
      const level20Reward = LEVEL_MILESTONES.find((m) => m.threshold === 20)?.reward || 0;
      expect(level20Reward).toBeGreaterThan(1000);
    });
  });
});
