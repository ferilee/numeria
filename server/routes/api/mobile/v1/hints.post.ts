import { and, count, eq, gte } from "drizzle-orm";
import { createError, defineEventHandler, readBody } from "h3";
import { hintRequestSchema } from "../../../../../shared/mobile-contract.js";
import { requireDeviceSession } from "../../../../auth/device-session.js";
import { getDb, schema } from "../../../../db/index.js";

const DAILY_HINT_LIMIT = 20;

function startOfToday(): number {
  const date = new Date();
  date.setHours(0, 0, 0, 0);
  return date.getTime();
}

async function generateTutorHint(prompt: string, level: number, submitted: unknown): Promise<string | null> {
  const key = process.env.GOOGLE_GENERATIVE_AI_API_KEY || process.env.GEMINI_API_KEY;
  if (!key) return null;
  const baseUrl = (process.env.GEMINI_API_BASE_URL || "https://generativelanguage.googleapis.com/v1beta").replace(/\/$/, "");
  const model = process.env.GEMINI_MODEL || "gemini-3.5-flash";
  const instruction = [
    "Anda tutor Aljabar kelas X dalam game Kota Aljabar.",
    "Berikan tepat satu petunjuk singkat dalam Bahasa Indonesia.",
    "Jangan pernah memberi jawaban akhir, nilai akhir, atau menyelesaikan seluruh soal.",
    `Level petunjuk ${level}: ${level === 1 ? "ajukan pertanyaan pemantik" : level === 2 ? "ingatkan konsep dan langkah berikutnya" : "berikan contoh analog dengan angka berbeda"}.`,
    `Soal: ${prompt}`,
    submitted === undefined ? "" : `Jawaban siswa saat ini: ${JSON.stringify(submitted)}`,
  ].filter(Boolean).join("\n");
  const response = await fetch(`${baseUrl}/models/${model}:generateContent?key=${encodeURIComponent(key)}`, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ contents: [{ parts: [{ text: instruction }] }], generationConfig: { maxOutputTokens: 120, temperature: 0.3 } }),
    signal: AbortSignal.timeout(8_000),
  });
  if (!response.ok) return null;
  const json = await response.json() as { candidates?: Array<{ content?: { parts?: Array<{ text?: string }> } }> };
  return json.candidates?.[0]?.content?.parts?.[0]?.text?.trim() || null;
}

export default defineEventHandler(async (event) => {
  const session = await requireDeviceSession(event);
  const input = hintRequestSchema.parse(await readBody(event));
  const db = getDb();
  const [{ total }] = await db.select({ total: count() }).from(schema.hintRequests)
    .where(and(eq(schema.hintRequests.studentId, session.studentId), gte(schema.hintRequests.createdAt, startOfToday())));
  if (total >= DAILY_HINT_LIMIT) throw createError({ statusCode: 429, statusMessage: "Batas 20 petunjuk harian tercapai" });

  const [challenge] = await db.select().from(schema.challenges).where(eq(schema.challenges.id, input.challengeId)).limit(1);
  if (!challenge) throw createError({ statusCode: 404, statusMessage: "Tantangan tidak ditemukan" });
  const fallbackHints = JSON.parse(challenge.hintsJson) as string[];
  let source = "gemini";
  let hint: string | null = null;
  try { hint = await generateTutorHint(challenge.prompt, input.level, input.submittedAnswer); } catch { hint = null; }
  if (!hint) {
    source = "curated";
    hint = fallbackHints[input.level - 1] || fallbackHints[0] || "Periksa kembali konsep yang digunakan.";
  }
  await db.insert(schema.hintRequests).values({
    id: crypto.randomUUID(), studentId: session.studentId, challengeId: challenge.id,
    level: input.level, source, misconception: null, createdAt: Date.now(),
  });
  return { hint, level: input.level, source, remainingToday: DAILY_HINT_LIMIT - total - 1 };
});
