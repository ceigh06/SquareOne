export type AccentColor =
  | 'emerald'
  | 'cyan'
  | 'violet'
  | 'amber'
  | 'rose'
  | 'blue';

export type HabitIconName =
  | 'brain'
  | 'footprints'
  | 'book-open'
  | 'dumbbell'
  | 'droplets'
  | 'code'
  | 'moon'
  | 'flame'
  | 'music'
  | 'pencil'
  | 'coffee'
  | 'heart';

export interface Habit {
  id: string;
  name: string;
  icon: HabitIconName;
  color: AccentColor;
  /** Map of YYYY-MM-DD local date strings to completion boolean */
  completions: Record<string, boolean>;
  createdAt: string;
}

export interface AccentPalette {
  id: AccentColor;
  label: string;
  hex: string;
  badgeBg: string;
  badgeBorder: string;
  checkText: string;
}

export const ACCENT_COLORS: Record<AccentColor, AccentPalette> = {
  emerald: {
    id: 'emerald',
    label: 'Emerald',
    hex: '#10B981',
    badgeBg: 'rgba(16, 185, 129, 0.14)',
    badgeBorder: 'rgba(16, 185, 129, 0.28)',
    checkText: '#052E16',
  },
  cyan: {
    id: 'cyan',
    label: 'Cyan',
    hex: '#06B6D4',
    badgeBg: 'rgba(6, 182, 212, 0.14)',
    badgeBorder: 'rgba(6, 182, 212, 0.28)',
    checkText: '#083344',
  },
  violet: {
    id: 'violet',
    label: 'Violet',
    hex: '#8B5CF6',
    badgeBg: 'rgba(139, 92, 246, 0.15)',
    badgeBorder: 'rgba(139, 92, 246, 0.30)',
    checkText: '#FFFFFF',
  },
  amber: {
    id: 'amber',
    label: 'Amber',
    hex: '#F59E0B',
    badgeBg: 'rgba(245, 158, 11, 0.14)',
    badgeBorder: 'rgba(245, 158, 11, 0.28)',
    checkText: '#451A03',
  },
  rose: {
    id: 'rose',
    label: 'Rose',
    hex: '#F43F5E',
    badgeBg: 'rgba(244, 63, 94, 0.14)',
    badgeBorder: 'rgba(244, 63, 94, 0.28)',
    checkText: '#FFFFFF',
  },
  blue: {
    id: 'blue',
    label: 'Blue',
    hex: '#3B82F6',
    badgeBg: 'rgba(59, 130, 246, 0.15)',
    badgeBorder: 'rgba(59, 130, 246, 0.30)',
    checkText: '#FFFFFF',
  },
};

export const ACCENT_LIST: AccentPalette[] = Object.values(ACCENT_COLORS);

export const HABIT_ICON_OPTIONS: { id: HabitIconName; label: string }[] = [
  { id: 'brain', label: 'Focus' },
  { id: 'footprints', label: 'Run' },
  { id: 'book-open', label: 'Read' },
  { id: 'dumbbell', label: 'Lift' },
  { id: 'droplets', label: 'Water' },
  { id: 'code', label: 'Code' },
  { id: 'moon', label: 'Sleep' },
  { id: 'flame', label: 'Energy' },
  { id: 'music', label: 'Music' },
  { id: 'pencil', label: 'Write' },
  { id: 'coffee', label: 'Routine' },
  { id: 'heart', label: 'Health' },
];
