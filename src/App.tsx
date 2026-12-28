import { FileJson, Plus, RotateCcw } from 'lucide-react';
import { useEffect, useState } from 'react';
import { AddHabitPopover } from './components/AddHabitPopover';
import { ExportImportModal } from './components/ExportImportModal';
import { HabitCard } from './components/HabitCard';
import { AccentColor, Habit, HabitIconName } from './types/habit';
import { formatHeaderDate, getLocalToday } from './utils/dates';
import {
  createSampleHabits,
  loadHabits,
  saveHabits,
} from './utils/sampleData';

export default function App() {
  const [habits, setHabits] = useState<Habit[]>(() => loadHabits());
  const [today, setToday] = useState<Date>(() => getLocalToday());
  const [showAdd, setShowAdd] = useState(false);
  const [showJsonModal, setShowJsonModal] = useState(false);
  const [confirmReset, setConfirmReset] = useState(false);

  // Persist changes to localStorage
  useEffect(() => {
    saveHabits(habits);
  }, [habits]);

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

  const handleToggleDate = (habitId: string, dateKey: string) => {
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
    setHabits((prev) => prev.filter((h) => h.id !== habitId));
  };

  const handleResetSample = () => {
    setHabits(createSampleHabits());
    setConfirmReset(false);
    setShowAdd(false);
  };

  const handleImportHabits = (imported: Habit[]) => {
    setHabits(imported);
  };

  return (
    <div className="min-h-screen w-full bg-[#09090B] px-2.5 py-2.5 text-zinc-100">
      {/* Slim Top Bar */}
      <header className="mb-2.5 flex items-center justify-between gap-2 px-0.5">
        <div className="flex min-w-0 items-baseline gap-1.5">
          <h1 className="shrink-0 text-[14px] font-bold tracking-tight text-zinc-100">
            Habits
          </h1>
          <span aria-hidden="true" className="text-[11px] text-zinc-600">
            ·
          </span>
          <time
            dateTime={today.toISOString().slice(0, 10)}
            className="truncate font-mono text-[11px] tabular-nums text-zinc-400"
          >
            {formatHeaderDate(today)}
          </time>
        </div>

        <div className="flex shrink-0 items-center gap-1">
          <button
            type="button"
            onClick={() => {
              setShowAdd((prev) => !prev);
              setConfirmReset(false);
            }}
            title="Add Habit"
            aria-label="Add Habit"
            aria-expanded={showAdd}
            className={`flex h-7 w-7 items-center justify-center rounded-md border transition-colors duration-150 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-zinc-400 ${
              showAdd
                ? 'border-zinc-500 bg-zinc-800 text-white'
                : 'border-[#27272A] bg-[#141417] text-zinc-300 hover:border-zinc-600 hover:text-white'
            }`}
          >
            <Plus size={14} strokeWidth={2.2} />
          </button>

          <button
            type="button"
            onClick={() => {
              setShowJsonModal(true);
              setConfirmReset(false);
            }}
            title="Export / Import JSON"
            aria-label="Export or Import JSON"
            className="flex h-7 w-7 items-center justify-center rounded-md border border-[#27272A] bg-[#141417] text-zinc-400 transition-colors duration-150 hover:border-zinc-600 hover:text-zinc-100 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-zinc-400"
          >
            <FileJson size={13} strokeWidth={2} />
          </button>

          <button
            type="button"
            onClick={() => {
              setConfirmReset((prev) => !prev);
              setShowAdd(false);
            }}
            title="Reset Sample Data"
            aria-label="Reset Sample Data"
            aria-expanded={confirmReset}
            className={`flex h-7 w-7 items-center justify-center rounded-md border transition-colors duration-150 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-zinc-400 ${
              confirmReset
                ? 'border-amber-500/60 bg-amber-500/10 text-amber-400'
                : 'border-[#27272A] bg-[#141417] text-zinc-400 hover:border-zinc-600 hover:text-zinc-100'
            }`}
          >
            <RotateCcw size={13} strokeWidth={2} />
          </button>
        </div>
      </header>

      {/* Inline Reset Confirmation Strip */}
      {confirmReset && (
        <div className="mb-2.5 flex items-center justify-between gap-2 rounded-xl border border-[#27272A] bg-[#141417] px-3 py-2">
          <span className="text-[11px] text-zinc-300">
            Reset to sample habits?
          </span>
          <div className="flex shrink-0 items-center gap-1.5">
            <button
              type="button"
              onClick={() => setConfirmReset(false)}
              className="rounded px-2 py-1 text-[11px] font-medium text-zinc-400 transition-colors hover:bg-zinc-800 hover:text-zinc-200"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={handleResetSample}
              className="rounded bg-amber-500 px-2.5 py-1 text-[11px] font-semibold text-zinc-950 transition-colors hover:bg-amber-400"
            >
              Reset
            </button>
          </div>
        </div>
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
        <main className="rounded-xl border border-[#27272A] bg-[#141417] p-5 text-center">
          <p className="mb-3 text-xs text-zinc-400">
            No habits tracked yet. Add one or restore sample data.
          </p>
          <div className="flex items-center justify-center gap-2">
            <button
              type="button"
              onClick={() => setShowAdd(true)}
              className="rounded-md bg-zinc-100 px-3 py-1.5 text-[11px] font-semibold text-zinc-950 transition-colors hover:bg-white"
            >
              Add Habit
            </button>
            <button
              type="button"
              onClick={handleResetSample}
              className="rounded-md border border-[#27272A] bg-[#1B1B20] px-3 py-1.5 text-[11px] font-medium text-zinc-300 transition-colors hover:border-zinc-600 hover:text-white"
            >
              Load Sample
            </button>
          </div>
        </main>
      )}

      {/* JSON Export/Import Modal */}
      {showJsonModal && (
        <ExportImportModal
          habits={habits}
          onImport={handleImportHabits}
          onClose={() => setShowJsonModal(false)}
        />
      )}
    </div>
  );
}
