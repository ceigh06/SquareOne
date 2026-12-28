import { Habit } from '../types/habit';

export type BudgetSplitMode = 'equal' | 'weighted';
export type HabitWeight = 1 | 2 | 3;

export interface TimeBudgetConfig {
  totalMinutes: number;
  splitMode: BudgetSplitMode;
  selectedIds: string[];
  weights: Record<string, HabitWeight>;
}

export const TIME_BUDGET_STORAGE_KEY = 'habitrail_time_budget_v1';

export const PRESET_MINUTES = [15, 30, 45, 60, 90, 120] as const;

export const WEIGHT_OPTIONS: { value: HabitWeight; label: string; short: string }[] = [
  { value: 1, label: 'Light', short: '1x' },
  { value: 2, label: 'Normal', short: '2x' },
  { value: 3, label: 'Heavy', short: '3x' },
];

export function loadTimeBudgetConfig(habits: Habit[]): TimeBudgetConfig {
  const defaultConfig: TimeBudgetConfig = {
    totalMinutes: 60,
    splitMode: 'equal',
    selectedIds: habits.map((h) => h.id),
    weights: {},
  };

  try {
    const raw = localStorage.getItem(TIME_BUDGET_STORAGE_KEY);
    if (!raw) return defaultConfig;
    const parsed = JSON.parse(raw) as Partial<TimeBudgetConfig>;

    const totalMinutes =
      typeof parsed.totalMinutes === 'number' &&
      Number.isFinite(parsed.totalMinutes) &&
      parsed.totalMinutes >= 1 &&
      parsed.totalMinutes <= 1440
        ? Math.round(parsed.totalMinutes)
        : 60;

    const splitMode: BudgetSplitMode =
      parsed.splitMode === 'weighted' ? 'weighted' : 'equal';

    const validHabitIds = new Set(habits.map((h) => h.id));
    const selectedIds = Array.isArray(parsed.selectedIds)
      ? parsed.selectedIds.filter(
          (id): id is string => typeof id === 'string' && validHabitIds.has(id)
        )
      : defaultConfig.selectedIds;

    const weights: Record<string, HabitWeight> = {};
    if (parsed.weights && typeof parsed.weights === 'object') {
      for (const [id, w] of Object.entries(parsed.weights)) {
        if (validHabitIds.has(id) && (w === 1 || w === 2 || w === 3)) {
          weights[id] = w;
        }
      }
    }

    return { totalMinutes, splitMode, selectedIds, weights };
  } catch {
    return defaultConfig;
  }
}

export function saveTimeBudgetConfig(config: TimeBudgetConfig): void {
  try {
    localStorage.setItem(TIME_BUDGET_STORAGE_KEY, JSON.stringify(config));
  } catch {
    // Ignore storage errors
  }
}

/**
 * Distributes `totalMinutes` across selected habits using largest-remainder
 * integer rounding so allocated minutes always sum exactly to `totalMinutes`.
 */
export function allocateMinutes(
  totalMinutes: number,
  selectedHabits: Habit[],
  splitMode: BudgetSplitMode,
  weights: Record<string, HabitWeight>
): Record<string, number> {
  const result: Record<string, number> = {};
  if (selectedHabits.length === 0 || totalMinutes <= 0) {
    return result;
  }

  const safeTotal = Math.max(0, Math.round(totalMinutes));
  const rawWeights = selectedHabits.map((h) =>
    splitMode === 'weighted' ? (weights[h.id] ?? 2) : 1
  );
  const weightSum = rawWeights.reduce((acc, w) => acc + w, 0);

  if (weightSum <= 0) return result;

  const entries = selectedHabits.map((habit, idx) => {
    const exact = (safeTotal * rawWeights[idx]) / weightSum;
    const floored = Math.floor(exact);
    return {
      id: habit.id,
      floored,
      fraction: exact - floored,
      idx,
    };
  });

  let remainder =
    safeTotal - entries.reduce((acc, item) => acc + item.floored, 0);

  const byFraction = [...entries].sort((a, b) => {
    if (b.fraction !== a.fraction) return b.fraction - a.fraction;
    return a.idx - b.idx;
  });

  for (const item of byFraction) {
    if (remainder <= 0) break;
    item.floored += 1;
    remainder -= 1;
  }

  for (const item of entries) {
    result[item.id] = item.floored;
  }

  return result;
}

export function formatCountdown(totalSeconds: number): string {
  const clamped = Math.max(0, Math.floor(totalSeconds));
  const mins = Math.floor(clamped / 60);
  const secs = clamped % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export interface FocusTodoItem {
  habitId: string;
  minutes: number;
}

export interface FocusTodoState {
  dateKey: string;
  totalMinutes: number;
  items: FocusTodoItem[];
}

export const FOCUS_TODO_STORAGE_KEY = 'habitrail_focus_todo_v1';

export function loadFocusTodo(
  todayKey: string,
  habits: Habit[]
): FocusTodoState | null {
  try {
    const raw = localStorage.getItem(FOCUS_TODO_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<FocusTodoState>;
    if (parsed.dateKey !== todayKey || !Array.isArray(parsed.items)) {
      return null;
    }
    const validIds = new Set(habits.map((h) => h.id));
    const cleanItems = parsed.items.filter(
      (item): item is FocusTodoItem =>
        Boolean(item) &&
        typeof item.habitId === 'string' &&
        validIds.has(item.habitId) &&
        typeof item.minutes === 'number' &&
        item.minutes > 0
    );
    if (cleanItems.length === 0) return null;
    return {
      dateKey: todayKey,
      totalMinutes:
        typeof parsed.totalMinutes === 'number'
          ? parsed.totalMinutes
          : cleanItems.reduce((acc, i) => acc + i.minutes, 0),
      items: cleanItems,
    };
  } catch {
    return null;
  }
}

export function saveFocusTodo(state: FocusTodoState | null): void {
  try {
    if (!state || state.items.length === 0) {
      localStorage.removeItem(FOCUS_TODO_STORAGE_KEY);
      return;
    }
    localStorage.setItem(FOCUS_TODO_STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage errors
  }
}

