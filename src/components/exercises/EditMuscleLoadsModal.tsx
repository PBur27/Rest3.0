import React, { useCallback } from "react";
import {
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { useUserSettingsStore } from "@/store/userSettingsStore";
import { useExerciseStore } from "@/store/exerciseStore";
import { colors } from "@/constants/themes";
import { Exercise, MuscleLoad } from "@/types/models";
import MuscleLoadEditor from "@/components/exercises/MuscleLoadEditor";

interface EditMuscleLoadsModalProps {
  /** The custom exercise being edited; pass null to close the modal. */
  exercise: Exercise | null;
  onClose: () => void;
}

export default function EditMuscleLoadsModal({
  exercise,
  onClose,
}: EditMuscleLoadsModalProps) {
  const { theme } = useUserSettingsStore();
  const styles = createStyles(colors[theme]);

  // The editor only reports fully valid, normalized loads via onConfirm,
  // so confirming here can persist directly.
  const handleConfirm = useCallback(
    (loads: MuscleLoad[]) => {
      if (!exercise) return;
      useExerciseStore
        .getState()
        .updateExerciseMuscleLoads(exercise.id, loads);
      onClose();
    },
    [exercise, onClose],
  );

  return (
    <Modal
      visible={exercise !== null}
      transparent
      animationType="slide"
      onRequestClose={onClose}
    >
      <View style={styles.backdrop}>
        <KeyboardAvoidingView
          style={styles.keyboardView}
          behavior={Platform.OS === "ios" ? "padding" : undefined}
        >
          <View style={styles.modalCard}>
            <View style={styles.headerRow}>
              <Text style={styles.title} numberOfLines={1}>
                {exercise ? `Muscle loads — ${exercise.name}` : "Muscle loads"}
              </Text>
              <Pressable onPress={onClose} style={styles.closeButton}>
                <Text style={styles.closeText}>✕</Text>
              </Pressable>
            </View>

            <ScrollView style={styles.scrollView} keyboardShouldPersistTaps="handled">
              {/* key forces a fresh editor (state) per exercise */}
              <MuscleLoadEditor
                key={exercise?.id ?? "none"}
                initialLoads={exercise?.muscleLoads}
                onConfirm={handleConfirm}
                confirmLabel="Save Changes"
              />
            </ScrollView>
          </View>
        </KeyboardAvoidingView>
      </View>
    </Modal>
  );
}

const createStyles = (themeColors: (typeof colors)["light" | "dark"]) =>
  StyleSheet.create({
    backdrop: {
      flex: 1,
      backgroundColor: "rgba(0, 0, 0, 0.45)",
      justifyContent: "center",
      padding: 16,
    },
    keyboardView: {
      width: "100%",
      alignItems: "center",
    },
    modalCard: {
      width: "100%",
      maxWidth: 480,
      backgroundColor: themeColors.background,
      borderRadius: 20,
      padding: 20,
      shadowColor: "#000",
      shadowOpacity: 0.15,
      shadowRadius: 16,
      shadowOffset: { width: 0, height: 8 },
      elevation: 6,
    },
    headerRow: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "space-between",
      marginBottom: 16,
    },
    title: {
      fontSize: 20,
      fontWeight: "700",
      color: themeColors.textPrimary,
      flex: 1,
    },
    closeButton: {
      padding: 6,
    },
    closeText: {
      fontSize: 20,
      color: themeColors.textPrimary,
    },
    scrollView: {
      maxHeight: "75%",
    },
  });