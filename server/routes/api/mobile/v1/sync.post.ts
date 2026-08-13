import { and, eq } from "drizzle-orm";
import { createError, defineEventHandler, readBody } from "h3";
import { resolveAttempt, type ChallengeDefinition } from "../../../../../shared/learning-engine.js";
import { syncEventsSchema } from "../../../../../shared/mobile-contract.js";
import { requireDeviceSession } from "../../../../auth/device-session.js";
import { getDb, schema } from "../../../../db/index.js";

export default defineEventHandler(async (event) => {
  const session = await requireDeviceSession(event);
  const input = syncEventsSchema.parse(await readBody(event));
  const db = getDb();
  const acknowledgements: Array<{ eventId: string; duplicate: boolean; resolution?: unknown }> = [];

  for (const item of input.events) {
    const [known] = await db.select({ id: schema.learningEvents.id }).from(schema.learningEvents)
      .where(eq(schema.learningEvents.id, item.id)).limit(1);
    if (known) {
      const [attempt] = await db.select().from(schema.attempts).where(eq(schema.attempts.eventId, item.id)).limit(1);
      acknowledgements.push({ eventId: item.id, duplicate: true, resolution: attempt ? {
        correct: attempt.correct, xpAwarded: attempt.xpAwarded, starsAwarded: attempt.starsAwarded,
      } : undefined });
      continue;
    }

    const [challenge] = await db.select().from(schema.challenges)
      .where(and(eq(schema.challenges.id, item.payload.challengeId), eq(schema.challenges.missionId, item.payload.missionId))).limit(1);
    if (!challenge) throw createError({ statusCode: 422, statusMessage: `Unknown challenge ${item.payload.challengeId}` });

    const [masteryRow] = await db.select().from(schema.mastery)
      .where(and(eq(schema.mastery.studentId, session.studentId), eq(schema.mastery.competency, challenge.competency))).limit(1);
    const definition: ChallengeDefinition = {
      id: challenge.id,
      type: challenge.type as ChallengeDefinition["type"],
      competency: challenge.competency,
      difficulty: challenge.difficulty,
      answer: JSON.parse(challenge.answerJson) as ChallengeDefinition["answer"],
    };
    const resolution = resolveAttempt({
      challenge: definition,
      submittedAnswer: item.payload.submittedAnswer,
      currentMastery: masteryRow?.score ?? 0,
      attemptNumber: item.payload.attemptNumber,
      hintsUsed: item.payload.hintsUsed,
    });
    const now = Date.now();
    const [previousCorrect] = await db.select({ id: schema.attempts.id }).from(schema.attempts)
      .where(and(
        eq(schema.attempts.studentId, session.studentId),
        eq(schema.attempts.challengeId, challenge.id),
        eq(schema.attempts.correct, true),
      )).limit(1);

    await db.insert(schema.learningEvents).values({
      id: item.id, deviceId: session.deviceId, studentId: session.studentId,
      type: item.type, payloadJson: JSON.stringify(item.payload), occurredAt: item.occurredAt, receivedAt: now,
    });
    await db.insert(schema.attempts).values({
      id: crypto.randomUUID(), eventId: item.id, studentId: session.studentId,
      missionId: item.payload.missionId, challengeId: item.payload.challengeId,
      submittedAnswerJson: JSON.stringify(item.payload.submittedAnswer),
      attemptNumber: item.payload.attemptNumber, hintsUsed: item.payload.hintsUsed,
      correct: resolution.correct, xpAwarded: resolution.xpAwarded,
      starsAwarded: resolution.starsAwarded, occurredAt: item.occurredAt,
    });

    if (masteryRow) {
      await db.update(schema.mastery).set({ score: resolution.nextMastery, updatedAt: now }).where(eq(schema.mastery.id, masteryRow.id));
    } else {
      await db.insert(schema.mastery).values({
        id: crypto.randomUUID(), studentId: session.studentId, competency: challenge.competency,
        score: resolution.nextMastery, updatedAt: now,
      });
    }

    const [progress] = await db.select().from(schema.missionProgress)
      .where(and(eq(schema.missionProgress.studentId, session.studentId), eq(schema.missionProgress.missionId, item.payload.missionId))).limit(1);
    const completedDelta = resolution.correct && !previousCorrect ? 1 : 0;
    if (progress) {
      const completedChallenges = progress.completedChallenges + completedDelta;
      await db.update(schema.missionProgress).set({
        completedChallenges,
        xp: progress.xp + resolution.xpAwarded,
        stars: progress.stars + resolution.starsAwarded,
        completedAt: completedChallenges >= 8 ? now : progress.completedAt,
        updatedAt: now,
      }).where(eq(schema.missionProgress.id, progress.id));
    } else {
      await db.insert(schema.missionProgress).values({
        id: crypto.randomUUID(), studentId: session.studentId, missionId: item.payload.missionId,
        completedChallenges: completedDelta, xp: resolution.xpAwarded,
        stars: resolution.starsAwarded, completedAt: completedDelta >= 8 ? now : null, updatedAt: now,
      });
    }
    acknowledgements.push({ eventId: item.id, duplicate: false, resolution });
  }

  return { acknowledgements, serverTime: Date.now() };
});
