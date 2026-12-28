import { Check, Pause, Play, RotateCcw, X } from 'lucide-react';
import { useEffect } from 'react';
import { ACCENT_COLORS, Habit } from '../types/habit';
import { formatCountdown } from '../utils/timeBudget';
import { HabitIcon } from './HabitIcon';

export interface FocusTimerState {
  habitId: string;
  totalSeconds: number;
  remainingSeconds: number;
  isRunning: boolean;
}

interface FocusTimerModalProps {
  habit: Habit;
  timer: FocusTimerState;
  onTogglePause: () => void;
  onReset: () => void;
  onMarkDone: () => void;
  onClose: () => void;
}

export function FocusTimerModal({
  habit,
  timer,
  onTogglePause,
  onReset,
  onMarkDone,
  onClose,
}: FocusTimerModalProps) {
  const accent = ACCENT_COLORS[habit.color];
  const isComplete = timer.remainingSeconds === 0;
  const allocatedMinutes = Math.max(1, Math.round(timer.totalSeconds / 60));

  useEffect(() => {
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [onClose]);

  const size = 176;
  const center = size / 2;
  const radius = 72;
  const circumference = 2 * Math.PI * radius;
  const progressRatio =
    timer.totalSeconds > 0
      ? Math.max(0, Math.min(1, timer.remainingSeconds / timer.totalSeconds))
      : 0;
  const dashOffset = circumference * (1 - progressRatio);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`Focus timer for ${habit.name}`}
      className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto overscroll-contain bg-black/75 p-3 backdrop-blur-md"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      {/* outer 24px (rounded-3xl) - p-4 (16px) = 8px (rounded-lg) */}
      <div className="animate-modal w-full max-w-[320px] rounded-3xl border border-[var(--color-border-elevated)] bg-[var(--color-bg-surface)] p-4 shadow-2xl">
        {/* Modal Header */}
        <div className="mb-4 flex items-center justify-between gap-2">
          <div className="flex min-w-0 items-center gap-2">
            <div
              style={{
                backgroundColor: accent.badgeBg,
                borderColor: accent.badgeBorder,
                color: accent.hex,
              }}
              className="flex h-6 w-6 shrink-0 items-center justify-center rounded-lg border"
            >
              <HabitIcon
                name={habit.icon}
                size={13}
                strokeWidth={2.1}
                className="shrink-0"
              />
            </div>
            <h2 className="min-w-0 truncate text-xs font-semibold text-[var(--color-text-primary)]">
              {habit.name}
            </h2>
          </div>

          <button
            type="button"
            onClick={onClose}
            title={isComplete ? 'Close' : 'Minimize timer'}
            aria-label={isComplete ? 'Close' : 'Minimize timer'}
            className="shrink-0 rounded-lg p-1 text-[var(--color-text-muted)] hover:bg-[var(--color-bg-elevated)] hover:text-[var(--color-text-primary)] focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[var(--color-text-primary)]"
          >
            <X size={14} className="shrink-0" />
          </button>
        </div>

        {/* Circular Countdown Dial */}
        <div className="relative mb-5 flex items-center justify-center select-none">
          <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
            {Array.from({ length: 24 }, (_, i) => {
              const angle = (i / 24) * 2 * Math.PI - Math.PI / 2;
              const isMajor = i % 6 === 0;
              const rOuter = radius + 12;
              const rInner = radius + (isMajor ? 7 : 9.5);
              return (
                <line
                  key={i}
                  x1={center + rInner * Math.cos(angle)}
                  y1={center + rInner * Math.sin(angle)}
                  x2={center + rOuter * Math.cos(angle)}
                  y2={center + rOuter * Math.sin(angle)}
                  stroke={
                    isMajor
                      ? 'var(--color-text-subtle)'
                      : 'var(--color-border-subtle)'
                  }
                  strokeWidth={isMajor ? 1.5 : 1}
                  strokeLinecap="round"
                />
              );
            })}

            {/* Track Circle */}
            <circle
              cx={center}
              cy={center}
              r={radius}
              fill="none"
              stroke="var(--color-bg-cell-empty)"
              strokeWidth={9}
            />

            {/* Countdown Arc */}
            <circle
              cx={center}
              cy={center}
              r={radius}
              fill="none"
              stroke={isComplete ? 'var(--color-accent-solid)' : accent.hex}
              strokeWidth={9}
              strokeLinecap="round"
              strokeDasharray={circumference}
              strokeDashoffset={dashOffset}
              transform={`rotate(-90 ${center} ${center})`}
            />
          </svg>

          <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
            <span
              style={{
                color: isComplete
                  ? 'var(--color-accent-solid)'
                  : 'var(--color-text-primary)',
              }}
              className="font-mono text-3xl font-semibold leading-none tracking-tight tabular-nums"
            >
              {formatCountdown(timer.remainingSeconds)}
            </span>
            <span className="mt-1.5 font-mono text-[11px] font-medium tabular-nums text-[var(--color-text-secondary)]">
              {isComplete
                ? 'Session complete'
                : timer.isRunning
                ? `Focusing · ${allocatedMinutes}m`
                : 'Paused'}
            </span>
          </div>
        </div>

        {/* Actions: single primary accent fill per view */}
        {isComplete ? (
          <div className="flex flex-col gap-2">
            <div className="flex items-center justify-center gap-1.5 rounded-lg border border-[var(--color-border-subtle)] bg-[var(--color-bg-canvas)] py-2 text-xs font-medium text-[var(--color-accent-solid)]">
              <Check size={14} strokeWidth={2.5} className="shrink-0" />
              <span>Marked complete for today</span>
            </div>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={onReset}
                className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-[var(--color-border-subtle)] bg-[var(--color-bg-canvas)] py-2 text-xs font-medium text-[var(--color-text-secondary)] hover:border-[var(--color-border-strong)] hover:text-[var(--color-text-primary)] focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[var(--color-text-primary)]"
              >
                <RotateCcw size={12} className="shrink-0" />
                <span>Restart</span>
              </button>
              <button
                type="button"
                onClick={onClose}
                className="rounded-lg bg-[var(--color-accent-solid)] py-2 text-xs font-semibold text-[var(--color-accent-contrast)] hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-text-primary)]"
              >
                Done
              </button>
            </div>
          </div>
        ) : (
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onTogglePause}
              className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-lg border border-[var(--color-border-elevated)] bg-[var(--color-bg-elevated)] py-2 text-xs font-medium text-[var(--color-text-primary)] hover:border-[var(--color-border-strong)] hover:bg-[var(--color-bg-cell-empty)] focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[var(--color-text-primary)]"
            >
              {timer.isRunning ? (
                <>
                  <Pause size={13} className="shrink-0" />
                  <span>Pause</span>
                </>
              ) : (
                <>
                  <Play size={13} fill="currentColor" className="shrink-0" />
                  <span>Resume</span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={onReset}
              title="Reset timer"
              aria-label="Reset timer"
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-[var(--color-border-subtle)] bg-[var(--color-bg-canvas)] text-[var(--color-text-secondary)] hover:border-[var(--color-border-strong)] hover:text-[var(--color-text-primary)] focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[var(--color-text-primary)]"
            >
              <RotateCcw size={13} className="shrink-0" />
            </button>

            <button
              type="button"
              onClick={onMarkDone}
              style={{
                backgroundColor: accent.hex,
                color: accent.checkText,
              }}
              className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-lg py-2 text-xs font-semibold hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-text-primary)]"
            >
              <Check size={13} strokeWidth={2.75} className="shrink-0" />
              <span>Mark Done</span>
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
