import { describe, it, expect } from "vitest";
import { MONSTER_DATABASE, getMonsterByTrashType, rollRandomMonster, TrashType } from "../lib/game-store";

describe("Rusty removal", () => {
  it("should not have Rusty in MONSTER_DATABASE", () => {
    const rusty = MONSTER_DATABASE.find((m) => m.name === "Rusty");
    expect(rusty).toBeUndefined();
  });

  it("should not have rusty as any imageKey", () => {
    const rustyImage = MONSTER_DATABASE.find((m) => m.imageKey === "rusty");
    expect(rustyImage).toBeUndefined();
  });

  it("metal type should return Titanox, not Rusty", () => {
    const monster = getMonsterByTrashType("metal");
    expect(monster.name).toBe("Titanox");
    expect(monster.name).not.toBe("Rusty");
  });

  it("glass type should return Crunchy, not Rusty or Crystal", () => {
    const monster = getMonsterByTrashType("glass");
    expect(monster.name).toBe("Crunchy");
    expect(monster.name).not.toBe("Rusty");
    expect(monster.name).not.toBe("Crystal");
  });

  it("plastic type should return Plastico", () => {
    const monster = getMonsterByTrashType("plastic");
    expect(monster.name).toBe("Plastico");
  });

  it("toy type should return Toyzilla", () => {
    const monster = getMonsterByTrashType("toy");
    expect(monster.name).toBe("Toyzilla");
  });

  it("food type should return Gobbler", () => {
    const monster = getMonsterByTrashType("food");
    expect(monster.name).toBe("Gobbler");
  });

  it("all trash types should map to a valid monster", () => {
    const allTypes: TrashType[] = [
      "plastic", "metal", "paper", "glass", "organic",
      "electronic", "mixed", "medical", "food", "toy",
    ];
    for (const type of allTypes) {
      const monster = getMonsterByTrashType(type);
      expect(monster).toBeDefined();
      expect(monster.name).not.toBe("Rusty");
      expect(monster.imageKey).not.toBe("rusty");
    }
  });

  it("rollRandomMonster should never return Rusty", () => {
    for (let i = 0; i < 100; i++) {
      const monster = rollRandomMonster();
      expect(monster.name).not.toBe("Rusty");
      expect(monster.imageKey).not.toBe("rusty");
    }
  });
});
