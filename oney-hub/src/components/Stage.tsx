import type { ReactNode } from 'react';
import { DESIGN_HEIGHT, DESIGN_WIDTH } from '../config/apps';
import { useStageScale } from '../hooks/useStageScale';
import { useHub } from '../state/store';

/**
 * The whole UI is laid out on a fixed 1920x1200 canvas and uniformly scaled to
 * the window. On the kiosk display the scale is exactly 1; in the desktop
 * preview window (1280x800) it is 0.667, so what you see is what the Pi shows.
 */
export function Stage({ children }: { children: ReactNode }) {
  const scale = useStageScale();
  const { kiosk, status } = useHub();
  const left = (window.innerWidth - DESIGN_WIDTH * scale) / 2;
  const top = (window.innerHeight - DESIGN_HEIGHT * scale) / 2;

  return (
    <div
      data-status={status}
      className={`stage-bg absolute overflow-hidden ${kiosk ? 'kiosk-cursor-hidden' : ''}`}
      style={{
        width: DESIGN_WIDTH,
        height: DESIGN_HEIGHT,
        left,
        top,
        transform: `scale(${scale})`,
        transformOrigin: '0 0',
      }}
    >
      {children}
    </div>
  );
}
