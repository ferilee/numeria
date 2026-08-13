import { z } from "zod";

export const joinClassSchema = z.object({
  joinCode: z.string().trim().toUpperCase().regex(/^[A-Z0-9]{6}$/),
  displayName: z.string().trim().min(2).max(40),
  installationId: z.string().uuid(),
});

export const attemptEventSchema = z.object({
  id: z.string().uuid(),
  type: z.literal("attempt_submitted"),
  occurredAt: z.number().int().positive(),
  payload: z.object({
    missionId: z.string().min(1),
    challengeId: z.string().min(1),
    submittedAnswer: z.union([z.string(), z.array(z.string())]),
    attemptNumber: z.number().int().min(1).max(20),
    hintsUsed: z.number().int().min(0).max(3),
  }),
});

export const syncEventsSchema = z.object({
  events: z.array(attemptEventSchema).min(1).max(100),
});

export const hintRequestSchema = z.object({
  challengeId: z.string().min(1),
  level: z.number().int().min(1).max(3),
  submittedAnswer: z.union([z.string(), z.array(z.string())]).optional(),
});

export type AttemptEvent = z.infer<typeof attemptEventSchema>;
