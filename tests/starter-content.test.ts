import { describe, expect, it } from "bun:test";
import { challengeDefinitionSchema } from "../shared/learning-engine";
import { starterMissions } from "../shared/starter-content";

describe("starter content", () => {
  it("contains ten draft missions and eighty valid challenges", () => {
    expect(starterMissions).toHaveLength(10);
    expect(starterMissions.flatMap((mission) => mission.challenges)).toHaveLength(80);
    for (const mission of starterMissions) {
      expect(mission.status).toBe("draft");
      for (const challenge of mission.challenges) {
        expect(challengeDefinitionSchema.safeParse(challenge).success).toBe(true);
        expect(challenge.offlineHints).toHaveLength(3);
      }
    }
  });

  it("uses genuine linear inequality content in the second pilot mission", () => {
    const mission = starterMissions[1];
    expect(mission.competency).toBe("pertidaksamaan-linear");
    expect(mission.challenges).toHaveLength(8);
    expect(mission.challenges.every((challenge) => challenge.competency === "pertidaksamaan-linear")).toBe(true);
    expect(mission.challenges.some((challenge) => challenge.prompt.includes("-2x < 8"))).toBe(true);
    expect(mission.challenges.some((challenge) => challenge.prompt.includes("paling banyak"))).toBe(true);
  });
});
