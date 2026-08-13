import "../db/index.js";
import { ensureAdditiveColumns, getDbExec, runMigrations } from "@agent-native/core/db";
import * as schema from "../db/schema.js";
import { GAME_MIGRATIONS_TABLE, gameMigrations } from "../db/migrations.js";
import { starterMissions, starterWorld } from "../../shared/starter-content.js";

function isDrizzleTable(value: unknown): value is object {
  return !!value && typeof value === "object" && Object.getOwnPropertySymbols(value).some((symbol) => symbol.toString().includes("drizzle"));
}

const migrate = runMigrations(gameMigrations, { table: GAME_MIGRATIONS_TABLE });
const tables = Object.values(schema).filter(isDrizzleTable);

export default async (nitroApp: unknown): Promise<void> => {
  await migrate(nitroApp);
  await ensureAdditiveColumns({ db: getDbExec(), tables });
  const db = (await import("../db/index.js")).getDb();
  await db.insert(schema.worlds).values(starterWorld).onConflictDoNothing();
  for (const mission of starterMissions) {
    await db.insert(schema.missions).values({
      id: mission.id, worldId: mission.worldId, position: mission.position,
      title: mission.title, story: mission.story, competency: mission.competency, status: mission.status,
    }).onConflictDoNothing();
    for (const challenge of mission.challenges) {
      await db.insert(schema.challenges).values({
        id: challenge.id, missionId: challenge.missionId, position: challenge.position,
        type: challenge.type, prompt: challenge.prompt, competency: challenge.competency,
        difficulty: challenge.difficulty,
        optionsJson: challenge.options ? JSON.stringify(challenge.options) : null,
        stepsJson: challenge.steps ? JSON.stringify(challenge.steps) : null,
        answerJson: JSON.stringify(challenge.answer), hintsJson: JSON.stringify(challenge.offlineHints),
      }).onConflictDoNothing();
    }
  }
};
