import { eq } from "drizzle-orm";
import { createError, defineEventHandler, readBody } from "h3";
import { joinClassSchema } from "../../../../../shared/mobile-contract.js";
import { hashDeviceToken, issueDeviceToken } from "../../../../auth/device-token.js";
import { getDb, schema } from "../../../../db/index.js";

export default defineEventHandler(async (event) => {
  const input = joinClassSchema.parse(await readBody(event));
  const db = getDb();
  const [classroom] = await db.select().from(schema.classrooms)
    .where(eq(schema.classrooms.joinCode, input.joinCode)).limit(1);
  if (!classroom) throw createError({ statusCode: 404, statusMessage: "Kode kelas tidak ditemukan" });

  const now = Date.now();
  const token = issueDeviceToken();
  const [knownDevice] = await db.select().from(schema.studentDevices)
    .where(eq(schema.studentDevices.installationId, input.installationId)).limit(1);

  if (knownDevice) {
    const [student] = await db.select().from(schema.students)
      .where(eq(schema.students.id, knownDevice.studentId)).limit(1);
    if (!student || student.classroomId !== classroom.id) {
      throw createError({ statusCode: 409, statusMessage: "Perangkat sudah terdaftar pada kelas lain" });
    }
    await db.update(schema.students).set({ displayName: input.displayName }).where(eq(schema.students.id, student.id));
    await db.update(schema.studentDevices).set({ tokenHash: hashDeviceToken(token), revokedAt: null, lastSeenAt: now })
      .where(eq(schema.studentDevices.id, knownDevice.id));
    return { token, student: { id: student.id, displayName: input.displayName }, classroom: { id: classroom.id, name: classroom.name } };
  }

  const studentId = crypto.randomUUID();
  const deviceId = crypto.randomUUID();
  await db.insert(schema.students).values({ id: studentId, classroomId: classroom.id, displayName: input.displayName, createdAt: now });
  await db.insert(schema.studentDevices).values({
    id: deviceId, studentId, installationId: input.installationId,
    tokenHash: hashDeviceToken(token), createdAt: now, lastSeenAt: now,
  });
  return { token, student: { id: studentId, displayName: input.displayName }, classroom: { id: classroom.id, name: classroom.name } };
});
