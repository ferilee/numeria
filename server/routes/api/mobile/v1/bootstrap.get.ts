import { asc, eq, inArray } from "drizzle-orm";
import { defineEventHandler } from "h3";
import { requireDeviceSession } from "../../../../auth/device-session.js";
import { getDb, schema } from "../../../../db/index.js";

function parseJson<T>(value: string | null): T | undefined {
  return value ? JSON.parse(value) as T : undefined;
}

export default defineEventHandler(async (event) => {
  const session = await requireDeviceSession(event);
  const db = getDb();
  const publishedMissions = await db.select().from(schema.missions)
    .where(eq(schema.missions.status, "published")).orderBy(asc(schema.missions.position));
  const missionIds = publishedMissions.map((mission) => mission.id);
  const challengeRows = missionIds.length
    ? await db.select().from(schema.challenges).where(inArray(schema.challenges.missionId, missionIds)).orderBy(asc(schema.challenges.position))
    : [];
  const progress = await db.select().from(schema.missionProgress).where(eq(schema.missionProgress.studentId, session.studentId));
  const mastery = await db.select().from(schema.mastery).where(eq(schema.mastery.studentId, session.studentId));

  return {
    version: 1,
    student: { id: session.studentId, displayName: session.displayName },
    world: { id: "kota-aljabar", title: "Kota Aljabar" },
    missions: publishedMissions.map((mission) => ({
      ...mission,
      challenges: challengeRows.filter((challenge) => challenge.missionId === mission.id).map((challenge) => ({
        id: challenge.id,
        missionId: challenge.missionId,
        position: challenge.position,
        type: challenge.type,
        prompt: challenge.prompt,
        competency: challenge.competency,
        difficulty: challenge.difficulty,
        options: parseJson(challenge.optionsJson),
        steps: parseJson(challenge.stepsJson),
        offlineHints: parseJson(challenge.hintsJson),
        evaluation: parseJson(challenge.answerJson),
      })),
    })),
    progress,
    mastery,
    syncedAt: Date.now(),
  };
});
