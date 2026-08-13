import { runMigrations } from "@agent-native/core/db";

type Migration = Parameters<typeof runMigrations>[0][number];

export const GAME_MIGRATIONS_TABLE = "kota_aljabar_migrations";

export const gameMigrations: Migration[] = [{
  version: 1,
  sql: `
    CREATE TABLE IF NOT EXISTS math_classrooms (
      id TEXT PRIMARY KEY, teacher_email TEXT NOT NULL, name TEXT NOT NULL,
      join_code TEXT NOT NULL UNIQUE, created_at INTEGER NOT NULL
    );
    CREATE INDEX IF NOT EXISTS idx_math_classrooms_teacher ON math_classrooms (teacher_email);
    CREATE TABLE IF NOT EXISTS math_students (
      id TEXT PRIMARY KEY, classroom_id TEXT NOT NULL, display_name TEXT NOT NULL, created_at INTEGER NOT NULL
    );
    CREATE INDEX IF NOT EXISTS idx_math_students_classroom ON math_students (classroom_id);
    CREATE TABLE IF NOT EXISTS math_student_devices (
      id TEXT PRIMARY KEY, student_id TEXT NOT NULL, installation_id TEXT NOT NULL UNIQUE,
      token_hash TEXT NOT NULL UNIQUE, created_at INTEGER NOT NULL, last_seen_at INTEGER NOT NULL, revoked_at INTEGER
    );
    CREATE INDEX IF NOT EXISTS idx_math_devices_student ON math_student_devices (student_id);
    CREATE TABLE IF NOT EXISTS math_worlds (
      id TEXT PRIMARY KEY, title TEXT NOT NULL, description TEXT NOT NULL, version INTEGER NOT NULL
    );
    CREATE TABLE IF NOT EXISTS math_missions (
      id TEXT PRIMARY KEY, world_id TEXT NOT NULL, position INTEGER NOT NULL, title TEXT NOT NULL,
      story TEXT NOT NULL, competency TEXT NOT NULL, status TEXT NOT NULL DEFAULT 'draft', published_at INTEGER,
      UNIQUE (world_id, position)
    );
    CREATE TABLE IF NOT EXISTS math_challenges (
      id TEXT PRIMARY KEY, mission_id TEXT NOT NULL, position INTEGER NOT NULL, type TEXT NOT NULL,
      prompt TEXT NOT NULL, competency TEXT NOT NULL, difficulty INTEGER NOT NULL, options_json TEXT,
      steps_json TEXT, answer_json TEXT NOT NULL, hints_json TEXT NOT NULL, UNIQUE (mission_id, position)
    );
    CREATE TABLE IF NOT EXISTS math_learning_events (
      id TEXT PRIMARY KEY, device_id TEXT NOT NULL, student_id TEXT NOT NULL, type TEXT NOT NULL,
      payload_json TEXT NOT NULL, occurred_at INTEGER NOT NULL, received_at INTEGER NOT NULL
    );
    CREATE INDEX IF NOT EXISTS idx_math_events_student ON math_learning_events (student_id, received_at);
    CREATE TABLE IF NOT EXISTS math_attempts (
      id TEXT PRIMARY KEY, event_id TEXT NOT NULL UNIQUE, student_id TEXT NOT NULL, mission_id TEXT NOT NULL,
      challenge_id TEXT NOT NULL, submitted_answer_json TEXT NOT NULL, attempt_number INTEGER NOT NULL,
      hints_used INTEGER NOT NULL, correct INTEGER NOT NULL, xp_awarded INTEGER NOT NULL,
      stars_awarded INTEGER NOT NULL, occurred_at INTEGER NOT NULL
    );
    CREATE INDEX IF NOT EXISTS idx_math_attempts_student ON math_attempts (student_id, occurred_at);
    CREATE TABLE IF NOT EXISTS math_mastery (
      id TEXT PRIMARY KEY, student_id TEXT NOT NULL, competency TEXT NOT NULL,
      score INTEGER NOT NULL, updated_at INTEGER NOT NULL, UNIQUE (student_id, competency)
    );
    CREATE TABLE IF NOT EXISTS math_mission_progress (
      id TEXT PRIMARY KEY, student_id TEXT NOT NULL, mission_id TEXT NOT NULL,
      completed_challenges INTEGER NOT NULL DEFAULT 0, xp INTEGER NOT NULL DEFAULT 0,
      stars INTEGER NOT NULL DEFAULT 0, completed_at INTEGER, updated_at INTEGER NOT NULL,
      UNIQUE (student_id, mission_id)
    );
    CREATE TABLE IF NOT EXISTS math_hint_requests (
      id TEXT PRIMARY KEY, student_id TEXT NOT NULL, challenge_id TEXT NOT NULL,
      level INTEGER NOT NULL, source TEXT NOT NULL, misconception TEXT, created_at INTEGER NOT NULL
    );
    CREATE INDEX IF NOT EXISTS idx_math_hints_student_date ON math_hint_requests (student_id, created_at);
  `,
}];
