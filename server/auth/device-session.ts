import { and, eq, isNull } from "drizzle-orm";
import { createError, getHeader, type H3Event } from "h3";
import { getDb, schema } from "../db/index.js";
import { hashDeviceToken, readBearerToken } from "./device-token.js";

export interface DeviceSession {
  deviceId: string;
  studentId: string;
  classroomId: string;
  displayName: string;
}

export async function requireDeviceSession(event: H3Event): Promise<DeviceSession> {
  const token = readBearerToken(getHeader(event, "authorization"));
  if (!token) throw createError({ statusCode: 401, statusMessage: "Device token required" });

  const [row] = await getDb()
    .select({
      deviceId: schema.studentDevices.id,
      studentId: schema.students.id,
      classroomId: schema.students.classroomId,
      displayName: schema.students.displayName,
    })
    .from(schema.studentDevices)
    .innerJoin(schema.students, eq(schema.studentDevices.studentId, schema.students.id))
    .where(and(eq(schema.studentDevices.tokenHash, hashDeviceToken(token)), isNull(schema.studentDevices.revokedAt)))
    .limit(1);

  if (!row) throw createError({ statusCode: 401, statusMessage: "Invalid device token" });
  await getDb().update(schema.studentDevices).set({ lastSeenAt: Date.now() }).where(eq(schema.studentDevices.id, row.deviceId));
  return row;
}
