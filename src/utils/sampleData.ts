import {
  ACCENT_COLORS,
  AccentColor,
  HABIT_ICON_OPTIONS,
  Habit,
  HabitIconName,
} from '../types/habit';

export const STORAGE_KEY = 'habitrail_habits_v1';

const VALID_ICONS = new Set<string>(HABIT_ICON_OPTIONS.map((o) => o.id));
const VALID_COLORS = new Set<string>(Object.keys(ACCENT_COLORS));
const SAMPLE_HABIT_IDS = new Set([
  'habit-deep-work',
  'habit-morning-run',
  'habit-read-pages',
]);

export function loadHabits(): Habit[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      return [];
    }
    const parsed = JSON.parse(raw);
    const validated = validateHabitsPayload(parsed);
    if (validated) {
      const cleaned = validated.filter((h) => !SAMPLE_HABIT_IDS.has(h.id));
      if (cleaned.length !== validated.length) {
        saveHabits(cleaned);
      }
      return cleaned;
    }
  } catch {
    // Fall through to empty list if storage is corrupted
  }
  return [];
}

export function saveHabits(habits: Habit[]): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(habits));
  } catch {
    // Ignore storage quota errors silently
  }
}

export function validateHabitsPayload(data: unknown): Habit[] | null {
  if (!Array.isArray(data)) return null;

  const result: Habit[] = [];
  for (const item of data) {
    if (!item || typeof item !== 'object') return null;
    const obj = item as Record<string, unknown>;
    if (typeof obj.id !== 'string' || !obj.id.trim()) return null;
    if (typeof obj.name !== 'string' || !obj.name.trim()) return null;

    const icon: HabitIconName =
      typeof obj.icon === 'string' && VALID_ICONS.has(obj.icon)
        ? (obj.icon as HabitIconName)
        : 'flame';

    const color: AccentColor =
      typeof obj.color === 'string' && VALID_COLORS.has(obj.color)
        ? (obj.color as AccentColor)
        : 'emerald';

    const cleanCompletions: Record<string, boolean> = {};
    if (obj.completions && typeof obj.completions === 'object') {
      for (const [k, v] of Object.entries(
        obj.completions as Record<string, unknown>
      )) {
        if (/^\d{4}-\d{2}-\d{2}$/.test(k) && v === true) {
          cleanCompletions[k] = true;
        }
      }
    }

    result.push({
      id: obj.id,
      name: obj.name.trim().slice(0, 60),
      icon,
      color,
      completions: cleanCompletions,
      createdAt:
        typeof obj.createdAt === 'string'
          ? obj.createdAt
          : new Date().toISOString(),
    });
  }

  return result;
}
