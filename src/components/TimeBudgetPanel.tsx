import { Check, Timer, X } from 'lucide-react';
import { ACCENT_COLORS, Habit } from '../types/habit';
import { formatDateKey } from '../utils/dates';
import {
  allocateMinutes,
  BudgetSplitMode,
  FocusTodoItem,
  HabitWeight,
  TimeBudgetConfig,
  WEIGHT_OPTIONS,
} from '../utils/timeBudget';
import { HabitIcon } from './HabitIcon';
import { TimeDial } from './TimeDial';

interface TimeBudgetPanelProps {
  habits: Habit[];
  today: Date;
  config: TimeBudgetConfig;
  onChangeConfig: (next: TimeBudgetConfig) => void;
  onConfirmPlan: (items: FocusTodoItem[], totalMinutes: number) => void;
  onClose: () => void;
}

export function TimeBudgetPanel({
  habits,
  today,
  config,
  onChangeConfig,
  onConfirmPlan,
  onClose,
}: TimeBudgetPanelProps) {
  const todayKey = formatDateKey(today);
  const selectedSet = new Set(config.selectedIds);
  const selectedHabits = habits.filter((h) => selectedSet.has(h.id));

  const effectiveMinutes = Math.max(0, config.totalMinutes);
  const allocations = allocateMinutes(
    effectiveMinutes,
    selectedHabits,
    config.splitMode,
    config.weights
  );

  const handleToggleHabit = (habitId: string) => {
    const nextSelected = selectedSet.has(habitId)
      ? config.selectedIds.filter((id) => id !== habitId)
      : [...config.selectedIds, habitId];
    onChangeConfig({ ...config, selectedIds: nextSelected });
  };

  const handleSplitMode = (mode: BudgetSplitMode) => {
    onChangeConfig({ ...config, splitMode: mode });
  };

  const handleWeightChange = (habitId: string, weight: HabitWeight) => {
    onChangeConfig({
      ...config,
      weights: { ...config.weights, [habitId]: weight },
    });
  };

  const plannedItems: FocusTodoItem[] = selectedHabits
    .map((h) => ({
      habitId: h.id,
      minutes: allocations[h.id] ?? 0,
    }))
    .filter((item) => item.minutes > 0);

  const canConfirm = plannedItems.length > 0 && effectiveMinutes > 0;

  return (
    <section
      aria-label="Time Budget Split"
      className="animate-popover mb-2.5 rounded-2xl border border-[var(--color-border-elevated)] bg-[var(--color-bg-surface)] p-2.5 shadow-2xl"
    >
      {/* Panel Header */}
      <div className="mb-2 flex items-center justify-between gap-2">
        <div className="flex min-w-0 items-center gap-1.5">
          <Timer
            size={13}
            className="shrink-0 text-[var(--color-text-secondary)]"
          />
          <h2 className="min-w-0 truncate text-xs font-semibold text-[var(--color-text-primary)]">
            Time Budget Split
          </h2>
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label="Close Time Budget Split"
          className="shrink-0 rounded-[6px] p-0.5 text-[var(--color-text-muted)] hover:bg-[var(--color-bg-elevated)] hover:text-[var(--color-text-primary)] focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[var(--color-text-primary)]"
        >
          <X size={14} className="shrink-0" />
        </button>
      </div>

      {/* Rotary Time Dial (outer 16px - p-2.5 10px = 6px) */}
      <div className="mb-2 flex justify-center rounded-[6px] border border-[var(--color-border-subtle)] bg-[var(--color-bg-canvas)] py-2.5">
        <TimeDial
          minutes={effectiveMinutes}
          onChange={(mins) =>
            onChangeConfig({ ...config, totalMinutes: mins })
          }
        />
      </div>

      {/* Split Mode Toggle */}
      <div className="mb-2 grid grid-cols-2 gap-1 rounded-[6px] border border-[var(--color-border-subtle)] bg-[var(--color-bg-canvas)] p-0.5">
        <button
          type="button"
          onClick={() => handleSplitMode('equal')}
          aria-pressed={config.splitMode === 'equal'}
          className={`rounded-[4px] py-1 text-[11px] font-medium focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[var(--color-text-primary)] ${
            config.splitMode === 'equal'
              ? 'bg-[var(--color-bg-elevated)] text-[var(--color-text-primary)] shadow-sm'
              : 'text-[var(--color-text-muted)] hover:text-[var(--color-text-primary)]'
          }`}
        >
          Equal Split
        </button>
        <button
          type="button"
          onClick={() => handleSplitMode('weighted')}
          aria-pressed={config.splitMode === 'weighted'}
          className={`rounded-[4px] py-1 text-[11px] font-medium focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[var(--color-text-primary)] ${
            config.splitMode === 'weighted'
              ? 'bg-[var(--color-bg-elevated)] text-[var(--color-text-primary)] shadow-sm'
              : 'text-[var(--color-text-muted)] hover:text-[var(--color-text-primary)]'
          }`}
        >
          Priority Split
        </button>
      </div>

      {/* Habit Selection Checklist */}
      {habits.length === 0 ? (
        <p className="rounded-[6px] border border-[var(--color-border-subtle)] bg-[var(--color-bg-canvas)] p-3 text-center text-[11px] text-[var(--color-text-muted)]">
          Add a habit first to split your focus time.
        </p>
      ) : (
        <>
          <div className="mb-2 flex flex-col gap-1.5">
            {habits.map((habit) => {
              const isSelected = selectedSet.has(habit.id);
              const allocatedMins = isSelected
                ? allocations[habit.id] ?? 0
                : 0;
              const accent = ACCENT_COLORS[habit.color];
              const weight = config.weights[habit.id] ?? 2;
              const isDoneToday = Boolean(habit.completions[todayKey]);

              return (
                <div
                  key={habit.id}
                  className={`rounded-[6px] border px-2.5 py-2 ${
                    isSelected
                      ? 'border-[var(--color-border-subtle)] bg-[var(--color-bg-canvas)]'
                      : 'border-[var(--color-border-subtle)] bg-[var(--color-bg-canvas)] opacity-60'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <label className="flex min-w-0 flex-1 cursor-pointer items-center gap-2">
                      <input
                        type="checkbox"
                        checked={isSelected}
                        onChange={() => handleToggleHabit(habit.id)}
                        className="peer sr-only"
                      />
                      <span
                        aria-hidden="true"
                        style={
                          isSelected
                            ? {
                                backgroundColor: accent.hex,
                                borderColor: accent.hex,
                                color: accent.checkText,
                              }
                            : undefined
                        }
                        className={`flex h-4 w-4 shrink-0 items-center justify-center rounded-[4px] border peer-focus-visible:ring-2 peer-focus-visible:ring-[var(--color-text-primary)] ${
                          isSelected
                            ? ''
                            : 'border-[var(--color-border-strong)] bg-[var(--color-bg-surface)] text-transparent'
                        }`}
                      >
                        <Check size={10} strokeWidth={3} className="shrink-0" />
                      </span>

                      <span
                        style={{ color: accent.hex }}
                        className="shrink-0"
                      >
                        <HabitIcon
                          name={habit.icon}
                          size={13}
                          className="shrink-0"
                        />
                      </span>

                      <span className="min-w-0 truncate text-xs font-medium text-[var(--color-text-primary)]">
                        {habit.name}
                      </span>

                      {isDoneToday && (
                        <span
                          title="Already completed today"
                          aria-label="Completed today"
                          className="inline-flex shrink-0 items-center text-[var(--color-accent-solid)]"
                        >
                          <Check size={11} strokeWidth={2.5} />
                        </span>
                      )}
                    </label>

                    {isSelected && (
                      <span className="shrink-0 font-mono text-[11px] font-medium tabular-nums text-[var(--color-text-secondary)]">
                        {allocatedMins} min
                      </span>
                    )}
                  </div>

                  {isSelected && config.splitMode === 'weighted' && (
                    <div className="mt-1.5 grid grid-cols-3 gap-1 pl-6">
                      {WEIGHT_OPTIONS.map((opt) => {
                        const active = weight === opt.value;
                        return (
                          <button
                            key={opt.value}
                            type="button"
                            aria-pressed={active}
                            onClick={() =>
                              handleWeightChange(habit.id, opt.value)
                            }
                            className={`whitespace-nowrap rounded-[4px] border px-1.5 py-0.5 text-[10px] focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[var(--color-text-primary)] ${
                              active
                                ? 'border-[var(--color-text-primary)] bg-[var(--color-text-primary)] font-semibold text-[var(--color-bg-canvas)]'
                                : 'border-[var(--color-border-subtle)] bg-[var(--color-bg-surface)] text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)]'
                            }`}
                          >
                            {opt.label} ({opt.short})
                          </button>
                        );
                      })}
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          {/* Single Primary Accent CTA */}
          <button
            type="button"
            disabled={!canConfirm}
            onClick={() => onConfirmPlan(plannedItems, effectiveMinutes)}
            className="flex w-full items-center justify-center gap-1.5 rounded-[6px] bg-[var(--color-accent-solid)] py-2 text-xs font-semibold tabular-nums text-[var(--color-accent-contrast)] hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-text-primary)]"
          >
            <Check size={13} strokeWidth={2.5} className="shrink-0" />
            <span>
              {canConfirm
                ? `Confirm To-Do (${plannedItems.length} · ${effectiveMinutes}m)`
                : 'Select habits & time'}
            </span>
          </button>
        </>
      )}
    </section>
  );
}
