import { MuscleGroup } from "@/types/models";

// Runtime list of all muscle groups (mirrors the MuscleGroup union in types/models.ts)
// so UI components can iterate over them without duplicating the type.
export const MUSCLE_GROUPS: MuscleGroup[] = [
  "abs",
  "biceps",
  "calves",
  "chest",
  "erectorSpinae",
  "forearms",
  "glutes",
  "hamstrings",
  "lats",
  "obliques",
  "quads",
  "rhomboids",
  "shoulders",
  "traps",
  "triceps",
];

// Human-readable labels for muscle groups (camelCase keys -> display text).
export const MUSCLE_LABELS: Record<MuscleGroup, string> = {
  abs: "Abs",
  biceps: "Biceps",
  calves: "Calves",
  chest: "Chest",
  erectorSpinae: "Erector Spinae",
  forearms: "Forearms",
  glutes: "Glutes",
  hamstrings: "Hamstrings",
  lats: "Lats",
  obliques: "Obliques",
  quads: "Quads",
  rhomboids: "Rhomboids",
  shoulders: "Shoulders",
  traps: "Traps",
  triceps: "Triceps",
};