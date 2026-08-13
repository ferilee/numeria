import { defineAction } from "@agent-native/core/action";
import { z } from "zod";
import { getDb, schema } from "../server/db/index.ts";

function makeJoinCode(): string {
  const alphabet = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  return Array.from(crypto.getRandomValues(new Uint8Array(6)), (value) => alphabet[value % alphabet.length]).join("");
}

export default defineAction({
  description: "Create a Kota Aljabar class for the signed-in teacher.",
  schema: z.object({ name: z.string().trim().min(3).max(80) }),
  run: async ({ name }, ctx) => {
    const teacherEmail = ctx?.userEmail;
    if (!teacherEmail) throw new Error("Teacher sign-in required.");
    const classroom = { id: crypto.randomUUID(), teacherEmail, name, joinCode: makeJoinCode(), createdAt: Date.now() };
    await getDb().insert(schema.classrooms).values(classroom);
    return classroom;
  },
});
