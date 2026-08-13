import { z } from "zod";

export const answerDefinitionSchema = z.discriminatedUnion("kind", [
  z.object({ kind: z.literal("choice"), value: z.string().min(1) }),
  z.object({
    kind: z.literal("number"),
    value: z.number().finite(),
    tolerance: z.number().nonnegative().default(0.001),
  }),
  z.object({ kind: z.literal("sequence"), value: z.array(z.string()).min(1) }),
]);

export const challengeDefinitionSchema = z.object({
  id: z.string().min(1),
  type: z.enum(["multiple_choice", "step_order", "algebra_input"]),
  competency: z.string().min(1),
  difficulty: z.number().int().min(1).max(5),
  answer: answerDefinitionSchema,
});

export type ChallengeDefinition = z.infer<typeof challengeDefinitionSchema>;

export interface ResolveAttemptInput {
  challenge: ChallengeDefinition;
  submittedAnswer: string | string[];
  currentMastery: number;
  attemptNumber: number;
  hintsUsed: number;
}

export interface AttemptResolution {
  correct: boolean;
  xpAwarded: number;
  starsAwarded: 0 | 1 | 2 | 3;
  nextMastery: number;
}

function answerIsCorrect(
  answer: ChallengeDefinition["answer"],
  submitted: string | string[],
): boolean {
  if (answer.kind === "sequence") {
    return Array.isArray(submitted) &&
      submitted.length === answer.value.length &&
      submitted.every((value, index) => value === answer.value[index]);
  }
  if (Array.isArray(submitted)) return false;
  if (answer.kind === "choice") return submitted === answer.value;
  const numeric = Number(submitted.replace(",", "."));
  return Number.isFinite(numeric) && Math.abs(numeric - answer.value) <= answer.tolerance;
}

export function resolveAttempt(input: ResolveAttemptInput): AttemptResolution {
  const challenge = challengeDefinitionSchema.parse(input.challenge);
  const correct = answerIsCorrect(challenge.answer, input.submittedAnswer);
  if (!correct) {
    return {
      correct: false,
      xpAwarded: 0,
      starsAwarded: 0,
      nextMastery: Math.max(0, Math.round(input.currentMastery - 2)),
    };
  }

  const cleanFirstTry = input.attemptNumber === 1 && input.hintsUsed === 0;
  const starsAwarded: 1 | 2 | 3 = cleanFirstTry
    ? 3
    : input.hintsUsed <= 1 && input.attemptNumber <= 2
      ? 2
      : 1;
  const xpAwarded = 10 + challenge.difficulty * 5 + (starsAwarded - 1) * 5;
  const masteryGain = Math.max(3, challenge.difficulty * 4 + starsAwarded * 2);
  return {
    correct: true,
    xpAwarded,
    starsAwarded,
    nextMastery: Math.min(100, Math.round(input.currentMastery + masteryGain)),
  };
}
