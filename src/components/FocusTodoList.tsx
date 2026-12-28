import { Check, ListTodo, Play, X } from 'lucide-react';
import { ACCENT_COLORS, Habit } from '../types/habit';
import { formatDateKey } from '../utils/dates';
import { FocusTodoState, formatCountdown } from '../utils/timeBudget';
import { FocusTimerState } from './FocusTimerModal';
import { HabitIcon } from './HabitIcon';

interface FocusTodoListProps {
  todoState: FocusTodoState;
  habits: Habit[];
  today: Date;
  activeTimer: FocusTimerState | null;
  onStartTimer: (habitId: string, minutes: number) => void;
  onOpenActiveTimer: () => void;
  onToggleDoneToday: (habitId: string) => void;
  onClearPlan: () => void;
}

export function FocusTodoList({
  todoState,
  habits,
  today,
  activeTimer,
  onStartTimer,
  onOpenActiveTimer,
  onToggleDoneToday,
  onClearPlan,
}: FocusTodoListProps) {
  const todayKey = formatDateKey(today);
  const habitMap = new Map(habits.map((h) => [h.id, h]));

  const validItems = todoState.items.filter((item) =>
    habitMap.has(item.habitId)
  );
  if (validItems.length === 0) return null;

  const completedCount = validItems.filter((item) =>
    Boolean(habitMap.get(item.habitId)?.completions[todayKey])
  ).length;

  return (
    <section
      aria-label="Today's Focus To-Do"
      className="animate-popover mb-2.5 rounded-2xl border border-[var(--color-border-subtle)] bg-[var(--color-bg-surface)] p-2.5"
    >
      {/* Header */}
      <div className="mb-2 flex items-center justify-between gap-2">
        <div className="flex min-w-0 items-center gap-1.5">
          <ListTodo
            size={13}
            className="shrink-0 text-[var(--color-accent-solid)]"
          />
          <h2 className="min-w-0 truncate text-xs font-semibold text-[var(--color-text-primary)]">
            Focus To-Do
          </h2>
          <span className="shrink-0 font-mono text-[10px] tabular-nums text-[var(--color-text-muted)]">
            {completedCount}/{validItems.length}
          </span>
        </div>

        <button
          type="button"
          onClick={onClearPlan}
          title="Clear Focus To-Do"
          aria-label="Clear Focus To-Do"
          className="shrink-0 rounded-[6px] p-0.5 text-[var(--color-text-muted)] hover:bg-[var(--color-bg-elevated)] hover:text-[var(--color-text-primary)] focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[var(--color-text-primary)]"
        >
          <X size={13} className="shrink-0" />
        </button>
      </div>

      {/* Confirmed To-Do Rows (outer 16px - p-2.5 10px = 6px) */}
      <div className="flex flex-col gap-1.5">
        {validItems.map((item) => {
          const habit = habitMap.get(item.habitId)!;
          const accent = ACCENT_COLORS[habit.color];
          const isDone = Boolean(habit.completions[todayKey]);
          const isThisTimer =
            activeTimer?.habitId === habit.id &&
            activeTimer.remainingSeconds > 0;

          return (
            <div
              key={habit.id}
              className={`flex items-center justify-between gap-2 rounded-[6px] border px-2.5 py-2 ${
                isThisTimer
                  ? 'border-[var(--color-border-strong)] bg-[var(--color-bg-inset)]'
                  : isDone
                  ? 'border-[var(--color-border-subtle)] bg-[var(--color-bg-canvas)] opacity-75'
                  : 'border-[var(--color-border-subtle)] bg-[var(--color-bg-canvas)]'
              }`}
            >
              <div className="flex min-w-0 flex-1 items-center gap-2">
                {/* Check-off button */}
                <button
                  type="button"
                  onClick={() => onToggleDoneToday(habit.id)}
                  aria-label={
                    isDone
                      ? `Unmark ${habit.name} for today`
                      : `Mark ${habit.name} done for today`
                  }
                  aria-pressed={isDone}
                  style={
                    isDone
                      ? {
                          backgroundColor: accent.hex,
                          borderColor: accent.hex,
                          color: accent.checkText,
                        }
                      : undefined
                  }
                  className={`flex h-4 w-4 shrink-0 items-center justify-center rounded-full border focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-text-primary)] ${
                    isDone
                      ? ''
                      : 'border-[var(--color-border-strong)] bg-[var(--color-bg-surface)] text-transparent hover:border-[var(--color-text-secondary)]'
                  }`}
                >
                  <Check size={10} strokeWidth={3} className="shrink-0" />
                </button>

                <span style={{ color: accent.hex }} className="shrink-0">
                  <HabitIcon
                    name={habit.icon}
                    size={13}
                    className="shrink-0"
                  />
                </span>

                <span
                  className={`min-w-0 truncate text-xs font-medium ${
                    isDone
                      ? 'text-[var(--color-text-muted)] line-through'
                      : 'text-[var(--color-text-primary)]'
                  }`}
                >
                  {habit.name}
                </span>
              </div>

              <div className="flex shrink-0 items-center gap-1.5">
                <span className="font-mono text-[11px] tabular-nums text-[var(--color-text-secondary)]">
                  {item.minutes} min
                </span>

                {isThisTimer && activeTimer ? (
                  <button
                    type="button"
                    onClick={onOpenActiveTimer}
                    style={{
                      borderColor: accent.hex,
                      backgroundColor: accent.badgeBg,
                      color: accent.hex,
                    }}
                    className="inline-flex items-center gap-1 rounded-[4px] border px-1.5 py-0.5 font-mono text-[10px] font-semibold tabular-nums hover:opacity-90 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[var(--color-text-primary)]"
                  >
                    <span>{formatCountdown(activeTimer.remainingSeconds)}</span>
                  </button>
                ) : isDone ? (
                  <span className="inline-flex items-center gap-1 rounded-[4px] border border-[var(--color-border-subtle)] bg-[var(--color-bg-elevated)] px-1.5 py-0.5 text-[10px] font-medium text-[var(--color-accent-solid)]">
                    <Check size={10} strokeWidth={2.5} className="shrink-0" />
                    <span>Done</span>
                  </span>
                ) : (
                  <button
                    type="button"
                    onClick={() => onStartTimer(habit.id, item.minutes)}
                    aria-label={`Start ${item.minutes} minute timer for ${habit.name}`}
                    className="inline-flex items-center gap-1 rounded-[4px] border border-[var(--color-border-elevated)] bg-[var(--color-bg-elevated)] px-2 py-0.5 text-[10px] font-medium text-[var(--color-text-primary)] hover:border-[var(--color-border-strong)] hover:bg-[var(--color-bg-cell-empty)] focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[var(--color-text-primary)]"
                  >
                    <Play size={9} fill="currentColor" className="shrink-0" />
                    <span>Start</span>
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
