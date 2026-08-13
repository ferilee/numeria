export type Challenge = {
  id: string;
  missionId: string;
  position: number;
  type: "multiple_choice" | "step_order" | "algebra_input";
  prompt: string;
  competency: string;
  difficulty: number;
  options?: Array<{ id: string; label: string }>;
  steps?: Array<{ id: string; label: string }>;
  offlineHints: string[];
  evaluation: { kind: "choice"; value: string } | { kind: "number"; value: number; tolerance: number } | { kind: "sequence"; value: string[] };
};

export type Mission = {
  id: string;
  position: number;
  title: string;
  story: string;
  competency: string;
  challenges: Challenge[];
};

export type Bootstrap = {
  version: number;
  student: { id: string; displayName: string };
  world: { id: string; title: string };
  missions: Mission[];
  progress: Array<{ missionId: string; completedChallenges: number; xp: number; stars: number; completedAt?: number | null }>;
  mastery: Array<{ competency: string; score: number }>;
  syncedAt: number;
};
