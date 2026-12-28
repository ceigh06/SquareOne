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
    <article className="relative rounded-xl border border-[#27272A] bg-[#141417] p-3 transition-colors duration-150">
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
            className="flex h-6 w-6 shrink-0 items-center justify-center rounded-md border"
          >
            <HabitIcon name={habit.icon} size={13} strokeWidth={2.1} />
          </div>

          {/* Clickable Habit Name -> Inline Edit Popover */}
          <button
            type="button"
            onClick={() => setIsEditing((prev) => !prev)}
            title="Edit or delete habit"
            className="min-w-0 truncate rounded px-1 py-0.5 -ml-1 text-left text-[13px] font-semibold leading-tight text-zinc-100 transition-colors hover:bg-white/5 hover:text-white focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-zinc-400"
          >
            {habit.name}
          </button>

          {/* Tiny Streak Pill */}
          <span
            title={`Current streak: ${streak} day${streak === 1 ? '' : 's'}`}
            className="inline-flex shrink-0 items-center gap-0.5 rounded-full border border-[#27272A] bg-[#1B1B20] px-1.5 py-[1px] font-mono text-[10px] font-medium tabular-nums text-zinc-300"
          >
            <Flame
              size={10}
              strokeWidth={2.2}
              style={{ color: streak > 0 ? accent.hex : '#52525B' }}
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
          className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full border transition-all duration-150 active:scale-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-400 ${
            isTodayDone
              ? 'shadow-sm'
              : 'border-[#323238] bg-[#1B1B20] text-zinc-500 hover:border-zinc-500 hover:text-zinc-200'
          }`}
        >
          <Check size={14} strokeWidth={2.6} />
        </button>
      </div>

      {/* Inline Edit / Delete Popover */}
      {isEditing && (
        <form
          onSubmit={handleSave}
          className="mb-2.5 rounded-lg border border-[#2E2E34] bg-[#0E0E11] p-2.5 shadow-xl"
        >
          <div className="mb-2 flex items-center justify-between">
            <span className="text-[11px] font-semibold text-zinc-300">
              Edit Habit
            </span>
            <button
              type="button"
              onClick={() => setIsEditing(false)}
              aria-label="Close edit popover"
              className="rounded p-0.5 text-zinc-500 transition-colors hover:bg-zinc-800 hover:text-zinc-200"
            >
              <X size={13} />
            </button>
          </div>

          <input
            ref={inputRef}
            type="text"
            value={draftName}
            onChange={(e) => setDraftName(e.target.value)}
            maxLength={60}
            placeholder="Habit name"
            className="mb-2.5 w-full rounded-md border border-[#27272A] bg-[#141417] px-2.5 py-1.5 text-xs text-zinc-100 placeholder-zinc-500 focus:border-zinc-500 focus:outline-none"
          />

          {/* Compact Icon Picker */}
          <div className="mb-2.5 grid grid-cols-6 gap-1">
            {HABIT_ICON_OPTIONS.map((opt) => {
              const selected = draftIcon === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  title={opt.label}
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
                  className={`flex h-7 items-center justify-center rounded-md border text-zinc-400 transition-colors ${
                    selected
                      ? ''
                      : 'border-[#27272A] bg-[#141417] hover:border-zinc-600 hover:text-zinc-200'
                  }`}
                >
                  <HabitIcon name={opt.id} size={13} />
                </button>
              );
            })}
          </div>

          {/* Accent Color Picker */}
          <div className="mb-3 flex items-center justify-between gap-1.5">
            <span className="text-[11px] text-zinc-500">Color</span>
            <div className="flex items-center gap-1.5">
              {ACCENT_LIST.map((palette) => {
                const selected = draftColor === palette.id;
                return (
                  <button
                    key={palette.id}
                    type="button"
                    title={palette.label}
                    aria-label={palette.label}
                    onClick={() => setDraftColor(palette.id)}
                    style={{ backgroundColor: palette.hex }}
                    className={`h-4 w-4 rounded-full transition-transform ${
                      selected
                        ? 'scale-110 ring-2 ring-white ring-offset-2 ring-offset-[#0E0E11]'
                        : 'opacity-70 hover:opacity-100'
                    }`}
                  />
                );
              })}
            </div>
          </div>

          {/* Actions: Delete & Save */}
          <div className="flex items-center justify-between border-t border-[#222226] pt-2">
            {!confirmDelete ? (
              <button
                type="button"
                onClick={() => setConfirmDelete(true)}
                className="inline-flex items-center gap-1 rounded px-1.5 py-1 text-[11px] font-medium text-rose-400 transition-colors hover:bg-rose-500/10"
              >
                <Trash2 size={11} />
                <span>Delete</span>
              </button>
            ) : (
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={() => onDeleteHabit(habit.id)}
                  className="rounded bg-rose-600 px-2 py-1 text-[11px] font-medium text-white transition-colors hover:bg-rose-500"
                >
                  Confirm
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmDelete(false)}
                  className="rounded px-1.5 py-1 text-[11px] text-zinc-400 hover:text-zinc-200"
                >
                  Keep
                </button>
              </div>
            )}

            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => setIsEditing(false)}
                className="rounded-md px-2 py-1 text-[11px] font-medium text-zinc-400 transition-colors hover:bg-zinc-800 hover:text-zinc-200"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={!draftName.trim()}
                className="rounded-md bg-zinc-100 px-2.5 py-1 text-[11px] font-semibold text-zinc-950 transition-colors hover:bg-white disabled:opacity-40"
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
