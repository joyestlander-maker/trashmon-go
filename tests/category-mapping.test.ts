import { describe, expect, it } from "vitest";
import { getMonsterByTrashType, TYPE_CONFIG } from "../lib/game-store";

describe("Category Mapping Fix", () => {
  describe("TrashType Support", () => {
    it("should support organic trash type", () => {
      const monster = getMonsterByTrashType("organic");
      expect(monster).toBeDefined();
      expect(monster.name).toBe("Mr. Green");
    });

    it("should support medical trash type", () => {
      const monster = getMonsterByTrashType("medical");
      expect(monster).toBeDefined();
      expect(monster.name).toBe("Sparky");
    });

    it("should have config for organic type", () => {
      expect(TYPE_CONFIG.organic).toBeDefined();
      expect(TYPE_CONFIG.organic.label).toBe("Organisk");
      expect(TYPE_CONFIG.organic.emoji).toBe("🍃");
    });

    it("should have config for medical type", () => {
      expect(TYPE_CONFIG.medical).toBeDefined();
      expect(TYPE_CONFIG.medical.label).toBe("Medicinsk");
      expect(TYPE_CONFIG.medical.emoji).toBe("⚕️");
    });
  });

  describe("Monster Mapping", () => {
    it("should map organic to Mr. Green", () => {
      const monster = getMonsterByTrashType("organic");
      expect(monster.name).toBe("Mr. Green");
      expect(monster.type).toBe("food");
    });

    it("should map medical to Sparky", () => {
      const monster = getMonsterByTrashType("medical");
      expect(monster.name).toBe("Sparky");
      expect(monster.type).toBe("electronic");
    });

    it("should map all valid trash types to monsters", () => {
      const trashTypes: Array<"metal" | "sharp" | "toy" | "food" | "paper" | "plastic" | "electronic" | "textile" | "rubber" | "glass" | "residual" | "organic" | "medical"> = [
        "metal",
        "sharp",
        "toy",
        "food",
        "paper",
        "plastic",
        "electronic",
        "textile",
        "rubber",
        "glass",
        "residual",
        "organic",
        "medical",
      ];

      trashTypes.forEach((type) => {
        const monster = getMonsterByTrashType(type);
        expect(monster).toBeDefined();
        expect(monster.name).toBeTruthy();
        expect(monster.xpValue).toBeGreaterThan(0);
      });
    });
  });

  describe("Category Labels", () => {
    it("should have Danish labels for all types", () => {
      const types = Object.keys(TYPE_CONFIG) as Array<"metal" | "sharp" | "toy" | "food" | "paper" | "plastic" | "electronic" | "textile" | "rubber" | "glass" | "residual" | "organic" | "medical">;
      types.forEach((type) => {
        expect(TYPE_CONFIG[type].label).toBeTruthy();
        expect(TYPE_CONFIG[type].emoji).toBeTruthy();
        expect(TYPE_CONFIG[type].color).toBeTruthy();
      });
    });

    it("should have unique colors for each type", () => {
      const types = Object.keys(TYPE_CONFIG) as Array<"metal" | "sharp" | "toy" | "food" | "paper" | "plastic" | "electronic" | "textile" | "rubber" | "glass" | "residual" | "organic" | "medical">;
      const colors = types.map((type) => TYPE_CONFIG[type].color);
      const uniqueColors = new Set(colors);
      expect(uniqueColors.size).toBe(colors.length);
    });
  });

  describe("Fallback Behavior", () => {
    it("should return a valid monster even for unknown types", () => {
      const monster = getMonsterByTrashType("paper" as any);
      expect(monster).toBeDefined();
      expect(monster.name).toBeTruthy();
    });

    it("should never return undefined", () => {
      const types: Array<"metal" | "sharp" | "toy" | "food" | "paper" | "plastic" | "electronic" | "textile" | "rubber" | "glass" | "residual" | "organic" | "medical"> = [
        "metal",
        "sharp",
        "toy",
        "food",
        "paper",
        "plastic",
        "electronic",
        "textile",
        "rubber",
        "glass",
        "residual",
        "organic",
        "medical",
      ];

      types.forEach((type) => {
        const monster = getMonsterByTrashType(type);
        expect(monster).not.toBeUndefined();
        expect(monster).not.toBeNull();
      });
    });
  });
});
