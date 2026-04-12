import { describe, expect, it } from "vitest";
import { MILESTONES } from "../lib/game-store";

describe("Milestones System", () => {
  it("should have 8 milestones defined", () => {
    expect(MILESTONES).toHaveLength(8);
  });

  it("should have correct milestone thresholds", () => {
    const thresholds = MILESTONES.map((m) => m.threshold);
    expect(thresholds).toEqual([1, 10, 25, 50, 100, 250, 500, 1000]);
  });

  it("should have correct milestone rewards", () => {
    const rewards = MILESTONES.map((m) => m.reward);
    expect(rewards).toEqual([50, 150, 300, 400, 500, 1500, 3000, 6000]);
  });

  it("should have milestone labels in Danish", () => {
    const labels = MILESTONES.map((m) => m.label);
    // First label is special, others contain "stk skrald"
    expect(labels[0]).toContain("TrashMon");
    for (let i = 1; i < labels.length; i++) {
      expect(labels[i]).toContain("stk skrald");
    }
  });

  it("should calculate progress correctly for partial completion", () => {
    const milestone = MILESTONES[4]!; // 100 threshold
    const collected = 50;
    const progress = Math.min(collected / milestone.threshold, 1);
    expect(progress).toBe(0.5);
  });

  it("should calculate progress correctly for full completion", () => {
    const milestone = MILESTONES[3]!; // 100 threshold
    const collected = 100;
    const progress = Math.min(collected / milestone.threshold, 1);
    expect(progress).toBe(1);
  });

  it("should calculate progress correctly for over-completion", () => {
    const milestone = MILESTONES[3]!; // 100 threshold
    const collected = 150;
    const progress = Math.min(collected / milestone.threshold, 1);
    expect(progress).toBe(1);
  });

  it("should identify unlocked milestones correctly", () => {
    const collected = 250;
    const unlockedCount = MILESTONES.filter((m) => collected >= m.threshold).length;
    expect(unlockedCount).toBe(6); // 1, 10, 25, 50, 100, 250 are unlocked
  });

  it("should identify locked milestones correctly", () => {
    const collected = 250;
    const lockedCount = MILESTONES.filter((m) => collected < m.threshold).length;
    expect(lockedCount).toBe(2); // 500, 1000 are locked
  });

  it("should calculate total reward for all milestones", () => {
    const totalReward = MILESTONES.reduce((sum, m) => sum + m.reward, 0);
    expect(totalReward).toBe(50 + 150 + 300 + 400 + 500 + 1500 + 3000 + 6000);
    expect(totalReward).toBe(11900);
  });

  it("should handle zero collected items", () => {
    const collected = 0;
    const unlockedCount = MILESTONES.filter((m) => collected >= m.threshold).length;
    expect(unlockedCount).toBe(0);
  });

  it("should handle all milestones unlocked", () => {
    const collected = 1000;
    const unlockedCount = MILESTONES.filter((m) => collected >= m.threshold).length;
    expect(unlockedCount).toBe(8);
  });

  it("should have milestones in ascending order", () => {
    for (let i = 0; i < MILESTONES.length - 1; i++) {
      expect(MILESTONES[i]!.threshold).toBeLessThan(MILESTONES[i + 1]!.threshold);
    }
  });

  it("should have rewards increasing with thresholds", () => {
    for (let i = 0; i < MILESTONES.length - 1; i++) {
      expect(MILESTONES[i]!.reward).toBeLessThan(MILESTONES[i + 1]!.reward);
    }
  });
});
