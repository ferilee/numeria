import { defineEventHandler } from "h3";
import { count } from "drizzle-orm";
import { getDb, schema } from "../db/index.js";

export default defineEventHandler(async () => {
  await getDb().select({ value: count() }).from(schema.worlds);
  return { ok: true, service: "kota-aljabar" };
});
