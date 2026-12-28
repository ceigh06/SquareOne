import { X } from 'lucide-react';
import { FormEvent, useEffect, useRef, useState } from 'react';
import {
  ACCENT_COLORS,
  ACCENT_LIST,
  AccentColor,
  HABIT_ICON_OPTIONS,
  HabitIconName,
} from '../types/habit';
import { HabitIcon } from './HabitIcon';

interface AddHabitPopoverProps {
  onAdd: (habit: {
    name: string;
    icon: HabitIconName;
    color: AccentColor;
  }) => void;
  onClose: () => void;
}

export function AddHabitPopover({ onAdd, onClose }: AddHabitPopoverProps) {
  const [name, setName] = useState('');
  const [icon, setIcon] = useState<HabitIconName>('flame');
  const [color, setColor] = useState<AccentColor>('emerald');
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    inputRef.current?.focus();
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onClose]);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const trimmed = name.trim();
    if (!trimmed) return;
    onAdd({ name: trimmed, icon, color });
    onClose();
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="animate-popover mb-2.5 rounded-2xl border border-[var(--color-border-elevated)] bg-[var(--color-bg-surface)] p-2.5 shadow-2xl"
    >
      <div className="mb-2 flex items-center justify-between gap-2">
        <span className="min-w-0 truncate text-xs font-semibold text-[var(--color-text-primary)]">
          New Habit
        </span>
        <button
          type="button"
          onClick={onClose}
          aria-label="Close new habit form"
          className="shrink-0 rounded-[6px] p-0.5 text-[var(--color-text-muted)] hover:bg-[var(--color-bg-elevated)] hover:text-[var(--color-text-primary)] focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[var(--color-text-primary)]"
        >
          <X size={14} className="shrink-0" />
        </button>
      </div>

      <input
        ref={inputRef}
        type="text"
        value={name}
        onChange={(e) => setName(e.target.value)}
        maxLength={60}
        aria-label="Habit name"
        placeholder="e.g. Meditate 10 mins"
        className="mb-2 w-full rounded-[6px] border border-[var(--color-border-subtle)] bg-[var(--color-bg-canvas)] px-2.5 py-1.5 text-xs text-[var(--color-text-primary)] placeholder-[var(--color-text-muted)] focus:border-[var(--color-text-secondary)] focus:outline-none"
      />

      {/* Icon Grid */}
      <div className="mb-2 grid grid-cols-6 gap-1">
        {HABIT_ICON_OPTIONS.map((opt) => {
          const selected = icon === opt.id;
          return (
            <button
              key={opt.id}
              type="button"
              title={opt.label}
              aria-label={opt.label}
              aria-pressed={selected}
              onClick={() => setIcon(opt.id)}
              style={
                selected
                  ? {
                      borderColor: ACCENT_COLORS[color].hex,
                      backgroundColor: ACCENT_COLORS[color].badgeBg,
                      color: ACCENT_COLORS[color].hex,
                    }
                  : undefined
              }
              className={`flex h-7 items-center justify-center rounded-[6px] border text-[var(--color-text-secondary)] focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[var(--color-text-primary)] ${
                selected
                  ? ''
                  : 'border-[var(--color-border-subtle)] bg-[var(--color-bg-canvas)] hover:border-[var(--color-border-strong)] hover:text-[var(--color-text-primary)]'
              }`}
            >
              <HabitIcon name={opt.id} size={13} className="shrink-0" />
            </button>
          );
        })}
      </div>

      {/* Color Swatches */}
      <div className="mb-2.5 flex items-center justify-between gap-2">
        <span className="text-[11px] text-[var(--color-text-muted)]">
          Accent
        </span>
        <div className="flex items-center gap-2">
          {ACCENT_LIST.map((palette) => {
            const selected = color === palette.id;
            return (
              <button
                key={palette.id}
                type="button"
                title={palette.label}
                aria-label={palette.label}
                aria-pressed={selected}
                onClick={() => setColor(palette.id)}
                style={{ backgroundColor: palette.hex }}
                className={`h-4 w-4 rounded-full transition-transform duration-150 ease-[var(--ease-out)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-text-primary)] ${
                  selected
                    ? 'scale-110 ring-2 ring-[var(--color-text-primary)] ring-offset-2 ring-offset-[var(--color-bg-surface)]'
                    : 'opacity-70 hover:opacity-100'
                }`}
              />
            );
          })}
        </div>
      </div>

      <div className="flex items-center justify-end gap-1.5 border-t border-[var(--color-bg-cell-empty)] pt-2">
        <button
          type="button"
          onClick={onClose}
          className="rounded-[6px] px-2.5 py-1 text-[11px] font-medium text-[var(--color-text-secondary)] hover:bg-[var(--color-bg-elevated)] hover:text-[var(--color-text-primary)] focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[var(--color-text-primary)]"
        >
          Cancel
        </button>
        <button
          type="submit"
          disabled={!name.trim()}
          className="rounded-[6px] bg-[var(--color-accent-solid)] px-3 py-1 text-[11px] font-semibold text-[var(--color-accent-contrast)] hover:opacity-90 disabled:opacity-40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-text-primary)]"
        >
          Create
        </button>
      </div>
    </form>
  );
}
