import { Clock, Plus, Volume2, VolumeX } from 'lucide-react';
import { useCallback, useEffect, useRef, useState } from 'react';
import { AddHabitPopover } from './components/AddHabitPopover';
import {
  FocusTimerModal,
  FocusTimerState,
} from './components/FocusTimerModal';
import { FocusTodoList } from './components/FocusTodoList';
import { HabitCard } from './components/HabitCard';
import { TimeBudgetPanel } from './components/TimeBudgetPanel';
import { AccentColor, Habit, HabitIconName } from './types/habit';
import {
  calculateStreak,
  formatDateKey,
  formatHeaderDate,
  getLocalToday,
} from './utils/dates';
import { loadHabits, saveHabits } from './utils/sampleData';
import { isSoundEnabled, setSoundEnabled, sfx } from './utils/sfx';
import {
  FocusTodoItem,
  FocusTodoState,
  formatCountdown,
  loadFocusTodo,
  loadTimeBudgetConfig,
  saveFocusTodo,
  saveTimeBudgetConfig,
  TimeBudgetConfig,
} from './utils/timeBudget';

export default function App() {
  const [habits, setHabits] = useState<Habit[]>(() => loadHabits());
  const [today, setToday] = useState<Date>(() => getLocalToday());
  const [showAdd, setShowAdd] = useState(false);
  const [showTimeBudget, setShowTimeBudget] = useState(false);

  const [timeBudgetConfig, setTimeBudgetConfig] = useState<TimeBudgetConfig>(
    () => loadTimeBudgetConfig(loadHabits())
  );
  const [focusTodo, setFocusTodo] = useState<FocusTodoState | null>(() =>
    loadFocusTodo(formatDateKey(getLocalToday()), loadHabits())
  );
  const [activeTimer, setActiveTimer] = useState<FocusTimerState | null>(null);
  const [isTimerModalOpen, setIsTimerModalOpen] = useState(false);
  const [soundOn, setSoundOn] = useState<boolean>(() => isSoundEnabled());
  const timerEndAtRef = useRef<number | null>(null);

  // Persist habits to localStorage
  useEffect(() => {
    saveHabits(habits);
  }, [habits]);

  // Persist Time Budget Split config to localStorage
  useEffect(() => {
    saveTimeBudgetConfig(timeBudgetConfig);
  }, [timeBudgetConfig]);

  // Persist confirmed Focus To-Do list to localStorage
  useEffect(() => {
    saveFocusTodo(focusTodo);
  }, [focusTodo]);

  // Keep "today" fresh if sidebar stays open across midnight
  useEffect(() => {
    const syncToday = () => {
      const next = getLocalToday();
      setToday((prev) =>
        prev.getTime() === next.getTime() ? prev : next
      );
    };
    window.addEventListener('focus', syncToday);
    document.addEventListener('visibilitychange', syncToday);
    const timer = window.setInterval(syncToday, 60_000);
    return () => {
      window.removeEventListener('focus', syncToday);
      document.removeEventListener('visibilitychange', syncToday);
      window.clearInterval(timer);
    };
  }, []);

  const markHabitDoneToday = useCallback((habitId: string) => {
    const todayKey = formatDateKey(getLocalToday());
    setHabits((prev) =>
      prev.map((h) => {
        if (h.id !== habitId) return h;
        if (h.completions[todayKey]) return h;
        return {
          ...h,
          completions: { ...h.completions, [todayKey]: true },
        };
      })
    );
  }, []);

  // Drift-free focus countdown interval
  useEffect(() => {
    if (!activeTimer?.isRunning) return;
    const targetHabitId = activeTimer.habitId;

    const intervalId = window.setInterval(() => {
      const endAt = timerEndAtRef.current;
      if (!endAt) return;
      const remaining = Math.max(0, Math.ceil((endAt - Date.now()) / 1000));

      if (remaining <= 0) {
        timerEndAtRef.current = null;
        window.clearInterval(intervalId);
        setActiveTimer((prev) =>
          prev ? { ...prev, remainingSeconds: 0, isRunning: false } : null
        );
        sfx.timerComplete();
        markHabitDoneToday(targetHabitId);
      } else {
        setActiveTimer((prev) =>
          prev && prev.remainingSeconds !== remaining
            ? { ...prev, remainingSeconds: remaining }
            : prev
        );
      }
    }, 250);

    return () => window.clearInterval(intervalId);
  }, [activeTimer?.isRunning, activeTimer?.habitId, markHabitDoneToday]);

  const handleToggleDate = (habitId: string, dateKey: string) => {
    const target = habits.find((h) => h.id === habitId);
    if (target) {
      if (target.completions[dateKey]) {
        sfx.uncheck();
      } else {
        const nextCompletions = { ...target.completions, [dateKey]: true };
        const isToday = dateKey === formatDateKey(today);
        if (isToday && calculateStreak(nextCompletions, today) >= 3) {
          sfx.streak();
        } else {
          sfx.check();
        }
      }
    }

    setHabits((prev) =>
      prev.map((h) => {
        if (h.id !== habitId) return h;
        const nextCompletions = { ...h.completions };
        if (nextCompletions[dateKey]) {
          delete nextCompletions[dateKey];
        } else {
          nextCompletions[dateKey] = true;
        }
        return { ...h, completions: nextCompletions };
      })
    );
  };

  const handleAddHabit = ({
    name,
    icon,
    color,
  }: {
    name: string;
    icon: HabitIconName;
    color: AccentColor;
  }) => {
    const id =
      typeof crypto !== 'undefined' && crypto.randomUUID
        ? crypto.randomUUID()
        : `habit-${Date.now()}`;
    const newHabit: Habit = {
      id,
      name,
      icon,
      color,
      completions: {},
      createdAt: new Date().toISOString(),
    };
    setHabits((prev) => [newHabit, ...prev]);
    setTimeBudgetConfig((prev) => ({
      ...prev,
      selectedIds: [id, ...prev.selectedIds],
    }));
    sfx.createHabit();
  };

  const handleUpdateHabit = (
    habitId: string,
    updates: { name: string; icon: HabitIconName; color: AccentColor }
  ) => {
    setHabits((prev) =>
      prev.map((h) => (h.id === habitId ? { ...h, ...updates } : h))
    );
  };

  const handleDeleteHabit = (habitId: string) => {
    sfx.deleteHabit();
    setHabits((prev) => prev.filter((h) => h.id !== habitId));
    setTimeBudgetConfig((prev) => ({
      ...prev,
      selectedIds: prev.selectedIds.filter((id) => id !== habitId),
    }));
    setFocusTodo((prev) => {
      if (!prev) return null;
      const remaining = prev.items.filter((i) => i.habitId !== habitId);
      return remaining.length > 0 ? { ...prev, items: remaining } : null;
    });
    if (activeTimer?.habitId === habitId) {
      timerEndAtRef.current = null;
      setActiveTimer(null);
      setIsTimerModalOpen(false);
    }
  };

  const handleConfirmFocusPlan = (
    items: FocusTodoItem[],
    totalMinutes: number
  ) => {
    sfx.confirmPlan();
    setFocusTodo({
      dateKey: formatDateKey(today),
      totalMinutes,
      items,
    });
    setShowTimeBudget(false);
  };

  const handleStartTimer = (habitId: string, minutes: number) => {
    const totalSeconds = Math.max(60, Math.round(minutes * 60));
    timerEndAtRef.current = Date.now() + totalSeconds * 1000;
    setActiveTimer({
      habitId,
      totalSeconds,
      remainingSeconds: totalSeconds,
      isRunning: true,
    });
    setIsTimerModalOpen(true);
    sfx.timerStart();
  };

  const handleTogglePauseTimer = () => {
    if (!activeTimer) return;
    if (activeTimer.isRunning) {
      const remaining = timerEndAtRef.current
        ? Math.max(0, Math.ceil((timerEndAtRef.current - Date.now()) / 1000))
        : activeTimer.remainingSeconds;
      timerEndAtRef.current = null;
      setActiveTimer({
        ...activeTimer,
        remainingSeconds: remaining,
        isRunning: false,
      });
      sfx.timerPause();
    } else if (activeTimer.remainingSeconds > 0) {
      timerEndAtRef.current =
        Date.now() + activeTimer.remainingSeconds * 1000;
      setActiveTimer({
        ...activeTimer,
        isRunning: true,
      });
      sfx.timerResume();
    }
  };

  const handleResetModalTimer = () => {
    if (!activeTimer) return;
    timerEndAtRef.current = null;
    setActiveTimer({
      ...activeTimer,
      remainingSeconds: activeTimer.totalSeconds,
      isRunning: false,
    });
  };

  const handleMarkModalHabitDone = () => {
    if (!activeTimer) return;
    sfx.timerComplete();
    markHabitDoneToday(activeTimer.habitId);
    timerEndAtRef.current = null;
    setActiveTimer(null);
    setIsTimerModalOpen(false);
  };

  const handleToggleSound = () => {
    const next = !soundOn;
    setSoundEnabled(next);
    setSoundOn(next);
  };

  const activeTimerHabit = activeTimer
    ? habits.find((h) => h.id === activeTimer.habitId) ?? null
    : null;

  const hasLiveTimerBadge =
    !isTimerModalOpen && activeTimer && activeTimer.remainingSeconds > 0;

  return (
    <div className="min-h-screen w-full overflow-x-hidden bg-[var(--color-bg-canvas)] text-[var(--color-text-primary)]">
      {/* Full-width frameless WCO drag bar */}
      <div
        aria-hidden="true"
        className="wco-drag-strip fixed inset-x-0 top-0 z-40 bg-[var(--color-bg-canvas)]"
      />

      <div className="mx-auto min-h-screen w-full min-w-[320px] max-w-[360px] overflow-x-hidden px-2.5 pb-2.5">
        {/* Slim Top Bar */}
        <header className="wco-drag-header mb-2.5 flex items-center justify-between gap-2 px-0.5">
        <div className="flex min-w-0 items-center gap-1.5">
          <svg
            width="18"
            height="18"
            viewBox="0 0 24 24"
            fill="none"
            aria-hidden="true"
            className="shrink-0"
          >
            <rect x="2" y="2" width="9" height="9" rx="2.2" fill="#10B981" />
            <rect
              x="13"
              y="2"
              width="9"
              height="9"
              rx="2.2"
              fill="#141417"
              stroke="#27272A"
              strokeWidth="1.2"
            />
            <rect
              x="2"
              y="13"
              width="9"
              height="9"
              rx="2.2"
              fill="#141417"
              stroke="#27272A"
              strokeWidth="1.2"
            />
            <rect
              x="13"
              y="13"
              width="9"
              height="9"
              rx="2.2"
              fill="#141417"
              stroke="#27272A"
              strokeWidth="1.2"
            />
          </svg>
          <h1 className="shrink-0 text-[14px] font-bold tracking-tight text-[var(--color-text-primary)]">
            SquareOne
          </h1>
          <span
            aria-hidden="true"
            className="text-[11px] text-[var(--color-text-subtle)]"
          >
            ·
          </span>
          <time
            dateTime={today.toISOString().slice(0, 10)}
            className="min-w-0 truncate font-mono text-[11px] tabular-nums text-[var(--color-text-secondary)]"
          >
            {formatHeaderDate(today)}
          </time>
        </div>

        <div className="wco-no-drag flex shrink-0 items-center gap-1">
          <button
            type="button"
            onClick={handleToggleSound}
            title={soundOn ? 'Mute sounds' : 'Enable sounds'}
            aria-label={soundOn ? 'Mute sounds' : 'Enable sounds'}
            aria-pressed={!soundOn}
            className={`wco-no-drag flex h-7 w-7 items-center justify-center rounded-[6px] border focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[var(--color-text-primary)] ${
              soundOn
                ? 'border-[var(--color-border-subtle)] bg-[var(--color-bg-surface)] text-[var(--color-text-secondary)] hover:border-[var(--color-border-strong)] hover:text-[var(--color-text-primary)]'
                : 'border-[var(--color-border-subtle)] bg-[var(--color-bg-surface)] text-[var(--color-text-subtle)] hover:border-[var(--color-border-strong)] hover:text-[var(--color-text-secondary)]'
            }`}
          >
            {soundOn ? (
              <Volume2 size={13} strokeWidth={2.1} className="shrink-0" />
            ) : (
              <VolumeX size={13} strokeWidth={2.1} className="shrink-0" />
            )}
          </button>

          <button
            type="button"
            onClick={() => {
              if (hasLiveTimerBadge) {
                setIsTimerModalOpen(true);
              } else {
                setShowTimeBudget((prev) => !prev);
                setShowAdd(false);
              }
            }}
            title={
              hasLiveTimerBadge
                ? 'Open active focus timer'
                : 'Time Budget Split'
            }
            aria-label={
              hasLiveTimerBadge
                ? 'Open active focus timer'
                : 'Time Budget Split'
            }
            aria-expanded={showTimeBudget}
            className={`wco-no-drag flex h-7 items-center justify-center rounded-[6px] border focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[var(--color-text-primary)] ${
              hasLiveTimerBadge ? 'gap-1 px-1.5' : 'w-7'
            } ${
              showTimeBudget
                ? 'border-[var(--color-border-strong)] bg-[var(--color-bg-elevated)] text-[var(--color-text-primary)]'
                : hasLiveTimerBadge
                ? 'border-[var(--color-accent-solid)] bg-[var(--color-bg-surface)] text-[var(--color-accent-solid)] hover:opacity-90'
                : 'border-[var(--color-border-subtle)] bg-[var(--color-bg-surface)] text-[var(--color-text-secondary)] hover:border-[var(--color-border-strong)] hover:text-[var(--color-text-primary)]'
            }`}
          >
            <Clock size={13} strokeWidth={2.1} className="shrink-0" />
            {hasLiveTimerBadge && activeTimer && (
              <span className="font-mono text-[10px] font-medium tabular-nums">
                {formatCountdown(activeTimer.remainingSeconds)}
              </span>
            )}
          </button>

          <button
            type="button"
            onClick={() => {
              setShowAdd((prev) => !prev);
              setShowTimeBudget(false);
            }}
            title="Add Habit"
            aria-label="Add Habit"
            aria-expanded={showAdd}
            className={`wco-no-drag flex h-7 w-7 items-center justify-center rounded-[6px] border focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[var(--color-text-primary)] ${
              showAdd
                ? 'border-[var(--color-border-strong)] bg-[var(--color-bg-elevated)] text-[var(--color-text-primary)]'
                : 'border-[var(--color-border-subtle)] bg-[var(--color-bg-surface)] text-[var(--color-text-secondary)] hover:border-[var(--color-border-strong)] hover:text-[var(--color-text-primary)]'
            }`}
          >
            <Plus size={14} strokeWidth={2.2} className="shrink-0" />
          </button>
        </div>
      </header>

      {/* Time Budget Split Setup Panel (Dial + Selection + Confirm) */}
      {showTimeBudget && (
        <TimeBudgetPanel
          habits={habits}
          today={today}
          config={timeBudgetConfig}
          onChangeConfig={setTimeBudgetConfig}
          onConfirmPlan={handleConfirmFocusPlan}
          onClose={() => setShowTimeBudget(false)}
        />
      )}

      {/* Separate Confirmed Focus To-Do Section */}
      {focusTodo && !showTimeBudget && (
        <FocusTodoList
          todoState={focusTodo}
          habits={habits}
          today={today}
          activeTimer={activeTimer}
          onStartTimer={handleStartTimer}
          onOpenActiveTimer={() => setIsTimerModalOpen(true)}
          onToggleDoneToday={(habitId) =>
            handleToggleDate(habitId, formatDateKey(today))
          }
          onClearPlan={() => {
            setFocusTodo(null);
            timerEndAtRef.current = null;
            setActiveTimer(null);
            setIsTimerModalOpen(false);
          }}
        />
      )}

      {/* Inline New Habit Form */}
      {showAdd && (
        <AddHabitPopover
          onAdd={handleAddHabit}
          onClose={() => setShowAdd(false)}
        />
      )}

      {/* Vertical Habit Card Stack (10px gaps) */}
      {habits.length > 0 ? (
        <main className="flex flex-col gap-[10px]">
          {habits.map((habit) => (
            <HabitCard
              key={habit.id}
              habit={habit}
              today={today}
              onToggleDate={handleToggleDate}
              onUpdateHabit={handleUpdateHabit}
              onDeleteHabit={handleDeleteHabit}
            />
          ))}
        </main>
      ) : (
        <main className="rounded-2xl border border-[var(--color-border-subtle)] bg-[var(--color-bg-surface)] p-5 text-center">
          <p className="mb-3 text-xs text-[var(--color-text-secondary)]">
            No habits tracked yet.
          </p>
          <div className="flex items-center justify-center">
            <button
              type="button"
              onClick={() => setShowAdd(true)}
              className="rounded-[6px] bg-[var(--color-accent-solid)] px-3 py-1.5 text-[11px] font-semibold text-[var(--color-accent-contrast)] hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-text-primary)]"
            >
              Add Habit
            </button>
          </div>
        </main>
      )}

      {/* Blurred-Backdrop Focus Timer Modal */}
      {isTimerModalOpen && activeTimer && activeTimerHabit && (
        <FocusTimerModal
          habit={activeTimerHabit}
          timer={activeTimer}
          onTogglePause={handleTogglePauseTimer}
          onReset={handleResetModalTimer}
          onMarkDone={handleMarkModalHabitDone}
          onClose={() => setIsTimerModalOpen(false)}
        />
      )}
      </div>
    </div>
  );
}
