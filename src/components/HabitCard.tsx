import { Check, Flame, Trash2, X } from 'lucide-react';
import { FormEvent, useEffect, useRef, useState } from 'react';
import {
  ACCENT_COLORS,
  ACCENT_LIST,
  AccentColor,
  HABIT_ICON_OPTIONS,
  Habit,
  HabitIconName,
} from '../types/habit';
import { calculateStreak, formatDateKey } from '../utils/dates';
import { HabitIcon } from './HabitIcon';
import { HeatmapGrid } from './HeatmapGrid';

interface HabitCardProps {
  habit: Habit;
  today: Date;
  onToggleDate: (habitId: string, dateKey: string) => void;
  onUpdateHabit: (
    habitId: string,
    updates: { name: string; icon: HabitIconName; color: AccentColor }
  ) => void;
  onDeleteHabit: (habitId: string) => void;
}

export function HabitCard({
  habit,
  today,
  onToggleDate,
  onUpdateHabit,
  onDeleteHabit,
}: HabitCardProps) {
  const [isEditing, setIsEditing] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [draftName, setDraftName] = useState(habit.name);
  const [draftIcon, setDraftIcon] = useState<HabitIconName>(habit.icon);
  const [draftColor, setDraftColor] = useState<AccentColor>(habit.color);

  const inputRef = useRef<HTMLInputElement>(null);

  const todayKey = formatDateKey(today);
  const isTodayDone = Boolean(habit.completions[todayKey]);
  const streak = calculateStreak(habit.completions, today);
  const accent = ACCENT_COLORS[habit.color];

  useEffect(() => {
    if (isEditing) {
      setDraftName(habit.name);
      setDraftIcon(habit.icon);
      setDraftColor(habit.color);
      setConfirmDelete(false);
      requestAnimationFrame(() => inputRef.current?.focus());
    }
  }, [isEditing, habit.name, habit.icon, habit.color]);

  useEffect(() => {
    if (!isEditing) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setIsEditing(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isEditing]);

  const handleSave = (e: FormEvent) => {
    e.preventDefault();
    const trimmed = draftName.trim();
    if (!trimmed) return;
    onUpdateHabit(habit.id, {
      name: trimmed,
      icon: draftIcon,
      color: draftColor,
    });
    setIsEditing(false);
  };

  return (
    <article className="relative rounded-2xl border border-[var(--color-border-subtle)] bg-[var(--color-bg-surface)] p-2.5">
      {/* Card Header */}
      <div className="mb-2.5 flex items-center justify-between gap-2">
        <div className="flex min-w-0 items-center gap-2">
          {/* 24px Colored Icon Badge */}
          <div
            style={{
              backgroundColor: accent.badgeBg,
              borderColor: accent.badgeBorder,
              color: accent.hex,
            }}
            className="flex h-6 w-6 shrink-0 items-center justify-center rounded-[6px] border"
          >
            <HabitIcon name={habit.icon} size={13} strokeWidth={2.1} />
          </div>

          {/* Clickable Habit Name -> Inline Edit Popover */}
          <button
            type="button"
            onClick={() => setIsEditing((prev) => !prev)}
            title="Edit or delete habit"
            className="-ml-1 min-w-0 truncate rounded-[4px] px-1 py-0.5 text-left text-[13px] font-semibold leading-tight text-[var(--color-text-primary)] hover:bg-white/5 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[var(--color-text-primary)]"
          >
            {habit.name}
          </button>

          {/* Tiny Streak Pill */}
          <span
            title={`Current streak: ${streak} day${streak === 1 ? '' : 's'}`}
            className="inline-flex shrink-0 items-center gap-0.5 rounded-full border border-[var(--color-border-subtle)] bg-[var(--color-bg-elevated)] px-1.5 py-[1px] font-mono text-[10px] font-medium tabular-nums text-[var(--color-text-primary)]"
          >
            <Flame
              size={10}
              strokeWidth={2.2}
              className="shrink-0"
              style={{
                color: streak > 0 ? accent.hex : 'var(--color-text-muted)',
              }}
            />
            <span>{streak}</span>
          </span>
        </div>

        {/* 28px Circular Today Check-in Button */}
        <button
          type="button"
          onClick={() => onToggleDate(habit.id, todayKey)}
          aria-label={
            isTodayDone
              ? `Unmark ${habit.name} for today`
              : `Mark ${habit.name} complete for today`
          }
          aria-pressed={isTodayDone}
          style={
            isTodayDone
              ? {
                  backgroundColor: accent.hex,
                  borderColor: accent.hex,
                  color: accent.checkText,
                }
              : undefined
          }
          className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full border transition-transform duration-150 ease-[var(--ease-out)] active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-text-primary)] ${
            isTodayDone
              ? 'shadow-sm'
              : 'border-[var(--color-border-strong)] bg-[var(--color-bg-elevated)] text-[var(--color-text-muted)] hover:border-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)]'
          }`}
        >
          <Check size={14} strokeWidth={2.6} className="shrink-0" />
        </button>
      </div>

      {/* Inline Edit / Delete Popover (outer 12px -> p-2 8px -> inner 4px) */}
      {isEditing && (
        <form
          onSubmit={handleSave}
          className="animate-popover mb-2.5 rounded-xl border border-[var(--color-border-elevated)] bg-[var(--color-bg-inset)] p-2 shadow-xl"
        >
          <div className="mb-2 flex items-center justify-between gap-2">
            <span className="min-w-0 truncate text-[11px] font-semibold text-[var(--color-text-primary)]">
              Edit Habit
            </span>
            <button
              type="button"
              onClick={() => setIsEditing(false)}
              aria-label="Close edit popover"
              className="shrink-0 rounded-[4px] p-0.5 text-[var(--color-text-muted)] hover:bg-[var(--color-bg-elevated)] hover:text-[var(--color-text-primary)] focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[var(--color-text-primary)]"
            >
              <X size={13} className="shrink-0" />
            </button>
          </div>

          <input
            ref={inputRef}
            type="text"
            value={draftName}
            onChange={(e) => setDraftName(e.target.value)}
            maxLength={60}
            aria-label="Habit name"
            placeholder="Habit name"
            className="mb-2 w-full rounded-[4px] border border-[var(--color-border-subtle)] bg-[var(--color-bg-surface)] px-2.5 py-1.5 text-xs text-[var(--color-text-primary)] placeholder-[var(--color-text-muted)] focus:border-[var(--color-text-secondary)] focus:outline-none"
          />

          {/* Compact Icon Picker */}
          <div className="mb-2 grid grid-cols-6 gap-1">
            {HABIT_ICON_OPTIONS.map((opt) => {
              const selected = draftIcon === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  title={opt.label}
                  aria-label={opt.label}
                  aria-pressed={selected}
                  onClick={() => setDraftIcon(opt.id)}
                  style={
                    selected
                      ? {
                          borderColor: ACCENT_COLORS[draftColor].hex,
                          backgroundColor: ACCENT_COLORS[draftColor].badgeBg,
                          color: ACCENT_COLORS[draftColor].hex,
                        }
                      : undefined
                  }
                  className={`flex h-7 items-center justify-center rounded-[4px] border text-[var(--color-text-secondary)] focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[var(--color-text-primary)] ${
                    selected
                      ? ''
                      : 'border-[var(--color-border-subtle)] bg-[var(--color-bg-surface)] hover:border-[var(--color-border-strong)] hover:text-[var(--color-text-primary)]'
                  }`}
                >
                  <HabitIcon name={opt.id} size={13} className="shrink-0" />
                </button>
              );
            })}
          </div>

          {/* Accent Color Picker */}
          <div className="mb-2.5 flex items-center justify-between gap-1.5">
            <span className="text-[11px] text-[var(--color-text-muted)]">
              Color
            </span>
            <div className="flex items-center gap-1.5">
              {ACCENT_LIST.map((palette) => {
                const selected = draftColor === palette.id;
                return (
                  <button
                    key={palette.id}
                    type="button"
                    title={palette.label}
                    aria-label={palette.label}
                    aria-pressed={selected}
                    onClick={() => setDraftColor(palette.id)}
                    style={{ backgroundColor: palette.hex }}
                    className={`h-4 w-4 rounded-full transition-transform duration-150 ease-[var(--ease-out)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-text-primary)] ${
                      selected
                        ? 'scale-110 ring-2 ring-[var(--color-text-primary)] ring-offset-2 ring-offset-[var(--color-bg-inset)]'
                        : 'opacity-70 hover:opacity-100'
                    }`}
                  />
                );
              })}
            </div>
          </div>

          {/* Actions: Delete & Single Primary Save */}
          <div className="flex items-center justify-between border-t border-[var(--color-bg-cell-empty)] pt-2">
            {!confirmDelete ? (
              <button
                type="button"
                onClick={() => setConfirmDelete(true)}
                className="inline-flex items-center gap-1 rounded-[4px] px-1.5 py-1 text-[11px] font-medium text-[var(--color-status-danger)] hover:bg-white/5 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[var(--color-text-primary)]"
              >
                <Trash2 size={11} className="shrink-0" />
                <span>Delete</span>
              </button>
            ) : (
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={() => onDeleteHabit(habit.id)}
                  className="inline-flex items-center gap-1 rounded-[4px] bg-[var(--color-status-danger-solid)] px-2 py-1 text-[11px] font-medium text-[var(--color-text-primary)] focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[var(--color-text-primary)]"
                >
                  <Trash2 size={10} className="shrink-0" />
                  <span>Confirm</span>
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmDelete(false)}
                  className="rounded-[4px] px-1.5 py-1 text-[11px] text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)] focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[var(--color-text-primary)]"
                >
                  Keep
                </button>
              </div>
            )}

            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => setIsEditing(false)}
                className="rounded-[4px] px-2 py-1 text-[11px] font-medium text-[var(--color-text-secondary)] hover:bg-[var(--color-bg-elevated)] hover:text-[var(--color-text-primary)] focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[var(--color-text-primary)]"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={!draftName.trim()}
                className="rounded-[4px] bg-[var(--color-accent-solid)] px-2.5 py-1 text-[11px] font-semibold text-[var(--color-accent-contrast)] hover:opacity-90 disabled:opacity-40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-text-primary)]"
              >
                Save
              </button>
            </div>
          </div>
        </form>
      )}

      {/* Compact GitHub Heatmap Grid */}
      <HeatmapGrid
        completions={habit.completions}
        color={habit.color}
        today={today}
        onToggleDate={(dateKey) => onToggleDate(habit.id, dateKey)}
      />
    </article>
  );
}
