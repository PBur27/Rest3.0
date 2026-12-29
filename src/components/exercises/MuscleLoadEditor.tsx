import React, { useState } from "react";
import { StyleSheet, Text, TextInput, View, Pressable } from "react-native";
import { colors } from "@/constants/themes";
import { MUSCLE_GROUPS, MUSCLE_LABELS } from "@/constants/muscleGroups";
import { useUserSettingsStore } from "@/store/userSettingsStore";
import { MuscleGroup, MuscleLoad } from "@/types/models";
import { normalizeMuscleLoads, parseLoadInput } from "@/utilities/normalizeMuscleLoads";

interface MuscleLoadEditorProps {
  /** Loads to pre-populate the editor with (e.g. when editing an existing exercise). */
  initialLoads?: MuscleLoad[];
  /** Called with the (normalized) loads when the user confirms. */
  onConfirm: (loads: MuscleLoad[]) => void;
  /** Optional cancel handler; when provided a Cancel button is shown. */
  onCancel?: () => void;
  /** Optional confirm-label override (e.g. "Save Changes" vs "Add Muscle Profile"). */
  confirmLabel?: string;
}

export default function MuscleLoadEditor({
  initialLoads = [],
  onConfirm,
  onCancel,
  confirmLabel = "Confirm",
}: MuscleLoadEditorProps) {
  const { theme } = useUserSettingsStore();
  const activeColors = colors[theme];
  const styles = createStyles(activeColors);

  const [selected, setSelected] = useState<MuscleGroup[]>(
    initialLoads.map((load) => load.muscle),
  );
  // keep raw text so partial input like "0," is not fought by the user
  const [drafts, setDrafts] = useState<Record<string, string>>(
    Object.fromEntries(initialLoads.map((l) => [l.muscle, String(l.load)])),
  );
  const [error, setError] = useState<string | null>(null);

  const toggleMuscle = (muscle: MuscleGroup) => {
    setError(null);
    setSelected((current) =>
      current.includes(muscle)
        ? current.filter((m) => m !== muscle)
        : [...current, muscle],
    );
    // deselecting clears the stale draft so re-adding starts fresh
    setDrafts((current) => {
      if (!current[muscle]) return current;
      const next = { ...current };
      delete next[muscle];
      return next;
    });
  };

  const handleLoadChange = (muscle: MuscleGroup, text: string) => {
    setError(null);
    setDrafts((current) => ({ ...current, [muscle]: text }));
  };

  const handleConfirm = () => {
    if (selected.length === 0) {
      setError("Please select at least one muscle.");
      return;
    }

    // Build candidate loads, flagging every invalid input up front so the
    // user sees all problems at once instead of one alert per field.
    const invalidMuscles: string[] = [];
    const candidates: MuscleLoad[] = [];
    for (const muscle of selected) {
      const parsed = parseLoadInput(drafts[muscle] ?? "");
      if (parsed === null || parsed <= 0 || parsed > 1) {
        invalidMuscles.push(MUSCLE_LABELS[muscle]);
        continue;
      }
      candidates.push({ muscle, load: parsed });
    }

    if (invalidMuscles.length > 0) {
      setError(
        `Invalid load for: ${invalidMuscles.join(", ")}. Enter a value between 0 and 1, e.g. 0.8.`,
      );
      return;
    }

    onConfirm(normalizeMuscleLoads(candidates));
  };

  return (
    <View style={styles.container}>
      <Text style={styles.label}>
        Which muscles does this exercise work? (0 = none, 1 = primary muscle)
      </Text>

      <View style={styles.grid}>
        {MUSCLE_GROUPS.map((muscle) => {
          const isSelected = selected.includes(muscle);
          return (
            <Pressable
              key={muscle}
              style={[styles.gridItem, isSelected && styles.gridItemSelected]}
              onPress={() => toggleMuscle(muscle)}
            >
              <Text
                style={[
                  styles.gridItemText,
                  isSelected && styles.gridItemTextSelected,
                ]}
              >
                {MUSCLE_LABELS[muscle]}
              </Text>
            </Pressable>
          );
        })}
      </View>

      {selected.length > 0 && (
        <View style={styles.inputGroup}>
          <Text style={styles.label}>Load per muscle</Text>
          {selected.map((muscle) => (
            <View key={muscle} style={styles.loadRow}>
              <Text style={styles.muscleLabel}>{MUSCLE_LABELS[muscle]}</Text>
              <TextInput
                style={styles.input}
                placeholder="0.8"
                placeholderTextColor={activeColors.textSecondary}
                value={drafts[muscle] ?? ""}
                onChangeText={(text) => handleLoadChange(muscle, text)}
                keyboardType="decimal-pad"
                maxLength={5}
              />
            </View>
          ))}
        </View>
      )}

      {error !== null && <Text style={styles.errorText}>{error}</Text>}

      <View style={styles.buttonRow}>
        {onCancel && (
          <Pressable style={[styles.button, styles.buttonCancel]} onPress={onCancel}>
            <Text style={styles.buttonCancelText}>Cancel</Text>
          </Pressable>
        )}
        <Pressable style={[styles.button, styles.buttonSubmit]} onPress={handleConfirm}>
          <Text style={styles.buttonSubmitText}>{confirmLabel}</Text>
        </Pressable>
      </View>
    </View>
  );
}

const createStyles = (themeColors: typeof colors["light" | "dark"]) =>
  StyleSheet.create({
    container: {
      width: "100%",
    },
    label: {
      fontSize: 14,
      fontWeight: "600",
      color: themeColors.textSecondary,
      marginBottom: 8,
    },
    grid: {
      flexDirection: "row",
      flexWrap: "wrap",
      gap: 8,
      marginBottom: 16,
    },
    gridItem: {
      paddingHorizontal: 12,
      paddingVertical: 8,
      borderRadius: 8,
      borderWidth: 1,
      borderColor: themeColors.backgroundSecondary,
      backgroundColor: "transparent",
    },
    gridItemSelected: {
      backgroundColor: themeColors.backgroundSecondary,
    },
    gridItemText: {
      fontSize: 12,
      fontWeight: "600",
      color: themeColors.textSecondary,
    },
    gridItemTextSelected: {
      color: themeColors.textInverse,
    },
    inputGroup: {
      marginBottom: 16,
    },
    loadRow: {
      flexDirection: "row",
      alignItems: "center",
      gap: 12,
      marginBottom: 8,
    },
    muscleLabel: {
      flex: 1,
      fontSize: 14,
      color: themeColors.textSecondary,
    },
    input: {
      width: 80,
      height: 44,
      backgroundColor: themeColors.backgroundSecondary,
      borderRadius: 8,
      paddingHorizontal: 12,
      fontSize: 16,
      color: themeColors.textInverse,
      textAlign: "center",
    },
    errorText: {
      fontSize: 13,
      color: themeColors.backgroundRed,
      marginBottom: 12,
    },
    buttonRow: {
      flexDirection: "row",
      gap: 12,
      marginTop: 8,
    },
    button: {
      flex: 1,
      height: 48,
      borderRadius: 8,
      justifyContent: "center",
      alignItems: "center",
    },
    buttonCancel: {
      backgroundColor: "transparent",
      borderWidth: 1,
      borderColor: themeColors.backgroundSecondary,
    },
    buttonCancelText: {
      fontSize: 16,
      fontWeight: "600",
      color: themeColors.textSecondary,
    },
    buttonSubmit: {
      backgroundColor: themeColors.backgroundRed,
    },
    buttonSubmitText: {
      fontSize: 16,
      fontWeight: "600",
      color: themeColors.textInverse,
    },
  });