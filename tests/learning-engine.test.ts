import { describe, expect, it } from "bun:test";
import { resolveAttempt } from "../shared/learning-engine";

describe("learning engine", () => {
  it("rewards a correct algebra answer without hints", () => {
    const result = resolveAttempt({
      challenge: {
        id: "linear-1",
        type: "algebra_input",
        competency: "persamaan-linear",
        difficulty: 2,
        answer: { kind: "number", value: 4, tolerance: 0.001 },
      },
      submittedAnswer: "4",
      currentMastery: 40,
      attemptNumber: 1,
      hintsUsed: 0,
    });

    expect(result.correct).toBe(true);
    expect(result.xpAwarded).toBe(30);
    expect(result.starsAwarded).toBe(3);
    expect(result.nextMastery).toBeGreaterThan(40);
  });
});
