export function formatDateKey(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function addDays(date: Date, days: number): Date {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate() + days);
}

export function getLocalToday(): Date {
  const now = new Date();
  return new Date(now.getFullYear(), now.getMonth(), now.getDate());
}

export interface HeatmapCell {
  dateKey: string;
  date: Date;
  isToday: boolean;
  isFuture: boolean;
}

/**
 * Builds `numWeeks` columns (oldest -> newest) where each column has 7 rows (Mon -> Sun).
 */
export function buildHeatmapColumns(numWeeks: number, today: Date): HeatmapCell[][] {
  const todayKey = formatDateKey(today);
  // Monday = 0, Tuesday = 1, ..., Sunday = 6
  const todayMonIndex = (today.getDay() + 6) % 7;
  const currentWeekMonday = addDays(today, -todayMonIndex);
  const startMonday = addDays(currentWeekMonday, -(numWeeks - 1) * 7);

  const columns: HeatmapCell[][] = [];

  for (let w = 0; w < numWeeks; w++) {
    const col: HeatmapCell[] = [];
    for (let r = 0; r < 7; r++) {
      const cellDate = addDays(startMonday, w * 7 + r);
      const dateKey = formatDateKey(cellDate);
      col.push({
        dateKey,
        date: cellDate,
        isToday: dateKey === todayKey,
        isFuture: dateKey > todayKey,
      });
    }
    columns.push(col);
  }

  return columns;
}

/**
 * Computes current active streak ending today (or yesterday if today is not yet checked).
 */
export function calculateStreak(
  completions: Record<string, boolean>,
  today: Date
): number {
  const todayKey = formatDateKey(today);
  let cursor = today;

  if (!completions[todayKey]) {
    const yesterday = addDays(today, -1);
    const yesterdayKey = formatDateKey(yesterday);
    if (!completions[yesterdayKey]) {
      return 0;
    }
    cursor = yesterday;
  }

  let streak = 0;
  // Cap loop safely at 10 years
  for (let i = 0; i < 3650; i++) {
    const key = formatDateKey(cursor);
    if (completions[key]) {
      streak += 1;
      cursor = addDays(cursor, -1);
    } else {
      break;
    }
  }

  return streak;
}

const SHORT_WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const SHORT_MONTHS = [
  'Jan',
  'Feb',
  'Mar',
  'Apr',
  'May',
  'Jun',
  'Jul',
  'Aug',
  'Sep',
  'Oct',
  'Nov',
  'Dec',
];

export function formatHeaderDate(date: Date): string {
  return `${SHORT_WEEKDAYS[date.getDay()]}, ${SHORT_MONTHS[date.getMonth()]} ${date.getDate()}`;
}

export function formatTooltipDate(date: Date): string {
  return `${SHORT_WEEKDAYS[date.getDay()]}, ${SHORT_MONTHS[date.getMonth()]} ${date.getDate()}, ${date.getFullYear()}`;
}
