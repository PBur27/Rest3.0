import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";
import { createMMKV } from "react-native-mmkv";
import { Exercise, MuscleLoad } from "@/types/models";
import { defaultExercises } from "@/constants/defaultExercises";

interface ExerciseState {
  exercises: Exercise[];
  addCustomExercise: (exercise: Exercise) => void;
  deleteExercise: (exerciseId: string) => void;
  updateExerciseMuscleLoads: (exerciseId: string, muscleLoads: MuscleLoad[]) => void;
  seedDefaultExercises: () => void;
}

const mmkvInstance = createMMKV({ id: "exercise-storage" });

const storage = {
  setItem: (name: string, value: string) => mmkvInstance.set(name, value),
  getItem: (name: string) => mmkvInstance.getString(name) ?? null,
  removeItem: (name: string) => mmkvInstance.remove(name),
};

export const useExerciseStore = create<ExerciseState>()(
  persist(
    (set, get) => ({
      exercises: [],

      addCustomExercise: (newExercise) =>
        set((state) => ({ exercises: [...state.exercises, newExercise] })),

      seedDefaultExercises: () => {
        if (get().exercises.length === 0) {
          set({ exercises: defaultExercises });
          console.log(
            `Successfully seeded ${defaultExercises.length} baseline exercises to storage.`,
          );
        } else {
          console.log(`Exercises already exist in storage. Skipping seeding.`);
        }
      },
      deleteExercise: (exerciseId) =>
        set((state) => {
          const index = state.exercises.findIndex((e) => e.id === exerciseId);

          if (index === -1) return state; //safety check

          const updatedExercises = [...state.exercises];
          
          updatedExercises[index] = {
            ...updatedExercises[index],
            isArchived: true,
          };

          return { exercises: updatedExercises };
        }),

      updateExerciseMuscleLoads: (exerciseId, muscleLoads) =>
        set((state) => {
          // only custom exercises may have their muscle loads edited;
          // default exercises are read-only baselines
          const index = state.exercises.findIndex(
            (e) => e.id === exerciseId && e.isCustom,
          );

          if (index === -1) return state; //safety check

          const updatedExercises = [...state.exercises];

          updatedExercises[index] = {
            ...updatedExercises[index],
            muscleLoads,
          };

          return { exercises: updatedExercises };
        }),
    }),
    {
      name: "exercise-storage-key",
      storage: createJSONStorage(() => storage),

      onRehydrateStorage: () => {
        return (restoredState, error) => {
          if (!error && restoredState) {
            restoredState.seedDefaultExercises();
          }
        };
      },
    },
  ),
);
