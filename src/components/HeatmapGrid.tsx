import { useEffect, useMemo, useRef, useState } from 'react';
import { ACCENT_COLORS, AccentColor } from '../types/habit';
import { buildHeatmapColumns, formatTooltipDate, HeatmapCell } from '../utils/dates';

interface HeatmapGridProps {
  completions: Record<string, boolean>;
  color: AccentColor;
  today: Date;
  onToggleDate: (dateKey: string) => void;
}

interface HoveredState {
  cell: HeatmapCell;
  colIndex: number;
  rowIndex: number;
}

const WEEKDAY_LABELS = ['M', '', 'W', '', 'F', '', 'S'];

export function HeatmapGrid({
  completions,
  color,
  today,
  onToggleDate,
}: HeatmapGridProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [numWeeks, setNumWeeks] = useState<number>(24);
  const [hovered, setHovered] = useState<HoveredState | null>(null);

  const accent = ACCENT_COLORS[color];

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    const updateWeeks = (width: number) => {
      // Subtract 16px for the Mon-Sun label rail (11px + 5px gap)
      const gridAreaWidth = Math.max(0, width - 16);
      // Each column is 8px square + 2px gap (last column has no trailing gap)
      const cols = Math.floor((gridAreaWidth + 2) / 10);
      setNumWeeks(Math.max(20, Math.min(52, cols)));
    };

    updateWeeks(el.clientWidth);

    if (typeof ResizeObserver !== 'undefined') {
      const observer = new ResizeObserver((entries) => {
        for (const entry of entries) {
          updateWeeks(entry.contentRect.width);
        }
      });
      observer.observe(el);
      return () => observer.disconnect();
    }
  }, []);

  const columns = useMemo(
    () => buildHeatmapColumns(numWeeks, today),
    [numWeeks, today]
  );

  const getTooltipPositionClass = (colIndex: number, total: number): string => {
    const ratio = colIndex / Math.max(1, total - 1);
    if (ratio < 0.22) return 'left-0 translate-x-0';
    if (ratio > 0.78) return 'right-0 translate-x-0';
    return 'left-1/2 -translate-x-1/2';
  };

  return (
    <div ref={containerRef} className="relative w-full select-none">
      {/* Tiny floating tooltip */}
      {hovered && (
        <div
          role="tooltip"
          className={`pointer-events-none absolute -top-7 z-30 whitespace-nowrap rounded-md border border-[#27272A] bg-[#18181B] px-2 py-0.5 text-[10px] font-medium text-zinc-200 shadow-lg ${getTooltipPositionClass(
            hovered.colIndex,
            columns.length
          )}`}
        >
          <span className="font-mono tabular-nums">
            {formatTooltipDate(hovered.cell.date)}
          </span>
          <span className="mx-1 text-zinc-500">·</span>
          <span
            style={{
              color: completions[hovered.cell.dateKey] ? accent.hex : '#A1A1AA',
            }}
          >
            {completions[hovered.cell.dateKey] ? 'Done' : 'Missed'}
          </span>
        </div>
      )}

      <div className="flex items-start gap-[5px]">
        {/* Compact Mon-Sun row labels */}
        <div
          aria-hidden="true"
          className="grid grid-rows-7 gap-[2px] w-[11px] shrink-0"
        >
          {WEEKDAY_LABELS.map((label, idx) => (
            <span
              key={idx}
              className="flex h-[8px] items-center justify-end font-mono text-[8px] leading-none text-zinc-600"
            >
              {label}
            </span>
          ))}
        </div>

        {/* 7-row x N-week square grid */}
        <div className="flex gap-[2px]">
          {columns.map((col, colIndex) => (
            <div key={col[0].dateKey} className="grid grid-rows-7 gap-[2px]">
              {col.map((cell, rowIndex) => {
                if (cell.isFuture) {
                  return (
                    <div
                      key={cell.dateKey}
                      aria-hidden="true"
                      className="h-[8px] w-[8px] rounded-[2px] bg-[#18181B]/40"
                    />
                  );
                }

                const completed = Boolean(completions[cell.dateKey]);

                return (
                  <button
                    key={cell.dateKey}
                    type="button"
                    onClick={() => onToggleDate(cell.dateKey)}
                    onMouseEnter={() =>
                      setHovered({ cell, colIndex, rowIndex })
                    }
                    onMouseLeave={() => setHovered(null)}
                    onFocus={() => setHovered({ cell, colIndex, rowIndex })}
                    onBlur={() => setHovered(null)}
                    aria-label={`${formatTooltipDate(cell.date)}: ${
                      completed ? 'completed' : 'not completed'
                    }. Click to toggle.`}
                    aria-pressed={completed}
                    style={{
                      backgroundColor: completed ? accent.hex : '#222226',
                    }}
                    className={`block h-[8px] w-[8px] rounded-[2px] transition-transform duration-100 hover:scale-125 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-zinc-300 ${
                      cell.isToday && !completed
                        ? 'ring-1 ring-inset ring-zinc-500/70'
                        : ''
                    }`}
                  />
                );
              })}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
