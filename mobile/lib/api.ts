import { acknowledgeEvents, cacheBootstrap, getToken, pendingEvents } from "./storage";
import type { Bootstrap } from "./types";

const API_URL = (process.env.EXPO_PUBLIC_API_URL || "http://10.0.2.2:3000").replace(/\/$/, "");

async function request<T>(path: string, init: RequestInit = {}, authenticated = true): Promise<T> {
  const token = authenticated ? await getToken() : null;
  const response = await fetch(`${API_URL}${path}`, {
    ...init,
    headers: { "content-type": "application/json", ...(token ? { authorization: `Bearer ${token}` } : {}), ...init.headers },
  });
  if (!response.ok) throw new Error((await response.json().catch(() => null))?.message || `HTTP ${response.status}`);
  return response.json() as Promise<T>;
}

export function joinClass(input: { joinCode: string; displayName: string; installationId: string }) {
  return request<{ token: string; student: { displayName: string } }>("/api/mobile/v1/join", { method: "POST", body: JSON.stringify(input) }, false);
}

export async function refreshBootstrap(): Promise<Bootstrap> {
  const data = await request<Bootstrap>("/api/mobile/v1/bootstrap");
  await cacheBootstrap(data);
  return data;
}

export async function syncPending(): Promise<void> {
  const events = await pendingEvents();
  if (!events.length) return;
  const result = await request<{ acknowledgements: Array<{ eventId: string }> }>("/api/mobile/v1/sync", { method: "POST", body: JSON.stringify({ events }) });
  await acknowledgeEvents(result.acknowledgements.map((item) => item.eventId));
}

export function requestHint(input: { challengeId: string; level: number; submittedAnswer?: string | string[] }) {
  return request<{ hint: string; source: string; remainingToday: number }>("/api/mobile/v1/hints", { method: "POST", body: JSON.stringify(input) });
}
