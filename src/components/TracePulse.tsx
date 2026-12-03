import { useCallback, useLayoutEffect, useState } from 'react';
import type { LifePropId } from '../data/lifeProps';

const JOG = 46;

interface TraceGeometry {
  d: string;
  startX: number;
  endX: number;
  endY: number;
}

/**
 * The wire from the capsule to the specimen board. It runs in from the
 * capsule's side, jogs 45° up to the board's catalog row, and ends on a gold
 * edge pad. Each section switch sends one phosphor pulse along it; the
 * board's status LED lights as the pulse arrives (the LED's CSS delay matches
 * the pulse duration). Desktop only: on mobile the board is a bottom sheet.
 */
export function TracePulse({ activePropId, collapsed }: { activePropId: LifePropId; collapsed: boolean }) {
  const [geometry, setGeometry] = useState<TraceGeometry | null>(null);

  const measure = useCallback(() => {
    const plate = document.querySelector<HTMLElement>('.specimen-plate');
    const catalog = document.querySelector<HTMLElement>('.specimen-plate__catalog');
    if (!plate || !catalog) {
      setGeometry(null);
      return;
    }

    const plateRect = plate.getBoundingClientRect();
    const catalogRect = catalog.getBoundingClientRect();
    const endX = Math.round(plateRect.right);
    const endY = Math.round(catalogRect.top + catalogRect.height / 2);
    const startX = Math.round(Math.max(window.innerWidth * 0.42, endX + 180));
    const startY = endY + JOG;
    const jogX = endX + 64;

    if (startX >= window.innerWidth - 40) {
      setGeometry(null);
      return;
    }

    setGeometry({
      d: `M ${startX} ${startY} H ${jogX + JOG} L ${jogX} ${endY} H ${endX}`,
      startX,
      endX,
      endY,
    });
  }, []);

  useLayoutEffect(() => {
    measure();
    // The board slides in for 340ms when the archive opens; measure again
    // once it has settled.
    const settle = window.setTimeout(measure, 380);
    window.addEventListener('resize', measure);
    return () => {
      window.clearTimeout(settle);
      window.removeEventListener('resize', measure);
    };
  }, [activePropId, collapsed, measure]);

  if (!geometry) return null;

  return (
    <svg className="trace-pulse" aria-hidden="true" width="100%" height="100%">
      <defs>
        <linearGradient id="trace-pulse-fade" gradientUnits="userSpaceOnUse" x1={geometry.startX} y1="0" x2={geometry.startX - 140} y2="0">
          <stop offset="0" stopColor="currentColor" stopOpacity="0" />
          <stop offset="1" stopColor="currentColor" stopOpacity="1" />
        </linearGradient>
      </defs>
      <path className="trace-pulse__copper" d={geometry.d} stroke="url(#trace-pulse-fade)" />
      <path key={activePropId} className="trace-pulse__current" d={geometry.d} pathLength={1} />
      <rect className="trace-pulse__pad" x={geometry.endX - 3} y={geometry.endY - 7} width="9" height="14" rx="1" />
    </svg>
  );
}
