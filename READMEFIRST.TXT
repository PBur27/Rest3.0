Analysis complete — TypeScript check passes (exit 0) and both test suites pass (2/2, ~84% line coverage on tested files). Here's my full assessment and proposed roadmap.

---

## 📊 Current State Analysis

**Rest3.0** is an Expo (SDK 57) + React Native 0.86 fitness recovery tracker. The architecture is solid for its age:

- **Stack**: Expo Router (tabs), Zustand + MMKV persistence, react-native-svg body map, Jest/ts-jest, Husky pre-commit (`npm run check`), TypeScript strict mode with `@/*` aliases
- **Core loop is working**: log workout/sleep/diet → daily log store → `calculate7DayNetExertion` (7-day decayed load with recovery-modulated decay) → `mapExertionLevelsToOrganism` → color-coded front/back body SVGs on Home
- **Well-done parts**: pure calculation utilities are separated from stores, seed-on-rehydrate for default exercises, archived-exercise flag on the model, tests for the two hardest utilities

## 🐛 Bugs & Smells Found (verified in code)

| # | Issue | Location |
|---|-------|----------|
| 1 | **MMKV ID mismatch**: `storageTool` opens `"user-settings-storage"` but the real store uses `"user-settings"` → "Wipe all data" silently **doesn't wipe settings** | `src/utilities/storageTool.ts:5` vs `userSettingsStore.ts:6` |
| 2 | **Archived exercises still shown**: `ExerciseCatalog` filter ignores `isArchived` (model comment says it shouldn't); `RecoveryLogModal` picker also lists archived exercises | `ExerciseCatalog.tsx:19-27`, `RecoveryLogModal.tsx:146` |
| 3 | **Dead code**: `exertionStore.ts` is never imported anywhere (Home computes exertion directly) | `src/store/exertionStore.ts` |
| 4 | ~~**Custom exercises contribute zero exertion**~~ ✅ **Fixed** — `MuscleLoadEditor` + `updateExerciseMuscleLoads` landed (see roadmap item 8) | `AddExercise.tsx`, `MuscleLoadEditor.tsx`, `exerciseStore.ts` |
| 5 | **No UI for archive**: `exerciseStore.deleteExercise` (archive) exists but no screen calls it | `exerciseStore.ts:40` |
| 6 | **Delete-log functions unused**: `deleteExerciseFromDate`, `deleteSleepFromDate`, etc. exist in store but `HistoryDetailsModal` is read-only | `dailyLogStore.ts`, `HistoryDetailsModal.tsx` |
| 7 | **Sleep/meals accumulate on re-log**: logging sleep twice sums both entries (15h sleep!) — likely should replace or be per-entry | `recoveryCalculation.ts:21-23` |
| 8 | **Unvalidated numeric inputs**: intensity has no 0–1 clamp/NaN guard (`Number("abc")` → NaN propagates into load history) | `RecoveryLogModal.tsx:59-83` |
| 9 | **ProfileScreen input handling**: `if (value)` prevents clearing a field; every keystroke recomputes goals; `{...profile}` spreads a possibly-null profile | `ProfileScreen.tsx:30-48` |
| 10 | **Recompute per render**: `calculate7DayNetExertion` runs on every HomeScreen render with no `useMemo`, plus a leftover `console.log(organism)` | `HomeScreen.tsx:23-25` |
| 11 | **Missing day = terrible recovery**: `getRecoveryCalculationInput` defaults `sleepHours: 0` for unlogged days → recovery index tanks → but baseline logic is inconsistent between the two consumers | `recoveryCalculation.ts:21-22` |
| 12 | **Comment/code drift**: "Athletic baseline (2g/kg)" but code computes `1.2 * multiplier`; misleading math comment in the 7-day test | `userProfileStore.ts:31`, `calculate7DayNetExertion.test.ts:47` |
| 13 | **Language setting is a no-op**: stored but never used (no i18n) | `userSettingsStore.ts` |
| 14 | **Jest environment is `node`**: `@testing-library/react-native` is installed but component tests can't run; coverage thresholds not enforced | `jest.config.ts` |
| 15 | Housekeeping: uncommitted `package-lock.json` change in working tree; `app.json` pins `userInterfaceStyle: "light"` despite a dark theme | repo root |

## 🗺️ Proposed Roadmap (in recommended order)

### Phase 1 — Correctness & cleanup *(small, high-value)*
1. Fix the MMKV ID mismatch in `storageTool.ts`
2. Filter `isArchived` in `ExerciseCatalog` + `RecoveryLogModal` picker
3. Delete or wire up `exertionStore` (I'd delete it — Home's direct computation is better)
4. Add `useMemo` around exertion calc in HomeScreen; remove debug logs
5. Input validation in `RecoveryLogModal` (clamp intensity 0–1, guard NaN/calories/hours)
6. Decide sleep/diet entry semantics (my suggestion: append meals, **replace** sleep for the night) + fix comments/test comment
7. Commit or revert the `package-lock.json` diff

### Phase 2 — Data & logging UX *(the app's core value)*
8. ~~**Custom exercise muscle-load editor**~~ ✅ **Done** — `MUSCLE_GROUPS` constant, `normalizeMuscleLoads` utility (+tests), `MuscleLoadEditor` component wired into `AddExercise`, `updateExerciseMuscleLoads` store action (custom-only), tap-to-edit modal on catalog cards
9. **Date selection in the log modal** (log last night's sleep this morning, fix yesterday's meals) — the data model already supports it via `dateString`
10. **Edit/delete log entries** in `HistoryDetailsModal` (store functions already exist)
11. Archive/unarchive UI in the catalog
12. **Onboarding**: profile is `null` until Profile screen is touched → recovery silently uses hardcoded defaults; add a first-run profile setup

### Phase 3 — Quality & testing
13. Tests for `recoveryCalculation`, `dates`, `mapExertionLevelsToOrganism`, `dailyLogStore` (pure logic, quick wins)
14. Set up RNTL properly (react-native jest preset) for component smoke tests
15. Enforce `coverageThreshold` in `jest.config.ts`
16. GitHub Actions CI running `npm run check` + `jest` (currently only local Husky)

### Phase 4 — Features & polish
17. i18n (English/Polish setting is already there — `expo-localization` + a small dictionary, or `i18next`)
18. Data export/import (JSON backup) — MMKV data is unrecoverable if lost
19. Home body map: tap a muscle group → exertion details/legend; fix the absolute-positioning layout hack
20. Trends view: recovery index & net exertion over time on History
21. System theme support + `userInterfaceStyle: "automatic"`

---

**My recommendation**: start with Phase 1 (all fixes are small, self-contained, and two are actual bugs), then Phase 2 items 8–9 which unlock the app's real utility.

Want me to proceed with any of these? If you switch to Act mode, I can knock out all of Phase 1 in one go, or you can pick specific items (e.g., "just the bugs", or "Phase 2 first").