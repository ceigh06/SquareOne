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
    if (ratio < 0.22) return 'left-0';
    if (ratio > 0.78) return 'right-0';
    return 'left-1/2 -translate-x-1/2';
  };

  return (
    <div ref={containerRef} className="relative w-full select-none">
      {/* Tiny floating tooltip */}
      {hovered && (
        <div
          role="tooltip"
          className={`animate-tooltip pointer-events-none absolute -top-7 z-30 whitespace-nowrap rounded-[6px] border border-[var(--color-border-subtle)] bg-[var(--color-bg-elevated)] px-2 py-0.5 text-[10px] font-medium text-[var(--color-text-primary)] shadow-lg ${getTooltipPositionClass(
            hovered.colIndex,
            columns.length
          )}`}
        >
          <span className="font-mono tabular-nums">
            {formatTooltipDate(hovered.cell.date)}
          </span>
          <span className="mx-1 text-[var(--color-text-muted)]">·</span>
          <span
            style={{
              color: completions[hovered.cell.dateKey]
                ? accent.hex
                : 'var(--color-text-secondary)',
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
          className="grid w-[11px] shrink-0 grid-rows-7 gap-[2px]"
        >
          {WEEKDAY_LABELS.map((label, idx) => (
            <span
              key={idx}
              className="flex h-[8px] items-center justify-end font-mono text-[8px] leading-none text-[var(--color-text-subtle)]"
            >
              {label}
            </span>
          ))}
        </div>

        {/* 7-row x N-week square grid (zero animation on 100+/day cell interactions) */}
        <div className="flex gap-[2px]">
          {columns.map((col, colIndex) => (
            <div key={col[0].dateKey} className="grid grid-rows-7 gap-[2px]">
              {col.map((cell, rowIndex) => {
                if (cell.isFuture) {
                  return (
                    <div
                      key={cell.dateKey}
                      aria-hidden="true"
                      className="h-[8px] w-[8px] rounded-[2px] bg-[var(--color-bg-elevated)] opacity-40"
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
                      backgroundColor: completed
                        ? accent.hex
                        : 'var(--color-bg-cell-empty)',
                    }}
                    className={`block h-[8px] w-[8px] rounded-[2px] hover:ring-1 hover:ring-[var(--color-text-secondary)] focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[var(--color-text-primary)] ${
                      cell.isToday && !completed
                        ? 'ring-1 ring-inset ring-[var(--color-text-muted)]'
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
