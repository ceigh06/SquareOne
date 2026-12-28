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
      className="mb-2.5 rounded-xl border border-[#2E2E34] bg-[#141417] p-3 shadow-2xl"
    >
      <div className="mb-2.5 flex items-center justify-between">
        <span className="text-xs font-semibold text-zinc-100">New Habit</span>
        <button
          type="button"
          onClick={onClose}
          aria-label="Close new habit form"
          className="rounded p-0.5 text-zinc-500 transition-colors hover:bg-zinc-800 hover:text-zinc-200"
        >
          <X size={14} />
        </button>
      </div>

      <input
        ref={inputRef}
        type="text"
        value={name}
        onChange={(e) => setName(e.target.value)}
        maxLength={60}
        placeholder="e.g. Meditate 10 mins"
        className="mb-2.5 w-full rounded-md border border-[#27272A] bg-[#09090B] px-2.5 py-1.5 text-xs text-zinc-100 placeholder-zinc-500 focus:border-zinc-500 focus:outline-none"
      />

      {/* Icon Grid */}
      <div className="mb-2.5 grid grid-cols-6 gap-1">
        {HABIT_ICON_OPTIONS.map((opt) => {
          const selected = icon === opt.id;
          return (
            <button
              key={opt.id}
              type="button"
              title={opt.label}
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
              className={`flex h-7 items-center justify-center rounded-md border text-zinc-400 transition-colors ${
                selected
                  ? ''
                  : 'border-[#27272A] bg-[#09090B] hover:border-zinc-600 hover:text-zinc-200'
              }`}
            >
              <HabitIcon name={opt.id} size={13} />
            </button>
          );
        })}
      </div>

      {/* Color Swatches */}
      <div className="mb-3 flex items-center justify-between">
        <span className="text-[11px] text-zinc-500">Accent</span>
        <div className="flex items-center gap-2">
          {ACCENT_LIST.map((palette) => {
            const selected = color === palette.id;
            return (
              <button
                key={palette.id}
                type="button"
                title={palette.label}
                aria-label={palette.label}
                onClick={() => setColor(palette.id)}
                style={{ backgroundColor: palette.hex }}
                className={`h-4 w-4 rounded-full transition-transform ${
                  selected
                    ? 'scale-110 ring-2 ring-white ring-offset-2 ring-offset-[#141417]'
                    : 'opacity-70 hover:opacity-100'
                }`}
              />
            );
          })}
        </div>
      </div>

      <div className="flex items-center justify-end gap-1.5 border-t border-[#222226] pt-2.5">
        <button
          type="button"
          onClick={onClose}
          className="rounded-md px-2.5 py-1 text-[11px] font-medium text-zinc-400 transition-colors hover:bg-zinc-800 hover:text-zinc-200"
        >
          Cancel
        </button>
        <button
          type="submit"
          disabled={!name.trim()}
          className="rounded-md bg-zinc-100 px-3 py-1 text-[11px] font-semibold text-zinc-950 transition-colors hover:bg-white disabled:opacity-40"
        >
          Create
        </button>
      </div>
    </form>
  );
}
