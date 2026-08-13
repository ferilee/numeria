export const cosmeticRewards = [
  { id: "visor-cyan", name: "Visor Sian", requiredXp: 0 },
  { id: "jacket-vector", name: "Jaket Vektor", requiredXp: 250 },
  { id: "drone-axis", name: "Drone Sumbu", requiredXp: 600 },
  { id: "aura-parabola", name: "Aura Parabola", requiredXp: 1_200 },
] as const;

export function rewardsForXp(xp: number) {
  return cosmeticRewards.filter((reward) => xp >= reward.requiredXp);
}

export function levelForXp(xp: number): number {
  return Math.max(1, Math.floor(Math.max(0, xp) / 200) + 1);
}
