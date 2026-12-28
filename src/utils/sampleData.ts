import { ACCENT_COLORS, AccentColor, HABIT_ICON_OPTIONS, Habit, HabitIconName } from '../types/habit';
import { addDays, formatDateKey, getLocalToday } from './dates';

export const STORAGE_KEY = 'habitrail_habits_v1';

const VALID_ICONS = new Set<string>(HABIT_ICON_OPTIONS.map((o) => o.id));
const VALID_COLORS = new Set<string>(Object.keys(ACCENT_COLORS));

function pseudoRandom(seed: number): number {
  const x = Math.sin(seed * 9301 + 49297) * 233280;
  return x - Math.floor(x);
}

/**
 * Generates 3 realistic sample habits populated across the last 28 weeks
 * with natural streaks ending yesterday/today.
 */
export function createSampleHabits(): Habit[] {
  const today = getLocalToday();
  const totalDays = 52 * 7;

  // 1. Deep Work (Violet) - strong weekday consistency + 9-day streak ending yesterday
  const deepWorkCompletions: Record<string, boolean> = {};
  for (let offset = totalDays; offset >= 1; offset--) {
    const d = addDays(today, -offset);
    const dayOfWeek = d.getDay();
    const isWeekday = dayOfWeek >= 1 && dayOfWeek <= 5;
    const key = formatDateKey(d);
    if (offset <= 9) {
      deepWorkCompletions[key] = true;
    } else if (offset === 10) {
      deepWorkCompletions[key] = false;
    } else {
      const threshold = isWeekday ? 0.8 : 0.35;
      if (pseudoRandom(offset * 13 + 7) < threshold) {
        deepWorkCompletions[key] = true;
      }
    }
  }

  // 2. Morning Run (Emerald) - 4-5x/week pattern + 5-day streak ending today
  const runCompletions: Record<string, boolean> = {};
  for (let offset = totalDays; offset >= 0; offset--) {
    const d = addDays(today, -offset);
    const key = formatDateKey(d);
    if (offset <= 4) {
      runCompletions[key] = true;
    } else if (offset === 5) {
      runCompletions[key] = false;
    } else {
      if (pseudoRandom(offset * 29 + 3) < 0.64) {
        runCompletions[key] = true;
      }
    }
  }

  // 3. Read 20 Pages (Cyan) - steady evening habit + 12-day streak ending yesterday
  const readCompletions: Record<string, boolean> = {};
  for (let offset = totalDays; offset >= 1; offset--) {
    const d = addDays(today, -offset);
    const key = formatDateKey(d);
    if (offset <= 12) {
      readCompletions[key] = true;
    } else if (offset === 13) {
      readCompletions[key] = false;
    } else {
      if (pseudoRandom(offset * 41 + 19) < 0.72) {
        readCompletions[key] = true;
      }
    }
  }

  const nowIso = new Date().toISOString();

  return [
    {
      id: 'habit-deep-work',
      name: 'Deep Work (90m)',
      icon: 'brain',
      color: 'violet',
      completions: deepWorkCompletions,
      createdAt: nowIso,
    },
    {
      id: 'habit-morning-run',
      name: 'Morning Run',
      icon: 'footprints',
      color: 'emerald',
      completions: runCompletions,
      createdAt: nowIso,
    },
    {
      id: 'habit-read-pages',
      name: 'Read 20 Pages',
      icon: 'book-open',
      color: 'cyan',
      completions: readCompletions,
      createdAt: nowIso,
    },
  ];
}

export function loadHabits(): Habit[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      const sample = createSampleHabits();
      saveHabits(sample);
      return sample;
    }
    const parsed = JSON.parse(raw);
    const validated = validateHabitsPayload(parsed);
    if (validated) {
      return validated;
    }
  } catch {
    // Fall through to sample data if storage is corrupted
  }
  const sample = createSampleHabits();
  saveHabits(sample);
  return sample;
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
      for (const [k, v] of Object.entries(obj.completions as Record<string, unknown>)) {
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
        typeof obj.createdAt === 'string' ? obj.createdAt : new Date().toISOString(),
    });
  }

  return result;
}
