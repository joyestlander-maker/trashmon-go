import { describe, it, expect } from "vitest";
import { MONSTER_DATABASE, getMonsterByTrashType } from "../lib/game-store";

describe("Mr. Green monster", () => {
  it("should have Mr. Green in MONSTER_DATABASE", () => {
    const mrgreen = MONSTER_DATABASE.find((m) => m.name === "Mr. Green");
    expect(mrgreen).toBeDefined();
    expect(mrgreen!.type).toBe("organic");
    expect(mrgreen!.imageKey).toBe("mrgreen");
  });

  it("should not have Mossy in MONSTER_DATABASE", () => {
    const mossy = MONSTER_DATABASE.find((m) => m.name === "Mossy");
    expect(mossy).toBeUndefined();
  });

  it("organic type should return Mr. Green", () => {
    const monster = getMonsterByTrashType("organic");
    expect(monster.name).toBe("Mr. Green");
    expect(monster.imageKey).toBe("mrgreen");
  });
});
