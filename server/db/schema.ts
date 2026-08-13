import { index, integer, sqliteTable, text, uniqueIndex } from "drizzle-orm/sqlite-core";

export const classrooms = sqliteTable("math_classrooms", {
  id: text("id").primaryKey(),
  teacherEmail: text("teacher_email").notNull(),
  name: text("name").notNull(),
  joinCode: text("join_code").notNull(),
  createdAt: integer("created_at").notNull(),
}, (table) => [
  uniqueIndex("idx_math_classrooms_join_code").on(table.joinCode),
  index("idx_math_classrooms_teacher").on(table.teacherEmail),
]);

export const students = sqliteTable("math_students", {
  id: text("id").primaryKey(),
  classroomId: text("classroom_id").notNull(),
  displayName: text("display_name").notNull(),
  createdAt: integer("created_at").notNull(),
}, (table) => [index("idx_math_students_classroom").on(table.classroomId)]);

export const studentDevices = sqliteTable("math_student_devices", {
  id: text("id").primaryKey(),
  studentId: text("student_id").notNull(),
  installationId: text("installation_id").notNull(),
  tokenHash: text("token_hash").notNull(),
  createdAt: integer("created_at").notNull(),
  lastSeenAt: integer("last_seen_at").notNull(),
  revokedAt: integer("revoked_at"),
}, (table) => [
  uniqueIndex("idx_math_devices_installation").on(table.installationId),
  uniqueIndex("idx_math_devices_token").on(table.tokenHash),
  index("idx_math_devices_student").on(table.studentId),
]);

export const worlds = sqliteTable("math_worlds", {
  id: text("id").primaryKey(),
  title: text("title").notNull(),
  description: text("description").notNull(),
  version: integer("version").notNull(),
});

export const missions = sqliteTable("math_missions", {
  id: text("id").primaryKey(),
  worldId: text("world_id").notNull(),
  position: integer("position").notNull(),
  title: text("title").notNull(),
  story: text("story").notNull(),
  competency: text("competency").notNull(),
  status: text("status").notNull().default("draft"),
  publishedAt: integer("published_at"),
}, (table) => [
  uniqueIndex("idx_math_missions_position").on(table.worldId, table.position),
]);

export const challenges = sqliteTable("math_challenges", {
  id: text("id").primaryKey(),
  missionId: text("mission_id").notNull(),
  position: integer("position").notNull(),
  type: text("type").notNull(),
  prompt: text("prompt").notNull(),
  competency: text("competency").notNull(),
  difficulty: integer("difficulty").notNull(),
  optionsJson: text("options_json"),
  stepsJson: text("steps_json"),
  answerJson: text("answer_json").notNull(),
  hintsJson: text("hints_json").notNull(),
}, (table) => [
  uniqueIndex("idx_math_challenges_position").on(table.missionId, table.position),
]);

export const learningEvents = sqliteTable("math_learning_events", {
  id: text("id").primaryKey(),
  deviceId: text("device_id").notNull(),
  studentId: text("student_id").notNull(),
  type: text("type").notNull(),
  payloadJson: text("payload_json").notNull(),
  occurredAt: integer("occurred_at").notNull(),
  receivedAt: integer("received_at").notNull(),
}, (table) => [index("idx_math_events_student").on(table.studentId, table.receivedAt)]);

export const attempts = sqliteTable("math_attempts", {
  id: text("id").primaryKey(),
  eventId: text("event_id").notNull(),
  studentId: text("student_id").notNull(),
  missionId: text("mission_id").notNull(),
  challengeId: text("challenge_id").notNull(),
  submittedAnswerJson: text("submitted_answer_json").notNull(),
  attemptNumber: integer("attempt_number").notNull(),
  hintsUsed: integer("hints_used").notNull(),
  correct: integer("correct", { mode: "boolean" }).notNull(),
  xpAwarded: integer("xp_awarded").notNull(),
  starsAwarded: integer("stars_awarded").notNull(),
  occurredAt: integer("occurred_at").notNull(),
}, (table) => [
  uniqueIndex("idx_math_attempts_event").on(table.eventId),
  index("idx_math_attempts_student").on(table.studentId, table.occurredAt),
]);

export const mastery = sqliteTable("math_mastery", {
  id: text("id").primaryKey(),
  studentId: text("student_id").notNull(),
  competency: text("competency").notNull(),
  score: integer("score").notNull(),
  updatedAt: integer("updated_at").notNull(),
}, (table) => [uniqueIndex("idx_math_mastery_student_competency").on(table.studentId, table.competency)]);

export const missionProgress = sqliteTable("math_mission_progress", {
  id: text("id").primaryKey(),
  studentId: text("student_id").notNull(),
  missionId: text("mission_id").notNull(),
  completedChallenges: integer("completed_challenges").notNull().default(0),
  xp: integer("xp").notNull().default(0),
  stars: integer("stars").notNull().default(0),
  completedAt: integer("completed_at"),
  updatedAt: integer("updated_at").notNull(),
}, (table) => [uniqueIndex("idx_math_progress_student_mission").on(table.studentId, table.missionId)]);

export const hintRequests = sqliteTable("math_hint_requests", {
  id: text("id").primaryKey(),
  studentId: text("student_id").notNull(),
  challengeId: text("challenge_id").notNull(),
  level: integer("level").notNull(),
  source: text("source").notNull(),
  misconception: text("misconception"),
  createdAt: integer("created_at").notNull(),
}, (table) => [index("idx_math_hints_student_date").on(table.studentId, table.createdAt)]);
