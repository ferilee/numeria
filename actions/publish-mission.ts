import { defineAction } from "@agent-native/core/action";
import { eq } from "drizzle-orm";
import { z } from "zod";
import { getDb, schema } from "../server/db/index.ts";

export default defineAction({
  description: "Publish or return a reviewed Kota Aljabar mission to draft.",
  schema: z.object({ missionId: z.string().min(1), published: z.boolean() }),
  run: async ({ missionId, published }, ctx) => {
    if (!ctx?.userEmail) throw new Error("Teacher sign-in required.");
    await getDb().update(schema.missions).set({
      status: published ? "published" : "draft",
      publishedAt: published ? Date.now() : null,
    }).where(eq(schema.missions.id, missionId));
    return { missionId, status: published ? "published" : "draft" };
  },
});
