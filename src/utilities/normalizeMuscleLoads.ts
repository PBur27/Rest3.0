import { MuscleGroup, MuscleLoad } from "@/types/models";

// Parse a user-typed load value; returns null for NaN/empty/garbage input.
// Accepts both "0.8" and "0,8" (localised decimal separator),
// matching the parseNumber convention in RecoveryLogModal.tsx.
export const parseLoadInput = (value: string): number | null => {
  const trimmed = value.trim();
  if (trimmed === "") return null;
  const parsed = Number(trimmed.replace(",", "."));
  return Number.isFinite(parsed) ? parsed : null;
};

// Normalizes a list of muscle loads before it reaches the store/calculation layer:
// - drops non-finite, zero and negative loads (prevents NaN propagation into
//   exertion history — see muscleLoads consumers in exertionCalculation.ts)
// - clamps loads to the documented (0, 1] range from types/models.ts
// - rounds to two decimal places (loads that round to 0 are dropped)
// - deduplicates by muscle, keeping the highest load
// - preserves the original insertion order of muscles
export const normalizeMuscleLoads = (loads: MuscleLoad[]): MuscleLoad[] => {
  const bestByMuscle = new Map<MuscleGroup, number>();

  for (const { muscle, load } of loads) {
    if (!Number.isFinite(load) || load <= 0) continue;

    const clamped = Math.min(load, 1);
    const rounded = Math.round(clamped * 100) / 100;
    if (rounded <= 0) continue;

    const existing = bestByMuscle.get(muscle);
    if (existing === undefined || clamped > existing) {
      bestByMuscle.set(muscle, rounded);
    }
  }

  return Array.from(bestByMuscle, ([muscle, load]) => ({ muscle, load }));
};