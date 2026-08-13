import { expect, test } from "bun:test";
import { levelForXp, rewardsForXp } from "../shared/rewards";

test("XP unlocks cosmetics without affecting assessment", () => {
  expect(levelForXp(600)).toBe(4);
  expect(rewardsForXp(600).map((reward) => reward.id)).toEqual(["visor-cyan", "jacket-vector", "drone-axis"]);
});
