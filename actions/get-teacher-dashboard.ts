import { defineAction } from "@agent-native/core/action";
import { desc, eq, inArray } from "drizzle-orm";
import { z } from "zod";
import { getDb, schema } from "../server/db/index.ts";

export default defineAction({
  description: "Get classes, students, mastery, and mission publishing status for the signed-in teacher.",
  schema: z.object({}),
  http: { method: "GET" },
  readOnly: true,
  run: async (_, ctx) => {
    const teacherEmail = ctx?.userEmail;
    if (!teacherEmail) throw new Error("Teacher sign-in required.");
    const db = getDb();
    const classes = await db.select().from(schema.classrooms).where(eq(schema.classrooms.teacherEmail, teacherEmail)).orderBy(desc(schema.classrooms.createdAt));
    const classIds = classes.map((item) => item.id);
    const studentRows = classIds.length ? await db.select().from(schema.students).where(inArray(schema.students.classroomId, classIds)) : [];
    const studentIds = studentRows.map((item) => item.id);
    const masteryRows = studentIds.length ? await db.select().from(schema.mastery).where(inArray(schema.mastery.studentId, studentIds)) : [];
    const progressRows = studentIds.length ? await db.select().from(schema.missionProgress).where(inArray(schema.missionProgress.studentId, studentIds)) : [];
    const missions = await db.select().from(schema.missions).orderBy(schema.missions.position);
    const challenges = await db.select({
      id: schema.challenges.id,
      missionId: schema.challenges.missionId,
      position: schema.challenges.position,
      type: schema.challenges.type,
      prompt: schema.challenges.prompt,
      difficulty: schema.challenges.difficulty,
    }).from(schema.challenges).orderBy(schema.challenges.position);
    return {
      classes: classes.map((classroom) => ({ ...classroom, studentCount: studentRows.filter((student) => student.classroomId === classroom.id).length })),
      students: studentRows.map((student) => {
        const scores = masteryRows.filter((row) => row.studentId === student.id);
        const progress = progressRows.filter((row) => row.studentId === student.id);
        return {
          ...student,
          averageMastery: scores.length ? Math.round(scores.reduce((sum, row) => sum + row.score, 0) / scores.length) : 0,
          xp: progress.reduce((sum, row) => sum + row.xp, 0),
          completedMissions: progress.filter((row) => row.completedAt).length,
        };
      }),
      missions: missions.map((mission) => ({
        ...mission,
        challenges: challenges.filter((challenge) => challenge.missionId === mission.id),
      })),
    };
  },
});
