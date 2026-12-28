import { Minus, Plus } from 'lucide-react';
import { PointerEvent, useRef, WheelEvent } from 'react';
import { sfx } from '../utils/sfx';

interface TimeDialProps {
  minutes: number;
  onChange: (minutes: number) => void;
  minMinutes?: number;
  maxHours?: number;
}

const HOUR_MINUTES = 60;

export function TimeDial({
  minutes,
  onChange,
  minMinutes = 1,
  maxHours = 24,
}: TimeDialProps) {
  const svgRef = useRef<SVGSVGElement>(null);
  const isDraggingRef = useRef(false);

  const safeMinutes = Math.max(minMinutes, minutes);
  const hours = Math.floor(safeMinutes / HOUR_MINUTES);
  const dialMinutes = safeMinutes % HOUR_MINUTES; // 0..59

  const size = 148;
  const center = size / 2;
  const radius = 56;
  const circumference = 2 * Math.PI * radius;

  // When dialMinutes === 0 and hours >= 1, show a full 60m ring at 12 o'clock
  const arcMinutes =
    dialMinutes === 0 && hours >= 1 ? HOUR_MINUTES : dialMinutes;
  const ratio = arcMinutes / HOUR_MINUTES;
  const dashOffset = circumference * (1 - ratio);

  const angleRad = ratio * 2 * Math.PI - Math.PI / 2;
  const knobX = center + radius * Math.cos(angleRad);
  const knobY = center + radius * Math.sin(angleRad);

  const commitMinutes = (next: number) => {
    if (next !== safeMinutes) {
      sfx.dialTick();
      onChange(next);
    }
  };

  const updateDialMinutesFromPointer = (clientX: number, clientY: number) => {
    const svg = svgRef.current;
    if (!svg) return;
    const rect = svg.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;

    const deg =
      ((Math.atan2(clientY - cy, clientX - cx) * 180) / Math.PI + 90 + 360) %
      360;

    // 1-minute precision across 0..59 minutes
    let nextDialMins = Math.round((deg / 360) * HOUR_MINUTES) % HOUR_MINUTES;
    if (hours === 0 && nextDialMins < minMinutes) {
      nextDialMins = minMinutes;
    }

    const nextTotal = Math.min(
      maxHours * HOUR_MINUTES,
      hours * HOUR_MINUTES + nextDialMins
    );
    commitMinutes(nextTotal);
  };

  const handlePointerDown = (e: PointerEvent<SVGSVGElement>) => {
    isDraggingRef.current = true;
    e.currentTarget.setPointerCapture(e.pointerId);
    updateDialMinutesFromPointer(e.clientX, e.clientY);
  };

  const handlePointerMove = (e: PointerEvent<SVGSVGElement>) => {
    if (!isDraggingRef.current) return;
    updateDialMinutesFromPointer(e.clientX, e.clientY);
  };

  const handlePointerUp = (e: PointerEvent<SVGSVGElement>) => {
    if (!isDraggingRef.current) return;
    isDraggingRef.current = false;
    e.currentTarget.releasePointerCapture(e.pointerId);
  };

  const handleWheel = (e: WheelEvent<SVGSVGElement>) => {
    e.preventDefault();
    const step = e.deltaY < 0 ? 1 : -1;
    const next = Math.max(
      minMinutes,
      Math.min(maxHours * HOUR_MINUTES, safeMinutes + step)
    );
    commitMinutes(next);
  };

  const handleAddHour = () => {
    const next = Math.min(maxHours * HOUR_MINUTES, safeMinutes + HOUR_MINUTES);
    commitMinutes(next);
  };

  const handleSubtractHour = () => {
    if (hours === 0) return;
    if (hours === 1 && dialMinutes === 0) {
      commitMinutes(30);
      return;
    }
    commitMinutes(Math.max(minMinutes, safeMinutes - HOUR_MINUTES));
  };

  // 12 ticks (5-minute visual markers around the 60-minute face)
  const ticks = Array.from({ length: 12 }, (_, i) => {
    const tickAngle = (i / 12) * 2 * Math.PI - Math.PI / 2;
    const isQuarter = i % 3 === 0;
    const outerR = radius + 12;
    const innerR = radius + (isQuarter ? 6.5 : 9);
    return {
      x1: center + innerR * Math.cos(tickAngle),
      y1: center + innerR * Math.sin(tickAngle),
      x2: center + outerR * Math.cos(tickAngle),
      y2: center + outerR * Math.sin(tickAngle),
      isQuarter,
    };
  });

  const primaryReadout =
    hours > 0
      ? `${hours}h ${String(dialMinutes).padStart(2, '0')}m`
      : `${dialMinutes}m`;

  return (
    <div className="flex flex-col items-center gap-2.5 select-none">
      {/* 60-Minute Rotary Dial */}
      <div className="relative flex items-center justify-center">
        <svg
          ref={svgRef}
          width={size}
          height={size}
          viewBox={`0 0 ${size} ${size}`}
          role="slider"
          aria-label="Minutes dial"
          aria-valuemin={minMinutes}
          aria-valuemax={maxHours * HOUR_MINUTES}
          aria-valuenow={safeMinutes}
          tabIndex={0}
          onKeyDown={(e) => {
            if (e.key === 'ArrowRight' || e.key === 'ArrowUp') {
              e.preventDefault();
              commitMinutes(
                Math.min(maxHours * HOUR_MINUTES, safeMinutes + 1)
              );
            } else if (e.key === 'ArrowLeft' || e.key === 'ArrowDown') {
              e.preventDefault();
              commitMinutes(Math.max(minMinutes, safeMinutes - 1));
            }
          }}
          onWheel={handleWheel}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerCancel={handlePointerUp}
          className="cursor-grab touch-none rounded-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-text-primary)] active:cursor-grabbing"
        >
          {/* Perimeter ticks */}
          {ticks.map((t, idx) => (
            <line
              key={idx}
              x1={t.x1}
              y1={t.y1}
              x2={t.x2}
              y2={t.y2}
              stroke={
                t.isQuarter
                  ? 'var(--color-text-subtle)'
                  : 'var(--color-border-subtle)'
              }
              strokeWidth={t.isQuarter ? 1.5 : 1}
              strokeLinecap="round"
            />
          ))}

          {/* Background Track */}
          <circle
            cx={center}
            cy={center}
            r={radius}
            fill="none"
            stroke="var(--color-bg-cell-empty)"
            strokeWidth={9}
          />

          {/* Subtle under-ring when 1+ hours are active */}
          {hours >= 1 && dialMinutes > 0 && (
            <circle
              cx={center}
              cy={center}
              r={radius}
              fill="none"
              stroke="rgba(16, 185, 129, 0.22)"
              strokeWidth={9}
            />
          )}

          {/* Active Minute Arc */}
          <circle
            cx={center}
            cy={center}
            r={radius}
            fill="none"
            stroke="var(--color-accent-solid)"
            strokeWidth={9}
            strokeLinecap="round"
            strokeDasharray={circumference}
            strokeDashoffset={dashOffset}
            transform={`rotate(-90 ${center} ${center})`}
          />

          {/* Draggable Dial Knob */}
          <circle
            cx={knobX}
            cy={knobY}
            r={6.5}
            fill="var(--color-text-primary)"
            stroke="var(--color-bg-canvas)"
            strokeWidth={2}
          />
        </svg>

        {/* Center Readout */}
        <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
          <span className="font-mono text-lg font-semibold leading-none tracking-tight tabular-nums text-[var(--color-text-primary)]">
            {primaryReadout}
          </span>
          <span className="mt-1 font-mono text-[10px] tabular-nums text-[var(--color-text-muted)]">
            {safeMinutes} min
          </span>
        </div>
      </div>

      {/* Add / Subtract Hour Stepper */}
      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={handleSubtractHour}
          disabled={hours === 0}
          aria-label="Subtract 1 hour"
          className="inline-flex h-7 items-center gap-1 rounded-[4px] border border-[var(--color-border-subtle)] bg-[var(--color-bg-surface)] px-2.5 text-[11px] font-medium text-[var(--color-text-primary)] hover:border-[var(--color-border-strong)] hover:bg-[var(--color-bg-elevated)] disabled:cursor-not-allowed disabled:opacity-35 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[var(--color-text-primary)]"
        >
          <Minus size={11} className="shrink-0" />
          <span className="font-mono tabular-nums">1h</span>
        </button>

        <span className="min-w-[44px] text-center font-mono text-[11px] tabular-nums text-[var(--color-text-secondary)]">
          {hours} {hours === 1 ? 'hr' : 'hrs'}
        </span>

        <button
          type="button"
          onClick={handleAddHour}
          disabled={hours >= maxHours}
          aria-label="Add 1 hour"
          className="inline-flex h-7 items-center gap-1 rounded-[4px] border border-[var(--color-border-subtle)] bg-[var(--color-bg-surface)] px-2.5 text-[11px] font-medium text-[var(--color-text-primary)] hover:border-[var(--color-border-strong)] hover:bg-[var(--color-bg-elevated)] disabled:cursor-not-allowed disabled:opacity-35 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[var(--color-text-primary)]"
        >
          <Plus size={11} className="shrink-0" />
          <span className="font-mono tabular-nums">1h</span>
        </button>
      </div>
    </div>
  );
}
