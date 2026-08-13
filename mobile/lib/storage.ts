import * as Crypto from "expo-crypto";
import * as SecureStore from "expo-secure-store";
import * as SQLite from "expo-sqlite";
import type { Bootstrap } from "./types";

const dbPromise = SQLite.openDatabaseAsync("kota-aljabar.db");
const TOKEN_KEY = "student-device-token";
const INSTALLATION_KEY = "installation-id";

export async function initializeStorage(): Promise<void> {
  const db = await dbPromise;
  await db.execAsync(`
    PRAGMA journal_mode = WAL;
    CREATE TABLE IF NOT EXISTS cache (key TEXT PRIMARY KEY, value TEXT NOT NULL, updated_at INTEGER NOT NULL);
    CREATE TABLE IF NOT EXISTS event_queue (id TEXT PRIMARY KEY, payload TEXT NOT NULL, created_at INTEGER NOT NULL);
  `);
}

export const getToken = () => SecureStore.getItemAsync(TOKEN_KEY);
export const setToken = (token: string) => SecureStore.setItemAsync(TOKEN_KEY, token);

export async function getInstallationId(): Promise<string> {
  const known = await SecureStore.getItemAsync(INSTALLATION_KEY);
  if (known) return known;
  const id = Crypto.randomUUID();
  await SecureStore.setItemAsync(INSTALLATION_KEY, id);
  return id;
}

export async function cacheBootstrap(data: Bootstrap): Promise<void> {
  const db = await dbPromise;
  await db.runAsync("INSERT OR REPLACE INTO cache (key, value, updated_at) VALUES ('bootstrap', ?, ?)", JSON.stringify(data), Date.now());
}

export async function readBootstrap(): Promise<Bootstrap | null> {
  const db = await dbPromise;
  const row = await db.getFirstAsync<{ value: string }>("SELECT value FROM cache WHERE key = 'bootstrap'");
  return row ? JSON.parse(row.value) as Bootstrap : null;
}

export async function enqueueAttempt(payload: object): Promise<string> {
  const db = await dbPromise;
  const id = Crypto.randomUUID();
  await db.runAsync("INSERT INTO event_queue (id, payload, created_at) VALUES (?, ?, ?)", id, JSON.stringify({ id, ...payload }), Date.now());
  return id;
}

export async function pendingEvents(): Promise<Array<{ id: string; type: "attempt_submitted"; occurredAt: number; payload: object }>> {
  const db = await dbPromise;
  const rows = await db.getAllAsync<{ payload: string }>("SELECT payload FROM event_queue ORDER BY created_at LIMIT 100");
  return rows.map((row) => JSON.parse(row.payload));
}

export async function acknowledgeEvents(ids: string[]): Promise<void> {
  if (!ids.length) return;
  const db = await dbPromise;
  for (const id of ids) await db.runAsync("DELETE FROM event_queue WHERE id = ?", id);
}
